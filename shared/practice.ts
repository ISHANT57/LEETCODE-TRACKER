// "What students are practising": accepted problems in a recent window,
// grouped by student and by topic. Pure functions, shared by the API and
// the client types.

export type Difficulty = "EASY" | "MEDIUM" | "HARD";

export interface PracticeStudent {
  id: string;
  name: string;
  username: string;
  batch: string;
  profilePhoto: string | null;
  githubUsername: string | null;
}

/** One accepted problem (its latest accepted submission time). */
export interface SolveRow {
  studentId: string;
  slug: string;
  title: string;
  frontendId: string | null;
  difficulty: string;
  solvedAt: Date;
  topics: { slug: string; name: string }[];
}

export interface PracticeProblem {
  slug: string;
  title: string;
  frontendId: string | null;
  difficulty: Difficulty;
  solvedAt: string;
  topics: string[];
}

export interface StudentPractice {
  student: PracticeStudent;
  solved: number;
  easy: number;
  medium: number;
  hard: number;
  /** Their most practised topics in the window, most first. */
  focus: { name: string; solved: number }[];
  lastSolvedAt: string | null;
  recent: PracticeProblem[];
}

export interface PracticeOverview {
  days: number;
  totals: {
    students: number;
    practising: number;
    quiet: number;
    solved: number;
    easy: number;
    medium: number;
    hard: number;
  };
  /** Topics across the cohort: how many students practised each. */
  topics: { slug: string; name: string; students: number; solved: number }[];
  /** Problems the most students solved in the window. */
  popular: { slug: string; title: string; frontendId: string | null; difficulty: Difficulty; students: number }[];
  students: StudentPractice[];
  quiet: PracticeStudent[];
  lastSolvedAt: string | null;
}

export const PRACTICE_WINDOWS = [7, 14, 30] as const;

export function normalizeDifficulty(d: string): Difficulty {
  const u = d.toUpperCase();
  return u === "HARD" ? "HARD" : u === "MEDIUM" ? "MEDIUM" : "EASY";
}

const toProblem = (r: SolveRow): PracticeProblem => ({
  slug: r.slug,
  title: r.title,
  frontendId: r.frontendId,
  difficulty: normalizeDifficulty(r.difficulty),
  solvedAt: r.solvedAt.toISOString(),
  topics: r.topics.map((t) => t.name),
});

/** One student's practice in the window (rows must belong to that student). */
export function summarizeStudentPractice(student: PracticeStudent, rows: SolveRow[], recentLimit = 5, focusLimit = 3): StudentPractice {
  const sorted = [...rows].sort((a, b) => b.solvedAt.getTime() - a.solvedAt.getTime());
  const counts = { EASY: 0, MEDIUM: 0, HARD: 0 };
  const topicCounts = new Map<string, number>();
  for (const r of sorted) {
    counts[normalizeDifficulty(r.difficulty)]++;
    for (const t of r.topics) topicCounts.set(t.name, (topicCounts.get(t.name) ?? 0) + 1);
  }
  const focus = Array.from(topicCounts.entries())
    .map(([name, solved]) => ({ name, solved }))
    .sort((a, b) => b.solved - a.solved || a.name.localeCompare(b.name))
    .slice(0, focusLimit);
  return {
    student,
    solved: sorted.length,
    easy: counts.EASY,
    medium: counts.MEDIUM,
    hard: counts.HARD,
    focus,
    lastSolvedAt: sorted[0]?.solvedAt.toISOString() ?? null,
    recent: sorted.slice(0, recentLimit).map(toProblem),
  };
}

/** The cohort view: who practised what in the last `days` days. */
export function summarizePractice(students: PracticeStudent[], rows: SolveRow[], now: Date, days: number): PracticeOverview {
  const since = now.getTime() - days * 86_400_000;
  const inWindow = rows.filter((r) => r.solvedAt.getTime() >= since && r.solvedAt.getTime() <= now.getTime());
  const byStudent = new Map<string, SolveRow[]>();
  for (const r of inWindow) {
    const list = byStudent.get(r.studentId);
    if (list) list.push(r);
    else byStudent.set(r.studentId, [r]);
  }

  const practising: StudentPractice[] = [];
  const quiet: PracticeStudent[] = [];
  for (const s of students) {
    const mine = byStudent.get(s.id);
    if (mine?.length) practising.push(summarizeStudentPractice(s, mine));
    else quiet.push(s);
  }
  practising.sort((a, b) => b.solved - a.solved || (b.lastSolvedAt ?? "").localeCompare(a.lastSolvedAt ?? "") || a.student.name.localeCompare(b.student.name));
  quiet.sort((a, b) => a.name.localeCompare(b.name));

  const known = new Set(students.map((s) => s.id));
  const counted = inWindow.filter((r) => known.has(r.studentId));
  const topicMap = new Map<string, { slug: string; name: string; students: Set<string>; solved: number }>();
  const problemMap = new Map<string, { slug: string; title: string; frontendId: string | null; difficulty: Difficulty; students: Set<string> }>();
  const totals = { EASY: 0, MEDIUM: 0, HARD: 0 };
  let last = 0;
  for (const r of counted) {
    totals[normalizeDifficulty(r.difficulty)]++;
    last = Math.max(last, r.solvedAt.getTime());
    for (const t of r.topics) {
      const e = topicMap.get(t.slug) ?? { slug: t.slug, name: t.name, students: new Set<string>(), solved: 0 };
      e.students.add(r.studentId);
      e.solved++;
      topicMap.set(t.slug, e);
    }
    const p = problemMap.get(r.slug) ?? { slug: r.slug, title: r.title, frontendId: r.frontendId, difficulty: normalizeDifficulty(r.difficulty), students: new Set<string>() };
    p.students.add(r.studentId);
    problemMap.set(r.slug, p);
  }

  return {
    days,
    totals: {
      students: students.length,
      practising: practising.length,
      quiet: quiet.length,
      solved: counted.length,
      easy: totals.EASY,
      medium: totals.MEDIUM,
      hard: totals.HARD,
    },
    topics: Array.from(topicMap.values())
      .map((t) => ({ slug: t.slug, name: t.name, students: t.students.size, solved: t.solved }))
      .sort((a, b) => b.students - a.students || b.solved - a.solved || a.name.localeCompare(b.name))
      .slice(0, 24),
    popular: Array.from(problemMap.values())
      .filter((p) => p.students.size >= 2)
      .map((p) => ({ slug: p.slug, title: p.title, frontendId: p.frontendId, difficulty: p.difficulty, students: p.students.size }))
      .sort((a, b) => b.students - a.students || a.title.localeCompare(b.title))
      .slice(0, 8),
    students: practising,
    quiet,
    lastSolvedAt: last ? new Date(last).toISOString() : null,
  };
}
