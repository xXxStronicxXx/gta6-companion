import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

(() => {
  const config = window.KYREN361_SUPABASE_CONFIG;
  if (!config?.url || !config?.publishableKey) return;
  const supabase = createClient(config.url, config.publishableKey);
  window.KYREN361Supabase = supabase;

  const style = document.createElement("style");
  style.textContent = `
    #kyAuthButton{border-color:#6d577e;background:linear-gradient(120deg,#26394f,#49304c);color:#fff}
    #kyAuthPanel{position:fixed;z-index:10001;inset:0;background:#030711d9;display:grid;place-items:center;padding:18px;backdrop-filter:blur(12px)}
    #kyAuthPanel[hidden]{display:none}
    #kyAuthCard{width:min(100%,430px);max-height:90vh;overflow:auto;background:#111c2b;border:1px solid #53627a;border-radius:20px;padding:20px;box-shadow:0 24px 80px #000b}
    #kyAuthCard h2{margin-top:0}#kyAuthCard label{display:block;margin-top:8px}#kyAuthCard input{width:100%}
    .ky-auth-password-row{display:flex;gap:8px;align-items:stretch}.ky-auth-password-row input{min-width:0;flex:1}.ky-auth-password-row button{white-space:nowrap}
    #kyAuthStatus{font-size:13px;color:#a9bac8;min-height:20px}#kyAuthClose{float:right}
  `;
  document.head.append(style);
  const button = document.createElement("button");
  button.type = "button"; button.id = "kyAuthButton"; button.textContent = "Anmelden";
  const header = document.querySelector(".ky-app-header");
  const actions = document.getElementById("kyHeaderAccount")?.parentElement;
  if (actions) { const wrap = document.createElement("div"); wrap.className = "ky-header-actions"; actions.replaceWith(wrap); wrap.append(actions, button); } else if (header) { header.append(button); }
  const panel = document.createElement("div"); panel.id = "kyAuthPanel"; panel.hidden = true;
  panel.innerHTML = `<section id="kyAuthCard" role="dialog" aria-modal="true" aria-labelledby="kyAuthTitle">
    <button id="kyAuthClose" type="button" aria-label="Schließen">Schließen</button>
    <h2 id="kyAuthTitle">KYREN361 Konto</h2>
    <p class="muted">Melde dich an oder erstelle ein Konto für deine persönlichen Companion-Daten.</p>
    <label for="kyAuthName">Spielername (optional)</label><input id="kyAuthName" type="text" autocomplete="nickname" maxlength="32" placeholder="Dein Name im Companion">
    <label for="kyAuthEmail">E-Mail</label><input id="kyAuthEmail" type="email" autocomplete="email" placeholder="name@example.com">
    <label for="kyAuthPassword">Passwort</label><div class="ky-auth-password-row"><input id="kyAuthPassword" type="password" autocomplete="current-password" minlength="8" placeholder="Mindestens 8 Zeichen"><button id="kyAuthPasswordToggle" type="button" aria-controls="kyAuthPassword" aria-pressed="false">Anzeigen</button></div>
    <div class="btnrow"><button id="kyAuthLogin" class="gold" type="button">Anmelden</button><button id="kyAuthSignup" type="button">Konto erstellen</button></div>
    <p id="kyAuthStatus" aria-live="polite"></p><button id="kyAuthLogout" type="button" hidden>Abmelden</button>
  </section>`;
  document.body.append(panel);
  const $ = id => document.getElementById(id);
  const status = message => $("kyAuthStatus").textContent = message;
  const email = () => $("kyAuthEmail").value.trim();
  const password = () => $("kyAuthPassword").value;
  const displayName = () => $("kyAuthName").value.trim().slice(0, 32);
  const setBusy = busy => {
    $("kyAuthLogin").disabled = busy;
    $("kyAuthSignup").disabled = busy;
    $("kyAuthLogin").textContent = busy ? "Bitte warten …" : "Anmelden";
    $("kyAuthSignup").textContent = busy ? "Bitte warten …" : "Konto erstellen";
  };
  const authError = error => {
    const message = error?.message || "Unbekannter Fehler.";
    const lower = message.toLowerCase();
    if (lower.includes("invalid login credentials")) return "E-Mail-Adresse oder Passwort ist nicht richtig.";
    if (lower.includes("email not confirmed")) return "Bitte bestätige zuerst deine E-Mail-Adresse.";
    if (lower.includes("user already registered")) return "Für diese E-Mail-Adresse besteht bereits ein Konto. Bitte anmelden.";
    if (lower.includes("password should be at least")) return "Das Passwort muss mindestens 8 Zeichen lang sein.";
    if (lower.includes("rate limit")) return "Zu viele Versuche. Bitte warte kurz und versuche es erneut.";
    return message;
  };
  const openPanel = message => {
    panel.hidden = false;
    if (message) status(message);
    requestAnimationFrame(() => $("kyAuthEmail").focus());
  };
  const closePanel = () => { panel.hidden = true; button.focus(); };
  button.addEventListener("click", () => openPanel());
  document.addEventListener("click", event => {
    const restricted = event.target.closest('[data-tab="places"],[data-tab="database"],[data-tab="diary"],[data-tab="missable"],[data-tab="scanner"],[data-tab="custom"],[data-tab="backup"]');
    if (!restricted || !document.body.classList.contains("ky-guest")) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    openPanel("Dieser persönliche Bereich ist nur mit einem kostenlosen Konto verfügbar. Bitte anmelden oder Konto erstellen.");
  }, true);
  document.getElementById("kyStartupLogin")?.addEventListener("click", () => openPanel("Melde dich an oder erstelle dein kostenloses Konto."));
  $("kyAuthPasswordToggle").addEventListener("click", () => {
    const field = $("kyAuthPassword");
    const visible = field.type === "password";
    field.type = visible ? "text" : "password";
    $("kyAuthPasswordToggle").textContent = visible ? "Verbergen" : "Anzeigen";
    $("kyAuthPasswordToggle").setAttribute("aria-pressed", String(visible));
  });
  $("kyAuthClose").addEventListener("click", closePanel);
  panel.addEventListener("click", e => { if (e.target === panel) closePanel(); });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !panel.hidden) closePanel();
  });
  $("kyAuthLogin").addEventListener("click", async () => {
    if (!email() || !password()) return status("Bitte E-Mail und Passwort eingeben.");
    setBusy(true);
    status("Anmeldung läuft …");
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email(), password: password() });
      status(error ? authError(error) : "Erfolgreich angemeldet.");
      if (!error) { window.KYREN361_GUEST=false; document.body.classList.remove("ky-guest"); }
    } catch (error) {
      status("Verbindung fehlgeschlagen. Bitte prüfe deine Internetverbindung.");
    } finally { setBusy(false); }
  });
  $("kyAuthSignup").addEventListener("click", async () => {
    if (!email() || password().length < 8) return status("Bitte E-Mail und ein Passwort mit mindestens 8 Zeichen eingeben.");
    setBusy(true);
    status("Konto wird erstellt …");
    try {
      const { data, error } = await supabase.auth.signUp({ email: email(), password: password(), options: { data: { display_name: displayName() || email().split("@")[0] } } });
      status(error ? authError(error) : (data.session ? "Konto erstellt und angemeldet." : "Konto erstellt. Bitte bestätige deine E-Mail-Adresse."));
      if (data.session) { window.KYREN361_GUEST=false; document.body.classList.remove("ky-guest"); }
    } catch (error) {
      status("Verbindung fehlgeschlagen. Bitte prüfe deine Internetverbindung.");
    } finally { setBusy(false); }
  });
  $("kyAuthLogout").addEventListener("click", async () => {
    const { error } = await supabase.auth.signOut(); status(error ? error.message : "Du bist abgemeldet.");
  });
  document.getElementById("kyProfileAccount")?.addEventListener("click", () => {
    openPanel("Hier verwaltest du deine Anmeldung und Kontosicherheit.");
  });
  document.getElementById("kyProfileLogout")?.addEventListener("click", async () => {
    openPanel("Abmeldung läuft …");
    const { error } = await supabase.auth.signOut();
    status(error ? "Abmeldung fehlgeschlagen: " + error.message : "Du bist jetzt abgemeldet.");
  });
  const render = session => {
    window.KYREN361_GUEST = !session?.user;
    const user = session?.user;
    button.textContent = user ? "Konto" : "Anmelden";
    document.body.classList.toggle("ky-guest", !user);
    $("kyAuthLogout").hidden = !user;
    const profileName = user?.user_metadata?.display_name || (user?.email ? user.email.split("@")[0] : "Gast");
    const avatar = document.querySelector("#profile .ky-profile-avatar");
    if (avatar) {
      const initials = profileName.trim().split(/\\s+/).filter(Boolean).slice(0, 2).map(part => Array.from(part)[0] || "").join("").toLocaleUpperCase("de-DE");
      avatar.textContent = initials || "G";
      avatar.setAttribute("aria-label", "Profilbild für " + profileName);
    }
    const welcome = document.querySelector(".ky-welcome-copy h1");
    const profileTitle = document.querySelector("#profile .ky-profile-cover h2");
    const profileMeta = document.querySelector("#profile .ky-profile-cover p");
    if (welcome) welcome.textContent = profileName;
    if (profileTitle) profileTitle.textContent = profileName;
    if (profileMeta) profileMeta.textContent = user?.email || "Gastmodus · KYREN361 GTA VI Companion";
    const profileLogout = $("kyProfileLogout");
    if (profileLogout) profileLogout.hidden = !user;
    if (user) { status("Angemeldet als " + user.email); document.body.classList.remove("ky-guest"); }
    else { status("Gastmodus: öffentliche Bereiche sind verfügbar."); document.body.classList.add("ky-guest"); }
  };
  supabase.auth.onAuthStateChange((_event, session) => render(session));
  supabase.auth.getSession().then(({ data }) => render(data.session));
})();
