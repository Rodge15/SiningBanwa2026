"use client";

import { useState } from "react";

// Strips characters that aren't allowed, as the user types.
//  - "letters": letters, spaces, and name punctuation ( . ' - ) only — no digits.
//  - "numbers": digits and an optional leading + only — no letters.
const FILTERS = {
  letters: (value) => value.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ .'-]/g, ""),
  numbers: (value) => {
    const cleaned = value.replace(/[^\d+]/g, "");
    // keep a + only if it's the first character
    return cleaned.replace(/(?!^)\+/g, "");
  },
};

export function TextFilterInput({ mode = "letters", defaultValue = "", onChange, ...props }) {
  const [value, setValue] = useState(defaultValue);
  const filter = FILTERS[mode] || ((v) => v);

  return (
    <input
      {...props}
      value={value}
      onChange={(event) => {
        const next = filter(event.target.value);
        setValue(next);
        if (onChange) {
          onChange(next);
        }
      }}
    />
  );
}