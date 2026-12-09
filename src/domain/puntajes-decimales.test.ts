import { describe, expect, it } from "vitest";

import { examTotalPoints, fullQuestionSchema, roundPoints, sumPoints, type FullQuestion } from "@/domain/exam";

const mc = (points: number) => ({
  id: "q1",
  position: 0,
  type: "mc" as const,
  prompt: "¿?",
  points,
  config: { options: [{ id: "a", text: "A" }, { id: "b", text: "B" }], correctOptionId: "a" },
});

describe("puntajes con decimales", () => {
  it("acepta hasta dos decimales", () => {
    expect(fullQuestionSchema.safeParse(mc(0.35)).success).toBe(true);
    expect(fullQuestionSchema.safeParse(mc(1.85)).success).toBe(true);
    expect(fullQuestionSchema.safeParse(mc(0.4)).success).toBe(true);
  });

  it("rechaza mas de dos decimales", () => {
    const result = fullQuestionSchema.safeParse(mc(0.355));
    expect(result.success).toBe(false);
  });

  it("acepta una rubrica con decimales que suma el puntaje de la pregunta", () => {
    const result = fullQuestionSchema.safeParse({
      id: "q2", position: 1, type: "long", prompt: "Explicá", points: 1.85,
      config: { rubric: [0.35, 0.35, 0.4, 0.35, 0.4].map((maxPoints, index) => ({ id: `r${index}`, label: `c${index}`, maxPoints })) },
    });
    expect(result.success).toBe(true);
  });

  it("suma sin restos de coma flotante", () => {
    const questions = [
      ...Array.from({ length: 18 }, () => mc(0.35)),
      mc(1.85),
      mc(1.85),
    ] as FullQuestion[];
    expect(sumPoints(questions.slice(0, 18))).toBe(6.3);
    expect(examTotalPoints(questions)).toBe(10);
    expect(roundPoints(0.1 + 0.2)).toBe(0.3);
  });
});
