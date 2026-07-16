import { describe, expect, test } from "@jest/globals";
import { calculateFine } from "../src/utils/calculateFine.js";

describe("Fine Calculation Tests", () => {
  test("returns zero when the book is returned on time", () => {
    const result = calculateFine(
      "2026-07-10",
      "2026-07-10",
      5
    );

    expect(result).toBe(0);
  });

  test("calculates the correct overdue fine", () => {
    const result = calculateFine(
      "2026-07-10",
      "2026-07-13",
      5
    );

    expect(result).toBe(15);
  });

  test("throws an error when an invalid date is supplied", () => {
    expect(() => {
      calculateFine("invalid-date", "2026-07-13", 5);
    }).toThrow("Invalid date supplied");
  });
});