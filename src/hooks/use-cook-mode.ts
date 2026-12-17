import { useEffect, useState } from "react";

import { CookStep } from "@/models/cook-mode";

// État du mode cuisine : étape courante, fin de recette et minuteur de l'étape.
export function useCookMode(steps: CookStep[]) {
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [remaining, setRemaining] = useState(steps[0]?.timerSeconds ?? 0);
  const [running, setRunning] = useState(false);

  const current = steps[Math.min(index, steps.length - 1)];
  const isLast = index >= steps.length - 1;
  const timerDone = remaining === 0;
  // "running" reste à true quand le minuteur arrive à 0 : seul isRunning dit s'il tourne vraiment
  const isRunning = running && !timerDone;

  // Le minuteur : un intervalle d'une seconde tant qu'il tourne.
  // Nettoyé (clearInterval) dès qu'on le met en pause, qu'il arrive à 0 ou qu'on quitte l'écran.
  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(id);
  }, [isRunning]);

  const goTo = (i: number) => {
    if (i < 0 || i >= steps.length) return;
    setIndex(i);
    setFinished(false);
    setRunning(false);
    setRemaining(steps[i].timerSeconds);
  };

  const next = () => {
    if (!isLast) goTo(index + 1);
    else if (finished) goTo(0); // « Start again »
    else {
      setFinished(true);
      setRunning(false);
    }
  };

  const toggleTimer = () => {
    if (isRunning) {
      setRunning(false);
      return;
    }
    // minuteur terminé : on le relance depuis le début
    if (timerDone) setRemaining(current.timerSeconds);
    setRunning(true);
  };

  return {
    index,
    current,
    total: steps.length,
    isFirst: index === 0,
    isLast,
    finished,
    remaining,
    running: isRunning,
    timeUp: current?.timerSeconds > 0 && timerDone,
    goTo,
    next,
    previous: () => goTo(index - 1),
    toggleTimer,
  };
}

export type CookModeController = ReturnType<typeof useCookMode>;
