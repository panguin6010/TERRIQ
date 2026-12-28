"use client";
import { useState, type FormEvent } from "react";
import { LanguageSwitch } from "@/components/ui";
import { useLanguage } from "@/i18n/context";

export default function LoginPage() {
  const { t } = useLanguage();
  const [state, setState] = useState<"idle" | "sending" | "wrong" | "offline">("idle");
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");
    setState("sending");
    try {
      const response = await fetch("/api/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password }) });
      // A full load, so that nothing fetched while signed out is reused.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      if (response.ok) window.location.assign("/");
      else setState(response.status === 401 ? "wrong" : "offline");
    } catch {
      setState("offline");
    }
  };
  return (
    <main className="login">
      <form className="glass login-card" onSubmit={submit}>
        <h1>TERRIQ</h1>
        <p className="secondary">{t.tagline}</p>
        <label className="field">
          <span>{t.password}</span>
          <input name="password" type="password" autoComplete="current-password" required autoFocus aria-invalid={state === "wrong"} />
        </label>
        {state === "wrong" && <p className="error" role="alert">{t.wrongPassword}</p>}
        {state === "offline" && <p className="error" role="alert">{t.offline}</p>}
        <button className="button primary large" disabled={state === "sending"}>{t.signIn}</button>
        <LanguageSwitch />
      </form>
    </main>
  );
}
