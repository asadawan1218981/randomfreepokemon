"use client";

import { useState } from "react";
import type { FormEvent } from "react";

// TODO: site owner — replace this with the email address where you want to
// receive contact messages. The form opens the visitor's own mail client;
// nothing is sent to a server.
const CONTACT_EMAIL = "itxasad98@gmail.com";

/** Client-only contact form, split out so the page itself can stay a
 * server component with its own metadata. */
export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const subject = encodeURIComponent(
      `Message from ${name || "a visitor"} — Random Pokémon Picker`
    );
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\n${message}`
    );
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  }

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";

  return (
    <form
      onSubmit={onSubmit}
      className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div>
        <label htmlFor="contact-name" className="mb-1 block text-sm font-medium">
          your name
        </label>
        <input
          id="contact-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="ash ketchum"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="contact-email" className="mb-1 block text-sm font-medium">
          your email
        </label>
        <input
          id="contact-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="you@example.com"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="contact-message" className="mb-1 block text-sm font-medium">
          your message
        </label>
        <textarea
          id="contact-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          rows={6}
          placeholder="tell us what's on your mind…"
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        className="rounded-full bg-slate-900 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
      >
        open mail client to send
      </button>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        sending opens your email app with the message ready to send to{" "}
        {CONTACT_EMAIL}. we never see your message until you choose to send
        it.
      </p>
    </form>
  );
}
