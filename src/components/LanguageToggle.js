"use client";

import React from "react";

export default function LanguageToggle({ lang, onChange }) {
  return (
    <div style={{ display: "inline-flex", gap: "6px", alignItems: "center" }}>
      <button
        type="button"
        onClick={() => onChange("de")}
        style={{
          padding: "6px 10px",
          borderRadius: "6px",
          border: "1px solid #00f0ff",
          background: lang === "de" ? "#00f0ff" : "transparent",
          color: lang === "de" ? "#090b10" : "#ffffff",
          fontWeight: 700,
          cursor: "pointer",
        }}
      >
        DE
      </button>
      <button
        type="button"
        onClick={() => onChange("en")}
        style={{
          padding: "6px 10px",
          borderRadius: "6px",
          border: "1px solid #ff00aa",
          background: lang === "en" ? "#ff00aa" : "transparent",
          color: lang === "en" ? "#090b10" : "#ffffff",
          fontWeight: 700,
          cursor: "pointer",
        }}
      >
        EN
      </button>
    </div>
  );
}
