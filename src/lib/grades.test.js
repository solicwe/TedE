import { describe, expect, it } from "vitest";
import { byTerm, formatGpa, gradePoint, summarize } from "./grades.js";

const credits = { CPE101: 3, CPE102: 3, GEN101: 2, LAB: 1, ZERO: 0 };
const creditOf = (id) => credits[id];

describe("gradePoint", () => {
  it("maps letters to points and counts E and F as zero", () => {
    expect(gradePoint("A")).toBe(4);
    expect(gradePoint("C+")).toBe(2.5);
    expect(gradePoint("E")).toBe(0);
    expect(gradePoint("F")).toBe(0);
  });
  it("returns null for anything that is not a grade", () => {
    expect(gradePoint("")).toBeNull();
    expect(gradePoint("S")).toBeNull();
    expect(gradePoint("toString")).toBeNull();
  });
});

describe("summarize", () => {
  it("weights grades by credits", () => {
    const s = summarize(
      [{ courseId: "CPE101", grade: "A" }, { courseId: "GEN101", grade: "C" }],
      creditOf,
    );
    expect(s.totalCredits).toBe(5);
    expect(s.totalPoints).toBe(16);
    expect(formatGpa(s.gpa)).toBe("3.20");
  });
  it("counts an F: it adds credits but no points", () => {
    const s = summarize(
      [{ courseId: "CPE101", grade: "A" }, { courseId: "CPE102", grade: "F" }],
      creditOf,
    );
    expect(s.totalCredits).toBe(6);
    expect(formatGpa(s.gpa)).toBe("2.00");
  });
  it("leaves out unknown grades and zero-credit courses", () => {
    const s = summarize(
      [{ courseId: "LAB", grade: "" }, { courseId: "ZERO", grade: "A" }, { courseId: "NOPE", grade: "A" }],
      creditOf,
    );
    expect(s).toEqual({ totalCredits: 0, totalPoints: 0, gpa: 0 });
    expect(formatGpa(s.gpa)).toBe("0.00");
  });
});

describe("byTerm", () => {
  it("groups by year and term, oldest first, with a GPA per term", () => {
    const terms = byTerm(
      [
        { courseId: "CPE102", grade: "B", year: 2568, sem: 1 },
        { courseId: "CPE101", grade: "A", year: 2567, sem: 2 },
        { courseId: "GEN101", grade: "B+", year: 2567, sem: 2 },
        { courseId: "LAB", grade: "A", year: "", sem: 1 },
      ],
      creditOf,
    );
    expect(terms.map((t) => `${t.year}/${t.sem}`)).toEqual(["2567/2", "2568/1"]);
    expect(formatGpa(terms[0].gpa)).toBe("3.80");
    expect(formatGpa(terms[1].gpa)).toBe("3.00");
  });
});
