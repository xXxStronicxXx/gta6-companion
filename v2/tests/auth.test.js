import test from "node:test";
import assert from "node:assert/strict";
import { validateAuthInput, getAuthErrorMessage } from "../src/core/auth.js";

test("normalizes valid email addresses", () => {
  assert.deepEqual(validateAuthInput({ email: "  PLAYER@Example.com ", password: "securepass" }), {
    valid: true,
    email: "player@example.com"
  });
});

test("rejects malformed email addresses", () => {
  assert.equal(validateAuthInput({ email: "not-an-email" }).valid, false);
});

test("requires a minimum password length", () => {
  assert.equal(validateAuthInput({ email: "player@example.com", password: "short" }).valid, false);
});

test("checks password confirmation", () => {
  assert.equal(validateAuthInput({ email: "player@example.com", password: "securepass", confirmPassword: "different" }).message, "Die Passwörter stimmen nicht überein.");
});

test("maps common authentication errors to German messages", () => {
  assert.equal(getAuthErrorMessage({ code: "invalid_credentials" }), "E-Mail-Adresse oder Passwort ist nicht korrekt.");
  assert.match(getAuthErrorMessage({ code: "email_not_confirmed" }), /Bestätigungs-E-Mail/);
});
