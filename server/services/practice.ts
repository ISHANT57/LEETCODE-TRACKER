import { and, eq, gte, inArray } from "drizzle-orm";
import { problemTags, problems, students, studentSolves } from "@shared/schema";
import {
  summarizePractice,
  summarizeStudentPractice,
  type PracticeOverview,
  type PracticeStudent,
  type SolveRow,
  type StudentPractice,
} from "@shared/practice";

// Any drizzle Postgres database (neon-http in the app, node-postgres in checks).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = any;

const studentColumns = {
  id: students.id,
  name: students.name,
  username: students.leetcodeUsername,
  batch: students.batch,
  profilePhoto: students.profilePhoto,
  githubUsername: students.githubUsername,
};

/** Accepted problems since `since`, with difficulty and topic tags. */
async function loadSolves(db: Db, since: Date, studentIds?: string[]): Promise<SolveRow[]> {
  if (studentIds && studentIds.length === 0) return [];
  const where = studentIds
    ? and(gte(studentSolves.solvedAt, since), inArray(studentSolves.studentId, studentIds))
    : gte(studentSolves.solvedAt, since);
  const solves: { studentId: string; slug: string; title: string; frontendId: string | null; difficulty: string; solvedAt: Date }[] = await db
    .select({
      studentId: studentSolves.studentId,
      slug: studentSolves.problemSlug,
      title: problems.title,
      frontendId: problems.questionFrontendId,
      difficulty: problems.difficulty,
      solvedAt: studentSolves.solvedAt,
    })
    .from(studentSolves)
    .innerJoin(problems, eq(problems.titleSlug, studentSolves.problemSlug))
    .where(where);
  if (solves.length === 0) return [];

  const slugs = Array.from(new Set(solves.map((s) => s.slug)));
  const tags: { slug: string; tagSlug: string; tagName: string }[] = [];
  for (let i = 0; i < slugs.length; i += 500) {
    tags.push(
      ...(await db
        .select({ slug: problemTags.problemSlug, tagSlug: problemTags.tagSlug, tagName: problemTags.tagName })
        .from(problemTags)
        .where(inArray(problemTags.problemSlug, slugs.slice(i, i + 500)))),
    );
  }
  const bySlug = new Map<string, { slug: string; name: string }[]>();
  for (const t of tags) {
    const list = bySlug.get(t.slug) ?? [];
    list.push({ slug: t.tagSlug, name: t.tagName });
    bySlug.set(t.slug, list);
  }
  return solves.map((s) => ({ ...s, solvedAt: new Date(s.solvedAt), topics: bySlug.get(s.slug) ?? [] }));
}

export async function getPracticeOverview(db: Db, days: number, batch?: string, now = new Date()): Promise<PracticeOverview> {
  const roster: PracticeStudent[] = await db
    .select(studentColumns)
    .from(students)
    .where(batch ? eq(students.batch, batch) : undefined);
  const since = new Date(now.getTime() - days * 86_400_000);
  const rows = await loadSolves(db, since, batch ? roster.map((s) => s.id) : undefined);
  return summarizePractice(roster, rows, now, days);
}

export async function getStudentPractice(db: Db, username: string, days: number, now = new Date()): Promise<(StudentPractice & { days: number }) | null> {
  const [student]: PracticeStudent[] = await db.select(studentColumns).from(students).where(eq(students.leetcodeUsername, username));
  if (!student) return null;
  const rows = await loadSolves(db, new Date(now.getTime() - days * 86_400_000), [student.id]);
  return { ...summarizeStudentPractice(student, rows, 20, 6), days };
}
