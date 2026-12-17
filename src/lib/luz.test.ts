import { describe, expect, it } from "vitest";
import { luzDoMomento } from "./luz";

const em = (mes: number, dia: number, h: number, m = 0) => new Date(2026, mes - 1, dia, h, m);

describe("luz do momento", () => {
  it("fim de tarde é dourado, no verão e no inverno", () => {
    expect(luzDoMomento(em(6, 21, 20, 30))).toBe("dourada");
    expect(luzDoMomento(em(12, 21, 17, 0))).toBe("dourada");
  });
  it("a hora azul vem logo depois do pôr do sol", () => {
    expect(luzDoMomento(em(6, 21, 21, 45))).toBe("azul");
    expect(luzDoMomento(em(12, 21, 18, 0))).toBe("azul");
  });
  it("de dia e noite dentro fica o ambiente habitual", () => {
    expect(luzDoMomento(em(6, 21, 12, 0))).toBe("base");
    expect(luzDoMomento(em(12, 21, 23, 30))).toBe("base");
    expect(luzDoMomento(em(6, 21, 17, 0))).toBe("base");
  });
});
