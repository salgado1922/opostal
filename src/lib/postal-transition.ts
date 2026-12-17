/**
 * Ponte entre o postal da homepage e a camada de transição que vive na raiz.
 */
export type Job = {
  rect: { left: number; top: number; width: number; height: number };
  src: string;
  to: string;
};

let listener: ((job: Job) => void) | null = null;

/** Regista (ou retira) a camada de transição. */
export function setPostalTransitionListener(fn: ((job: Job) => void) | null) {
  listener = fn;
}

/** Devolve false quando a transição não está disponível: o link segue normalmente. */
export function startPostalTransition(job: Job): boolean {
  if (!listener) return false;
  listener(job);
  return true;
}
