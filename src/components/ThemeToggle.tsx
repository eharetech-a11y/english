"use client";

import { useEffect, useState } from "react";
import { tr, useUiLang } from "@/lib/i18n";
import { IconMoon, IconSun } from "./Icons";

export function ThemeToggle() {
  const lang = useUiLang();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
    setDark(next);
  }

  const label = dark ? tr(lang, "الوضع الفاتح", "Light mode") : tr(lang, "الوضع الداكن", "Dark mode");
  return (
    <button
      type="button"
      onClick={toggle}
      className="grid size-10 place-items-center rounded-xl text-muted hover:bg-soft hover:text-ink"
      aria-label={label}
      title={label}
    >
      {dark ? <IconSun /> : <IconMoon />}
    </button>
  );
}
