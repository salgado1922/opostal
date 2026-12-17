/** Luz do momento na homepage: muda só o ambiente da fotografia de capa. */
export type Luz = "dourada" | "azul" | "base";

/**
 * Pôr do sol aproximado, em hora do relógio local, só a partir do dia do ano.
 * Afinado para a latitude de Portugal (~17h15 em dezembro, ~21h05 em junho).
 */
export function porDoSolAprox(d: Date): number {
  const inicio = new Date(d.getFullYear(), 0, 0);
  const dia = Math.floor((d.getTime() - inicio.getTime()) / 86_400_000);
  return 19.2 + 1.9 * Math.cos((2 * Math.PI * (dia - 172)) / 365);
}

/** Fim de tarde (dourada), hora azul logo a seguir, ou o ambiente habitual. */
export function luzDoMomento(d: Date): Luz {
  const hora = d.getHours() + d.getMinutes() / 60;
  const sol = porDoSolAprox(d);
  if (hora >= sol - 1.5 && hora < sol + 0.25) return "dourada";
  if (hora >= sol + 0.25 && hora < sol + 1.25) return "azul";
  return "base";
}
