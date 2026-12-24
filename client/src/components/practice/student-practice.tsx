import { useQuery } from "@tanstack/react-query";
import { Crosshair } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { StudentPractice as Practice } from "@shared/practice";
import { DIFF_STYLE, DifficultyBar, ago, problemUrl } from "./practice-overview";

/** Student page: the topics they are practising now and their last accepted problem. */
export default function StudentPractice({ username }: { username: string }) {
  const { data, isLoading } = useQuery<Practice & { days: number }>({
    queryKey: [`/api/students/${encodeURIComponent(username)}/practice?days=30`],
    staleTime: 60_000,
  });

  const last = data?.recent[0];
  const maxFocus = Math.max(1, ...(data?.focus.map((f) => f.solved) ?? [1]));

  return (
    <Card className="shadow-soft border-border/70">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Crosshair className="h-5 w-5 text-primary" /> Practising now</CardTitle>
        <p className="text-sm text-muted-foreground">Topics and difficulty of the problems they got accepted in the last {data?.days ?? 30} days.</p>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-32 rounded-xl" />
        ) : !data || data.solved === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            No accepted problems recorded in the last 30 days.
          </p>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
            <div className="min-w-0 space-y-4">
              {last && (
                <div className="rounded-xl border border-primary/25 bg-accent/50 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">Last solved · {ago(last.solvedAt)}</p>
                  <a href={problemUrl(last.slug)} target="_blank" rel="noreferrer" className="mt-1 block truncate text-lg font-semibold text-foreground hover:text-primary hover:underline" title={last.title}>
                    {last.frontendId ? `${last.frontendId}. ` : ""}{last.title}
                  </a>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className={cn("rounded px-1.5 py-0.5 text-[11px] font-semibold", DIFF_STYLE[last.difficulty].bg, DIFF_STYLE[last.difficulty].text)}>{DIFF_STYLE[last.difficulty].label}</span>
                    {last.topics.slice(0, 4).map((t) => <span key={t} className="rounded bg-background px-1.5 py-0.5 text-[11px] text-muted-foreground">{t}</span>)}
                  </div>
                </div>
              )}
              <div>
                <div className="flex items-baseline justify-between">
                  <p className="text-sm font-medium text-foreground">{data.solved} problems solved</p>
                  <p className="text-xs text-muted-foreground">
                    <span className="leetcode-easy">{data.easy}E</span> · <span className="leetcode-medium">{data.medium}M</span> · <span className="leetcode-hard">{data.hard}H</span>
                  </p>
                </div>
                <DifficultyBar easy={data.easy} medium={data.medium} hard={data.hard} className="mt-2 h-2" />
              </div>
            </div>

            <div className="min-w-0">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Focus topics</p>
              {data.focus.length === 0 ? (
                <p className="text-sm text-muted-foreground">Topic tags aren't available for these problems yet.</p>
              ) : (
                <ul className="space-y-2.5">
                  {data.focus.map((f) => (
                    <li key={f.name}>
                      <div className="flex justify-between text-sm"><span className="truncate text-foreground">{f.name}</span><span className="tabular-nums text-muted-foreground">{f.solved}</span></div>
                      <div className="mt-1 h-1.5 rounded-full bg-muted"><div className="h-1.5 rounded-full bg-primary" style={{ width: `${(f.solved / maxFocus) * 100}%` }} /></div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
