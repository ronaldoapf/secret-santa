"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { useRecordReveal } from "./use-revelations";

type RevealProps =
  | { name: string; token: string; onReveal?: never }
  | { name: string; token?: never; onReveal: () => void };

export function Reveal({ name, token, onReveal }: RevealProps) {
  const [phase, setPhase] = useState<"hidden" | "opening" | "visible">(
    "hidden",
  );
  useRecordReveal(token, phase === "visible");
  const finishOpening = useEffectEvent(() => {
    if (document.hidden) {
      setPhase("hidden");
      return;
    }
    onReveal?.();
    setPhase("visible");
  });
  useEffect(() => {
    if (phase !== "opening") return;
    const timer = window.setTimeout(() => {
      finishOpening();
    }, 650);
    return () => window.clearTimeout(timer);
  }, [phase]);

  function toggleReveal() {
    if (phase !== "hidden") {
      setPhase("hidden");
      return;
    }
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) onReveal?.();
    setPhase(reduced ? "visible" : "opening");
  }

  useEffect(() => {
    function hide() {
      if (document.hidden) setPhase("hidden");
    }
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);
  return (
    <>
      <div id="secret" data-phase={phase} aria-live="polite">
        {phase === "visible" && <span>{name}</span>}
      </div>
      <button className="primary" onClick={toggleReveal}>
        {phase === "opening"
          ? "Cancelar revelação"
          : phase === "visible"
            ? "Esconder resultado"
            : "Revelar amigo oculto"}
      </button>
    </>
  );
}
