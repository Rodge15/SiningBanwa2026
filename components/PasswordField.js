"use client";

import { useState } from "react";

const inputClass =
  "w-full rounded-lg border border-line bg-card px-3 py-2 pr-10 text-foreground outline-none focus:border-brand";

export function PasswordField({
  id,
  name,
  autoComplete = "new-password",
  required = true,
  minLength = 8,
  placeholder,
}) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative mt-1">
      <input
        id={id}
        name={name}
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        required={required}
        minLength={minLength}
        placeholder={placeholder}
        className={inputClass}
      />
      <button
        type="button"
        onClick={() => setShow((value) => !value)}
        aria-label={show ? "Hide password" : "Show password"}
        title={show ? "Hide password" : "Show password"}
        className="absolute right-2 top-1/2 -translate-y-1/2 text-muted hover:text-brand"
      >
        {show ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M3 3l18 18" strokeLinecap="round" />
            <path d="M10.6 10.6a2 2 0 002.8 2.8" />
            <path d="M9.4 5.1A9.8 9.8 0 0112 5c5 0 9 4 10 7a13.3 13.3 0 01-2.3 3.3M6.3 6.3C3.9 7.7 2.2 9.9 1.5 12c1 3 5 7 10.5 7a9.8 9.8 0 004.1-.9" strokeLinecap="round" />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M1.5 12C2.5 9 6.5 5 12 5s9.5 4 10.5 7c-1 3-5 7-10.5 7S2.5 15 1.5 12z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  );
}