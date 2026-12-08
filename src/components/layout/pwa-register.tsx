"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    // Aplica o tema salvo imediatamente em qualquer rota
    try {
      const tema = localStorage.getItem("sonkei_tema");
      const root = document.documentElement;
      if (tema === "escuro") {
        root.classList.add("dark");
      } else if (tema === "auto") {
        const prefereEscuro = window.matchMedia(
          "(prefers-color-scheme: dark)"
        ).matches;
        root.classList.toggle("dark", prefereEscuro);
      } else {
        root.classList.remove("dark");
      }
    } catch {
      // ignora
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Registro silencioso em ambientes onde SW não é suportado
      });
    }
  }, []);

  return null;
}
