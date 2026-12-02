"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function ParticipantPasswordReset({ token }: { token: string }) {
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function resetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirmation = String(form.get("confirmation") ?? "");
    setError("");
    setMessage("");
    if (password !== confirmation) {
      setError("The passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/participant/password-reset/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message ?? "Could not reset the password.");
      setMessage(data.message);
      setComplete(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not reset the password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="portal-login">
      <div className="portal-login-copy">
        <p className="event-number">Participant workspace</p>
        <h1>Choose a new team password.</h1>
        <p>The new password will replace the temporary password for every member of your team.</p>
      </div>
      <form className="portal-login-form" onSubmit={resetPassword}>
        <h2>Set new password</h2>
        {!token ? (
          <p className="status-message status-message--error" role="alert">This reset link is incomplete. Request a new link from the participant login page.</p>
        ) : complete ? (
          <p className="status-message status-message--success" role="status">{message}</p>
        ) : (
          <>
            <p>Use at least 10 characters. All active participant sessions will be signed out.</p>
            <label className="field-label">New password<input className="form-control" name="password" type="password" autoComplete="new-password" required minLength={10} maxLength={128} /></label>
            <label className="field-label">Confirm new password<input className="form-control" name="confirmation" type="password" autoComplete="new-password" required minLength={10} maxLength={128} /></label>
            {error && <p className="status-message status-message--error" role="alert">{error}</p>}
            <button className="button" type="submit" disabled={busy}>{busy ? "Updating password…" : "Set new password"}</button>
          </>
        )}
        <Link className="page-link" href="/participant">Return to team login</Link>
      </form>
    </main>
  );
}
