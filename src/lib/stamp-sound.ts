import { useCallback, useEffect, useState } from "react";

/* ---------------- Som do carimbo (desligado por defeito) ---------------- */

const SOUND_KEY = "opostal:som-carimbo";
let ctx: AudioContext | null = null;

/** Prepara o áudio dentro de um toque da pessoa; sem isto o telemóvel não deixa tocar. */
export function primeStampSound() {
  try {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    if (ctx.state === "suspended") void ctx.resume();
  } catch {
    /* sem áudio: fica em silêncio */
  }
}

/** Baque curto de carimbo em madeira, feito no momento (sem ficheiros). */
export function playStampSound(delay = 0) {
  if (!ctx) return;
  try {
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.5, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.2);

    const len = Math.floor(ctx.sampleRate * 0.05);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    const ng = ctx.createGain();
    ng.gain.value = 0.22;
    noise.connect(lp).connect(ng).connect(ctx.destination);
    noise.start(t);
  } catch {
    /* sem áudio: fica em silêncio */
  }
}

/** Preferência guardada no telemóvel. Começa sempre desligada. */
export function useStampSound(): [boolean, () => void] {
  const [on, setOn] = useState(false);
  useEffect(() => {
    try {
      setOn(window.localStorage.getItem(SOUND_KEY) === "1");
    } catch {
      /* sem armazenamento: fica desligado */
    }
  }, []);
  const toggle = useCallback(() => {
    setOn((v) => {
      const next = !v;
      try {
        window.localStorage.setItem(SOUND_KEY, next ? "1" : "0");
      } catch {
        /* não guarda, mas vale para esta visita */
      }
      if (next) {
        primeStampSound();
        playStampSound();
      }
      return next;
    });
  }, []);
  return [on, toggle];
}
