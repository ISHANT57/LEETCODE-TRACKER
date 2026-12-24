import { storage } from "../storage";
import type { DailyProgress, Student } from "@shared/schema";

/**
 * Batch analytics built only from the daily_progress snapshots each sync
 * stores. Progress is read at weekly checkpoints (7, 14, 21 and 28 days ago)
 * and compared with the latest snapshot; nothing comes from spreadsheets.
 */

export const CHECKPOINT_WEEKS = 4;
const DAY = 86_400_000;

export interface Checkpoint {
  date: string; // YYYY-MM-DD
  label: string; // "Nov 26"
}

export interface StudentTrend {
  student: Student;
  checkpoints: (number | null)[]; // solved at each checkpoint, oldest first; null = no snapshot yet
  currentSolved: number;
  baselineSolved: number | null;
  baselineDate: string | null;
  improvement: number;
  improvementPercent: number;
  status: "improved" | "declined" | "same";
}

const isoDate = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const label = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export function checkpointDates(now: Date, weeks = CHECKPOINT_WEEKS): Checkpoint[] {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Array.from({ length: weeks }, (_, i) => {
    const date = isoDate(today - (weeks - i) * 7 * DAY);
    return { date, label: label(date) };
  });
}

/** Total solved on the last snapshot taken on or before `date`. `history` is newest-first. */
function solvedAsOf(history: DailyProgress[], date: string): number | null {
  for (const p of history) if (p.date <= date) return p.totalSolved;
  return null;
}

export function buildStudentTrend(student: Student, history: DailyProgress[], points: Checkpoint[]): StudentTrend {
  const checkpoints = points.map((c) => solvedAsOf(history, c.date));
  const currentSolved = history[0]?.totalSolved ?? 0;

  // Compare against the oldest checkpoint we have data for; a student added
  // more recently is compared against their first snapshot.
  let baselineSolved: number | null = null;
  let baselineDate: string | null = null;
  const firstWithData = checkpoints.findIndex((v) => v !== null);
  if (firstWithData !== -1) {
    baselineSolved = checkpoints[firstWithData];
    baselineDate = points[firstWithData].date;
  } else if (history.length > 1) {
    const oldest = history[history.length - 1];
    baselineSolved = oldest.totalSolved;
    baselineDate = oldest.date;
  }

  const improvement = baselineSolved === null ? 0 : currentSolved - baselineSolved;
  const improvementPercent =
    baselineSolved && baselineSolved > 0 ? Math.round((improvement / baselineSolved) * 1000) / 10 : 0;

  return {
    student,
    checkpoints,
    currentSolved,
    baselineSolved,
    baselineDate,
    improvement,
    improvementPercent,
    status: improvement > 0 ? "improved" : improvement < 0 ? "declined" : "same",
  };
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function summarizeAnalytics(students: Student[], progressByStudent: Map<string, DailyProgress[]>, now = new Date()) {
  const points = checkpointDates(now);
  const all = students.map((s) => buildStudentTrend(s, progressByStudent.get(s.id) || [], points));

  const improved = all.filter((s) => s.status === "improved").length;
  const declined = all.filter((s) => s.status === "declined").length;
  const same = all.length - improved - declined;
  const averageImprovement = all.length ? round2(all.reduce((sum, s) => sum + s.improvement, 0) / all.length) : 0;

  // Class average at each checkpoint, over the students who had a snapshot then.
  const classAverageProgression = [
    ...points.map((c, i) => {
      const vals = all.map((s) => s.checkpoints[i]).filter((v): v is number => v !== null);
      return { week: c.label, date: c.date, students: vals.length, average: vals.length ? round2(vals.reduce((a, b) => a + b, 0) / vals.length) : null };
    }),
    (() => {
      const synced = all.filter((s) => (progressByStudent.get(s.student.id) || []).length > 0);
      return {
        week: "Now",
        date: isoDate(now.getTime()),
        students: synced.length,
        average: synced.length ? round2(synced.reduce((a, s) => a + s.currentSolved, 0) / synced.length) : null,
      };
    })(),
  ];

  const byCurrent = [...all].sort((a, b) => b.currentSolved - a.currentSolved);
  const top10Students = byCurrent.slice(0, 10);
  const top15Improvers = all
    .filter((s) => s.improvement > 0)
    .sort((a, b) => b.improvement - a.improvement)
    .slice(0, 15);

  const snapshotDates = Array.from(progressByStudent.values()).flatMap((h) => (h.length ? [h[0].date, h[h.length - 1].date] : []));
  const firstSnapshot = snapshotDates.length ? snapshotDates.reduce((a, b) => (a < b ? a : b)) : null;
  const lastSnapshot = snapshotDates.length ? snapshotDates.reduce((a, b) => (a > b ? a : b)) : null;

  return {
    summaryStats: { totalStudents: all.length, improved, declined, same, averageImprovement },
    checkpoints: points,
    baselineDate: points[0].date,
    firstSnapshot,
    lastSnapshot,
    top10Students,
    top15Improvers,
    progressCategories: { improved, declined, same },
    classAverageProgression,
    allStudentsData: byCurrent,
  };
}

export async function getAnalytics(now = new Date()) {
  const [students, progressByStudent] = await Promise.all([
    storage.getAllStudents(),
    storage.getAllDailyProgressGrouped(),
  ]);
  return summarizeAnalytics(students, progressByStudent, now);
}
