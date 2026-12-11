"use client";

import { useRef, useState, type FormEvent } from "react";
import { contactFieldLimits } from "./contact";

const fields = [
  { name: "name", label: "Your name", autocomplete: "name", required: true },
  { name: "email", label: "Your email", autocomplete: "email", required: true },
  { name: "company", label: "Company (optional)", autocomplete: "organization", required: false },
  { name: "subject", label: "Subject", autocomplete: "off", required: true },
] as const;

const sendError = "Your message couldn't be sent. Please try again.";

export function ContactForm() {
  const sending = useRef(false);
  const [status, setStatus] = useState<{ state: "idle" | "sending" | "sent" | "error"; message: string }>({ state: "idle", message: "" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    sending.current = true;
    setStatus({ state: "sending", message: "" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!response.ok) {
        setStatus({ state: "error", message: typeof result.message === "string" ? result.message : sendError });
        return;
      }
      form.reset();
      setStatus({ state: "sent", message: "Thanks. Your message was submitted." });
    } catch {
      setStatus({ state: "error", message: sendError });
    } finally {
      sending.current = false;
    }
  }

  return (
    <form className="contact-form" action="/api/contact" method="post" onSubmit={submit} aria-labelledby="contact-form-title">
      <h3 id="contact-form-title">Send a Message</h3>
      <fieldset className="contact-form-fields" disabled={status.state === "sending"}>
        <legend className="sr-only">Message details</legend>
        {fields.map(({ name, label, autocomplete, required }) => (
          <label key={name}>
            <span>{label}</span>
            <input name={name} autoComplete={autocomplete} type={name === "email" ? "email" : "text"}
              required={required} maxLength={contactFieldLimits[name]} />
          </label>
        ))}
        <label className="contact-message-field">
          <span>Message</span>
          <textarea name="message" required rows={3} maxLength={contactFieldLimits.message} />
        </label>
      </fieldset>
      <input className="hidden" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button type="submit" disabled={status.state === "sending"}>
        {status.state === "sending" ? "Sending…" : "Send Message"} <span aria-hidden="true">↗</span>
      </button>
      <p className="contact-form-status" data-state={status.state} role="status">{status.message}</p>
    </form>
  );
}
