"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";

type Theme = "dark" | "light";
type AppContextValue = { locale: Locale; theme: Theme; setTheme: (theme: Theme) => void };
const AppContext = createContext<AppContextValue | null>(null);

export function Providers({ children, locale }: { children: React.ReactNode; locale: Locale }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const saved = window.localStorage.getItem("appvault-theme");
    if (saved === "dark" || saved === "light") setTheme(saved);
  }, []);


  useEffect(() => {
    window.localStorage.setItem("appvault-theme", theme);
  }, [theme]);

  return (
    <AppContext.Provider value={{ locale, theme, setTheme }}>
      <div className="site-shell" data-theme={theme}>
        {children}
      </div>
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const value = useContext(AppContext);
  if (!value) throw new Error("useAppContext must be used inside Providers.");
  return value;
}
