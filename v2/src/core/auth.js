import { AUTH_CONFIGURED, SUPABASE_ANON_KEY, SUPABASE_URL } from "./auth-config.js";

const redirectUrl = () => window.location.origin + window.location.pathname;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateAuthInput({ email = "", password = "", confirmPassword = "" } = {}) {
  const normalizedEmail = String(email).trim().toLowerCase();
  if (!emailPattern.test(normalizedEmail)) return { valid: false, message: "Bitte gib eine gültige E-Mail-Adresse ein." };
  if (password && password.length < 8) return { valid: false, message: "Das Passwort muss mindestens 8 Zeichen haben." };
  const hasConfirmation = Object.prototype.hasOwnProperty.call(arguments[0] ?? {}, "confirmPassword");
  if (hasConfirmation && password !== confirmPassword) return { valid: false, message: "Die Passwörter stimmen nicht überein." };
  return { valid: true, email: normalizedEmail };
}

export function getAuthErrorMessage(error) {
  const code = error?.code || error?.message || "";
  if (error?.code === "auth_validation" && error?.message) return error.message;
  if (/invalid_credentials|invalid login credentials/i.test(code)) return "E-Mail-Adresse oder Passwort ist nicht korrekt.";
  if (/user_already_exists|already registered/i.test(code)) return "Für diese E-Mail-Adresse besteht bereits ein Konto.";
  if (/email_not_confirmed/i.test(code)) return "Bitte bestätige zuerst deine E-Mail-Adresse. Wir können dir die Bestätigung erneut senden.";
  if (/weak_password/i.test(code)) return "Das Passwort ist zu schwach. Verwende mindestens 8 Zeichen.";
  if (/over_email_send_rate_limit|rate limit/i.test(code)) return "Zu viele Anfragen. Bitte warte kurz und versuche es erneut.";
  if (/network|fetch/i.test(code)) return "Der Server ist gerade nicht erreichbar. Bitte prüfe deine Internetverbindung.";
  return "Die Anfrage konnte nicht abgeschlossen werden. Bitte versuche es später erneut.";
}

export async function createAuthClient() {
  if (!AUTH_CONFIGURED) return { configured: false, client: null };
  const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
  return {
    configured: true,
    client: createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true, flowType: "pkce" }
    })
  };
}

export async function registerAccount(client, input) {
  const check = validateAuthInput(input);
  if (!check.valid) return { error: { code: "auth_validation", message: check.message } };
  return client.auth.signUp({
    email: check.email,
    password: input.password,
    options: { emailRedirectTo: redirectUrl(), data: { app: "Gamer Place" } }
  });
}

export async function signInAccount(client, input) {
  const check = validateAuthInput(input);
  if (!check.valid) return { error: { message: check.message } };
  return client.auth.signInWithPassword({ email: check.email, password: input.password });
}

export async function requestPasswordReset(client, email) {
  const check = validateAuthInput({ email });
  if (!check.valid) return { error: { message: check.message } };
  return client.auth.resetPasswordForEmail(check.email, { redirectTo: redirectUrl() + "?auth=reset" });
}

export async function updateAccountPassword(client, password, confirmPassword) {
  if (!password || password.length < 8) return { error: { message: "Das neue Passwort muss mindestens 8 Zeichen haben." } };
  if (password !== confirmPassword) return { error: { message: "Die Passwörter stimmen nicht überein." } };
  return client.auth.updateUser({ password });
}

export async function signOutAccount(client) {
  return client.auth.signOut({ scope: "local" });
}

let activeAuthClient = null;

export async function getAuthenticatedUser() {
  if (!activeAuthClient) return null;
  try {
    const { data, error } = await activeAuthClient.auth.getUser();
    return error ? null : data?.user || null;
  } catch {
    return null;
  }
}

export async function askGamingAssistant({ message, context } = {}) {
  if (!activeAuthClient) return { error: "unauthorized" };
  const { data: sessionData, error: sessionError } = await activeAuthClient.auth.getSession();
  if (sessionError || !sessionData?.session?.access_token) return { error: "unauthorized" };
  const { data, error } = await activeAuthClient.functions.invoke("gamer-assistant", {
    body: { message: String(message || "").slice(0, 500), context }
  });
  if (error) {
    const status = error.context?.status;
    if (status === 401) return { error: "unauthorized" };
    if (status === 503 || status === 404) return { error: "ai_not_configured" };
    return { error: "ai_unavailable" };
  }
  return typeof data?.answer === "string" && data.answer.trim()
    ? { answer: data.answer.trim() }
    : { error: "ai_unavailable" };
}

export function initAuthUI() {
  const modal = document.querySelector("#auth-modal");
  const openButton = document.querySelector("#open-auth");
  const closeButton = document.querySelector("#close-auth");
  if (!modal || !openButton) return;

  const status = document.querySelector("#auth-status");
  const title = document.querySelector("#auth-title");
  const intro = document.querySelector("#auth-intro");
  const form = document.querySelector("#auth-form");
  const email = document.querySelector("#auth-email");
  const password = document.querySelector("#auth-password");
  const confirm = document.querySelector("#auth-confirm-password");
  const submit = document.querySelector("#auth-submit");
  const forgot = document.querySelector("#auth-forgot");
  const signOut = document.querySelector("#auth-sign-out");
  const resend = document.querySelector("#auth-resend-confirmation");
  const deleteAccount = document.querySelector("#auth-delete-account");
  const modes = {
    login: { title: "Willkommen zurück.", intro: "Melde dich mit deinem Gamer-Place-Konto an.", button: "Anmelden", password: true, confirm: false },
    register: { title: "Konto erstellen.", intro: "Registriere dich mit deiner E-Mail-Adresse und einem sicheren Passwort.", button: "Konto erstellen", password: true, confirm: true },
    forgot: { title: "Passwort vergessen?", intro: "Wir senden dir einen Link, mit dem du ein neues Passwort festlegen kannst.", button: "Reset-Link senden", password: false, confirm: false },
    reset: { title: "Neues Passwort festlegen.", intro: "Wähle ein neues Passwort für dein Gamer-Place-Konto.", button: "Passwort speichern", password: true, confirm: true }
  };
  let mode = new URLSearchParams(window.location.search).get("auth") === "reset" ? "reset" : "login";
  let client = null;
  let configured = false;
  let authSubscription = null;

  const showStatus = (message, kind = "info") => {
    status.textContent = message;
    status.dataset.kind = kind;
    status.hidden = !message;
  };
  const setMode = next => {
    mode = next;
    const view = modes[mode];
    title.textContent = view.title;
    intro.textContent = view.intro;
    submit.textContent = view.button;
    password.closest(".auth-field").hidden = !view.password;
    confirm.closest(".auth-field").hidden = !view.confirm;
    email.required = mode !== "reset";
    password.required = view.password;
    confirm.required = view.confirm;
    forgot.hidden = mode !== "login";
    document.querySelectorAll("[data-auth-mode]").forEach(button => button.classList.toggle("active", button.dataset.authMode === mode));
    email.closest(".auth-field").hidden = mode === "reset";
    form.reset();
    resend.hidden = true;
    showStatus(configured ? "" : "Die Anmeldung ist vorbereitet, aber noch nicht mit einem Supabase-Projekt verbunden. Es werden keine echten Konten angelegt.");
  };
  const open = () => {
    modal.hidden = false;
    setMode(mode);
    email.focus();
  };
  const close = () => { modal.hidden = true; openButton.focus(); };
  openButton.addEventListener("click", open);
  closeButton?.addEventListener("click", close);
  modal.addEventListener("click", event => { if (event.target === modal) close(); });
  document.querySelectorAll("[data-auth-mode]").forEach(button => button.addEventListener("click", () => setMode(button.dataset.authMode)));
  forgot.addEventListener("click", () => setMode("forgot"));

  const updateAccountUI = user => {
    const label = user?.email ? user.email : "Anmelden";
    openButton.querySelector("[data-auth-label]").textContent = user ? "Konto" : label;
    openButton.dataset.signedIn = String(Boolean(user));
    const accountLine = document.querySelector("#auth-account-email");
    if (accountLine) accountLine.textContent = user?.email || "Nicht angemeldet";
    signOut.hidden = !user;
    // Account deletion stays unavailable until its server-side function is deployed and verified.
    if (deleteAccount) deleteAccount.hidden = true;
  };

  (async () => {
    try {
      const setup = await createAuthClient();
      configured = setup.configured;
      client = setup.client;
      activeAuthClient = client;
      if (client) {
        const { data } = await client.auth.getSession();
        updateAccountUI(data.session?.user || null);
        const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
          updateAccountUI(session?.user || null);
          if (session?.user && mode === "reset") showStatus("E-Mail bestätigt. Du kannst jetzt dein neues Passwort speichern.", "success");
        });
        authSubscription = listener.subscription;
      } else updateAccountUI(null);
      setMode(mode);
    } catch (error) {
      configured = false;
      updateAccountUI(null);
      showStatus("Die Authentifizierung konnte nicht geladen werden. Bitte versuche es später erneut.", "error");
    }
  })();

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!configured || !client) {
      showStatus("Noch nicht verbunden: Für echte Konten muss zuerst die freigegebene Supabase-Konfiguration eingetragen werden.", "warning");
      return;
    }
    submit.disabled = true;
    showStatus("Bitte warten …");
    try {
      let result;
      if (mode === "register") result = await registerAccount(client, { email: email.value, password: password.value, confirmPassword: confirm.value });
      else if (mode === "login") result = await signInAccount(client, { email: email.value, password: password.value });
      else if (mode === "forgot") result = await requestPasswordReset(client, email.value);
      else result = await updateAccountPassword(client, password.value, confirm.value);

      if (result.error) throw result.error;
      if (mode === "register") {
        showStatus("Fast geschafft! Bitte öffne die Bestätigungs-E-Mail und bestätige deine Adresse.", "success");
        resend.hidden = false;
        password.value = "";
        confirm.value = "";
      } else if (mode === "forgot") {
        showStatus("Wenn ein Konto zu dieser Adresse gehört, wurde ein Link zum Zurücksetzen versendet. Prüfe auch deinen Spam-Ordner.", "success");
        form.reset();
      } else if (mode === "reset") {
        showStatus("Dein Passwort wurde aktualisiert. Du kannst dich jetzt anmelden.", "success");
        setMode("login");
      } else {
        updateAccountUI(result.data?.user || null);
        showStatus("Du bist angemeldet.", "success");
        window.setTimeout(close, 700);
      }
    } catch (error) {
      showStatus(getAuthErrorMessage(error), "error");
    } finally {
      submit.disabled = false;
    }
  });

  resend.addEventListener("click", async () => {
    if (!client || !email.value.trim()) { showStatus("Gib zuerst deine E-Mail-Adresse ein.", "warning"); return; }
    resend.disabled = true;
    const { error } = await client.auth.resend({ type: "signup", email: email.value.trim().toLowerCase(), options: { emailRedirectTo: redirectUrl() } });
    resend.disabled = false;
    showStatus(error ? getAuthErrorMessage(error) : "Wenn die Adresse noch bestätigt werden muss, wurde eine neue Bestätigungs-E-Mail versendet.", error ? "error" : "success");
  });

  deleteAccount.addEventListener("click", async () => {
    if (!client) return;
    const accepted = window.confirm("Möchtest du dein Gamer-Place-Konto wirklich dauerhaft löschen? Dieser Schritt kann nicht rückgängig gemacht werden.");
    if (!accepted) return;
    const phrase = window.prompt("Bitte gib DELETE ein, um die Kontolöschung zu bestätigen.");
    if (phrase !== "DELETE") { showStatus("Kontolöschung abgebrochen.", "warning"); return; }
    deleteAccount.disabled = true;
    showStatus("Konto wird gelöscht …");
    try {
      const { error } = await client.functions.invoke("delete-account", { body: { confirmation: "DELETE_MY_ACCOUNT" } });
      if (error) throw error;
      await client.auth.signOut({ scope: "local" });
      updateAccountUI(null);
      showStatus("Das Konto wurde gelöscht. Lokale Daten auf diesem Gerät bleiben erhalten und müssen separat entfernt werden.", "success");
    } catch (error) {
      showStatus(getAuthErrorMessage(error), "error");
    } finally { deleteAccount.disabled = false; }
  });

  signOut.addEventListener("click", async () => {
    if (!client) return;
    signOut.disabled = true;
    const { error } = await signOutAccount(client);
    signOut.disabled = false;
    if (error) showStatus(getAuthErrorMessage(error), "error");
    else { updateAccountUI(null); showStatus("Du wurdest abgemeldet.", "success"); }
  });

  document.addEventListener("keydown", event => { if (event.key === "Escape" && !modal.hidden) close(); });
  window.addEventListener("pagehide", () => authSubscription?.unsubscribe());
}
