// Grade points and GPA math, shared by the GPA calculator, GPAX, transcript and leaderboard.

export const GRADE_POINTS = {
  A: 4.0,
  "B+": 3.5,
  B: 3.0,
  "C+": 2.5,
  C: 2.0,
  "D+": 1.5,
  D: 1.0,
  E: 0.0,
  F: 0.0,
};

export const GRADE_LETTERS = Object.keys(GRADE_POINTS);

/** Grade point for a letter, or null when the letter is not a grade. E and F count as 0. */
export function gradePoint(letter) {
  return Object.prototype.hasOwnProperty.call(GRADE_POINTS, letter) ? GRADE_POINTS[letter] : null;
}

/**
 * Total credits, total grade points and GPA for a list of grades.
 * rows: [{ courseId, grade }]; creditOf: courseId -> credits.
 * A row with an unknown grade or no credits is left out.
 */
export function summarize(rows, creditOf) {
  let totalCredits = 0;
  let totalPoints = 0;
  for (const r of rows) {
    const gp = gradePoint(r.grade);
    const credit = Number(creditOf(r.courseId)) || 0;
    if (gp === null || credit <= 0) continue;
    totalCredits += credit;
    totalPoints += gp * credit;
  }
  return { totalCredits, totalPoints, gpa: totalCredits ? totalPoints / totalCredits : 0 };
}

/** Rows grouped by academic year and term, oldest first, each with its own GPA. */
export function byTerm(rows, creditOf) {
  const groups = new Map();
  for (const r of rows) {
    const year = Number(r.year);
    const sem = Number(r.sem);
    if (!year || !sem) continue;
    const key = `${year}_${sem}`;
    if (!groups.has(key)) groups.set(key, { year, sem, rows: [] });
    groups.get(key).rows.push(r);
  }
  return [...groups.values()]
    .sort((a, b) => a.year - b.year || a.sem - b.sem)
    .map((t) => ({ ...t, ...summarize(t.rows, creditOf) }));
}

export const formatGpa = (n) => (Number.isFinite(n) ? n.toFixed(2) : "0.00");
