import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { Crosshair, Search, Users, Flame, Moon, ExternalLink, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import StudentAvatar from "@/components/student-avatar";
import { cn } from "@/lib/utils";
import { PRACTICE_WINDOWS, type Difficulty, type PracticeOverview as Overview, type StudentPractice } from "@shared/practice";

export const DIFF_STYLE: Record<Difficulty, { label: string; text: string; bg: string; dot: string }> = {
  EASY: { label: "Easy", text: "leetcode-easy", bg: "bg-emerald-500/10", dot: "bg-leetcode-easy" },
  MEDIUM: { label: "Medium", text: "leetcode-medium", bg: "bg-amber-500/10", dot: "bg-leetcode-medium" },
  HARD: { label: "Hard", text: "leetcode-hard", bg: "bg-red-500/10", dot: "bg-leetcode-hard" },
};

export const problemUrl = (slug: string) => `https://leetcode.com/problems/${encodeURIComponent(slug)}/`;
export const ago = (iso: string | null) => (iso ? formatDistanceToNow(new Date(iso), { addSuffix: true }) : "—");

/** Easy / medium / hard as one thin stacked bar. */
export function DifficultyBar({ easy, medium, hard, className }: { easy: number; medium: number; hard: number; className?: string }) {
  const total = easy + medium + hard || 1;
  return (
    <div className={cn("flex h-1.5 overflow-hidden rounded-full bg-muted", className)} aria-label={`${easy} easy, ${medium} medium, ${hard} hard`}>
      <span className="bg-leetcode-easy" style={{ width: `${(easy / total) * 100}%` }} />
      <span className="bg-leetcode-medium" style={{ width: `${(medium / total) * 100}%` }} />
      <span className="bg-leetcode-hard" style={{ width: `${(hard / total) * 100}%` }} />
    </div>
  );
}

function MiniStat({ label, value, hint, icon }: { label: string; value: React.ReactNode; hint?: string; icon: React.ReactNode }) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-background/60 p-3">
      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">{icon}{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">{value}</p>
      {hint && <p className="truncate text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

const PAGE = 9;

function StudentCard({ entry, topic }: { entry: StudentPractice; topic: string | null }) {
  const s = entry.student;
  const problems = topic ? [...entry.recent].sort((a, b) => Number(b.topics.includes(topic)) - Number(a.topics.includes(topic))) : entry.recent;
  return (
    <div className="flex min-w-0 flex-col rounded-xl border border-border bg-card p-4 transition-shadow hover:shadow-md">
      <div className="flex items-center gap-3">
        <StudentAvatar name={s.name} githubUsername={s.githubUsername} profilePhoto={s.profilePhoto} size={40} />
        <div className="min-w-0 flex-1">
          <Link href={`/student/${encodeURIComponent(s.username)}`} className="block truncate font-semibold text-foreground hover:text-primary">{s.name}</Link>
          <p className="truncate text-xs text-muted-foreground">@{s.username} · {s.batch}</p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold tabular-nums text-primary">{entry.solved}</p>
          <p className="text-[10px] text-muted-foreground">solved</p>
        </div>
      </div>

      <DifficultyBar easy={entry.easy} medium={entry.medium} hard={entry.hard} className="mt-3" />
      <p className="mt-1.5 flex gap-3 text-[11px] text-muted-foreground">
        <span className="leetcode-easy">{entry.easy} easy</span>
        <span className="leetcode-medium">{entry.medium} medium</span>
        <span className="leetcode-hard">{entry.hard} hard</span>
        <span className="ml-auto">active {ago(entry.lastSolvedAt)}</span>
      </p>

      {entry.focus.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {entry.focus.map((f) => (
            <span key={f.name} className={cn("rounded-md px-1.5 py-0.5 text-[11px]", f.name === topic ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground")}>
              {f.name}
            </span>
          ))}
        </div>
      )}

      <ul className="mt-3 space-y-1.5">
        {problems.slice(0, 3).map((p) => (
          <li key={p.slug} className="flex min-w-0 items-center gap-2 text-sm">
            <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", DIFF_STYLE[p.difficulty].dot)} />
            <a href={problemUrl(p.slug)} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate text-foreground hover:text-primary hover:underline" title={p.title}>
              {p.frontendId ? <span className="text-muted-foreground">{p.frontendId}. </span> : null}{p.title}
            </a>
            <span className="shrink-0 text-[11px] text-muted-foreground">{formatDistanceToNow(new Date(p.solvedAt))}</span>
          </li>
        ))}
      </ul>
      {entry.solved > 3 && (
        <Link href={`/student/${encodeURIComponent(s.username)}`} className="mt-2 text-xs font-medium text-primary hover:underline">
          +{entry.solved - 3} more in this period
        </Link>
      )}
    </div>
  );
}

/** Analytics section: what every student has been practising lately. */
export default function PracticeOverview() {
  const [days, setDays] = useState<number>(14);
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string | null>(null);
  const [shown, setShown] = useState(PAGE);

  const { data, isLoading, isError } = useQuery<Overview>({
    queryKey: [`/api/practice?days=${days}`],
    staleTime: 60_000,
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.students ?? []).filter((e) => {
      if (topic && !e.recent.some((p) => p.topics.includes(topic)) && !e.focus.some((f) => f.name === topic)) return false;
      if (!q) return true;
      return (
        e.student.name.toLowerCase().includes(q) ||
        e.student.username.toLowerCase().includes(q) ||
        e.recent.some((p) => p.title.toLowerCase().includes(q) || p.topics.some((t) => t.toLowerCase().includes(q)))
      );
    });
  }, [data, query, topic]);

  const t = data?.totals;

  return (
    <Card className="shadow-soft border-border/70">
      <CardHeader className="flex flex-col gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2"><Crosshair className="h-5 w-5 text-primary" /> What students are practising</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">Problems each student got accepted recently, and the topics the batch is working on.</p>
        </div>
        <div className="flex shrink-0 rounded-lg border border-border bg-muted/50 p-0.5" role="tablist" aria-label="Time window">
          {PRACTICE_WINDOWS.map((d) => (
            <button
              key={d}
              role="tab"
              aria-selected={days === d}
              onClick={() => { setDays(d); setShown(PAGE); }}
              className={cn("rounded-md px-3 py-1 text-sm font-medium transition-colors", days === d ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}
            >
              {d}d
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {isLoading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
        ) : isError || !data || !t ? (
          <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">Couldn't load practice data. Try again in a moment.</p>
        ) : t.students === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">No students yet. Import your roster from the Admin page.</p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <MiniStat label="Practising" value={`${t.practising}/${t.students}`} hint={`solved something in ${data.days} days`} icon={<Users className="h-3.5 w-3.5" />} />
              <MiniStat label="Problems solved" value={t.solved} hint="accepted in this period" icon={<Flame className="h-3.5 w-3.5" />} />
              <div className="col-span-2 min-w-0 rounded-xl border border-border bg-background/60 p-3">
                <p className="text-xs font-medium text-muted-foreground">Difficulty mix</p>
                <DifficultyBar easy={t.easy} medium={t.medium} hard={t.hard} className="mt-3 h-2.5" />
                <p className="mt-2 flex flex-wrap gap-x-4 text-xs">
                  <span className="leetcode-easy font-medium">{t.easy} easy</span>
                  <span className="leetcode-medium font-medium">{t.medium} medium</span>
                  <span className="leetcode-hard font-medium">{t.hard} hard</span>
                </p>
              </div>
            </div>

            {data.topics.length > 0 && (
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Topics in practice · students</p>
                  {topic && (
                    <button onClick={() => setTopic(null)} className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                      <X className="h-3 w-3" /> Clear
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {data.topics.map((tp) => (
                    <button
                      key={tp.slug}
                      onClick={() => { setTopic(topic === tp.name ? null : tp.name); setShown(PAGE); }}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                        topic === tp.name ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:border-primary/40 hover:bg-accent",
                      )}
                    >
                      {tp.name} <span className={topic === tp.name ? "opacity-80" : "text-muted-foreground"}>{tp.students}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {t.practising === 0 ? (
              <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                No accepted problems recorded in the last {data.days} days. Problems appear here after a sync.
              </p>
            ) : (
              <div>
                <div className="relative mb-3 max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input value={query} onChange={(e) => { setQuery(e.target.value); setShown(PAGE); }} placeholder="Search a student, problem or topic" className="pl-9" />
                </div>
                {filtered.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">No students match.</p>
                ) : (
                  <>
                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                      {filtered.slice(0, shown).map((e) => <StudentCard key={e.student.id} entry={e} topic={topic} />)}
                    </div>
                    {filtered.length > shown && (
                      <div className="mt-4 text-center">
                        <button onClick={() => setShown(shown + PAGE)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted">
                          Show more ({filtered.length - shown} left)
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="min-w-0 rounded-xl border border-border bg-background/60 p-4">
                <p className="flex items-center gap-2 font-semibold text-foreground"><Users className="h-4 w-4 text-primary" /> Solved by several students</p>
                {data.popular.length === 0 ? (
                  <p className="mt-2 text-sm text-muted-foreground">No problem was solved by more than one student in this period.</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {data.popular.map((p) => (
                      <li key={p.slug} className="flex min-w-0 items-center gap-2 text-sm">
                        <span className={cn("shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold", DIFF_STYLE[p.difficulty].bg, DIFF_STYLE[p.difficulty].text)}>{DIFF_STYLE[p.difficulty].label}</span>
                        <a href={problemUrl(p.slug)} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate hover:text-primary hover:underline">
                          {p.frontendId ? `${p.frontendId}. ` : ""}{p.title}
                        </a>
                        <span className="shrink-0 text-xs text-muted-foreground">{p.students} students</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="min-w-0 rounded-xl border border-border bg-background/60 p-4">
                <p className="flex items-center gap-2 font-semibold text-foreground"><Moon className="h-4 w-4 text-muted-foreground" /> Nothing solved in {data.days} days</p>
                {data.quiet.length === 0 ? (
                  <p className="mt-2 text-sm text-muted-foreground">Everyone solved at least one problem. 🎉</p>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {data.quiet.slice(0, 40).map((q) => (
                      <Link key={q.id} href={`/student/${encodeURIComponent(q.username)}`} className="rounded-full border border-border bg-card px-2.5 py-1 text-xs text-foreground hover:border-primary/40">
                        {q.name}
                      </Link>
                    ))}
                    {data.quiet.length > 40 && <span className="px-1 py-1 text-xs text-muted-foreground">+{data.quiet.length - 40} more</span>}
                  </div>
                )}
              </div>
            </div>

            <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
              Based on each student's recent accepted submissions on LeetCode, collected at every sync. Latest: {ago(data.lastSolvedAt)}.
              <a href="https://leetcode.com/problemset/" target="_blank" rel="noreferrer" className="inline-flex items-center text-primary hover:underline">LeetCode <ExternalLink className="ml-0.5 h-3 w-3" /></a>
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
