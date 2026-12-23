import { useEffect, useMemo, useState } from "react";
import {
  Code2,
  RefreshCw,
  LayoutDashboard,
  Trophy,
  Target,
  Lightbulb,
  Crosshair,
  Users,
  ShieldCheck,
  Upload,
  Gauge,
  Rocket,
  Check,
  ArrowRight,
  Github,
  Smartphone,
  Menu,
  X,
  Flame,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoginCard } from "@/pages/login";

const REPO_URL = "https://github.com/ISHANT57/LEETCODE-TRACKER";
const WRAP = "mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12";

/** Scroll to the sign-in card and put the cursor in its email field. */
function goToSignIn() {
  const card = document.getElementById("signin");
  card?.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => card?.querySelector<HTMLInputElement>("input[type=email]")?.focus({ preventScroll: true }), 450);
}

function BrandMark({ size = "md" }: { size?: "md" | "lg" }) {
  const box = size === "lg" ? "h-11 w-11 rounded-2xl" : "h-9 w-9 rounded-xl";
  return (
    <span className={`flex shrink-0 items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md shadow-blue-900/20 ${box}`}>
      <Code2 className={size === "lg" ? "h-6 w-6 text-white" : "h-5 w-5 text-white"} />
    </span>
  );
}

function Eyebrow({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <p className={`inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] ${dark ? "text-blue-300" : "text-primary"}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dark ? "bg-blue-300" : "bg-primary"}`} />
      {children}
    </p>
  );
}

/* ── Header ─────────────────────────────────────────────────────────────── */

const NAV = [
  { href: "#features", label: "Features" },
  { href: "#analytics", label: "Analytics" },
  { href: "#how", label: "How it works" },
  { href: "#mobile", label: "Mobile" },
];

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-40 border-b transition-colors safe-top ${scrolled || open ? "border-border bg-background/85 backdrop-blur-md" : "border-transparent bg-transparent"}`}>
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-4 px-3 sm:px-6 lg:px-10">
        <a href="#top" className="flex items-center gap-2.5">
          <BrandMark />
          <span className="leading-tight">
            <span className="block text-[15px] font-bold tracking-tight text-foreground">LeetCode <span className="text-gradient-brand">Tracker</span></span>
            <span className="block text-[11px] text-muted-foreground">Student progress, by batch</span>
          </span>
        </a>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <a href={REPO_URL} target="_blank" rel="noreferrer" aria-label="Source on GitHub" className="hidden rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground sm:inline-flex">
            <Github className="h-5 w-5" />
          </a>
          <Button size="sm" onClick={goToSignIn} className="rounded-xl px-4">Sign in</Button>
          <button type="button" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)} className="min-touch rounded-lg p-2 text-foreground hover:bg-muted md:hidden">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-border px-3 pb-3 pt-2 md:hidden">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
              {n.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}

/* ── Hero ───────────────────────────────────────────────────────────────── */

const HIGHLIGHTS = ["Daily LeetCode sync", "Batch & university leaderboards", "Topic scores with recommendations", "Weekly goals & progress", "Side-by-side compare"];

function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_15%_-10%,hsl(221_83%_53%/0.14),transparent_60%),radial-gradient(40rem_24rem_at_95%_10%,hsl(239_84%_67%/0.12),transparent_60%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-[0.35] [background-image:linear-gradient(hsl(214_32%_91%)_1px,transparent_1px),linear-gradient(90deg,hsl(214_32%_91%)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />

      <div className={`${WRAP} grid items-center gap-12 pb-16 pt-12 sm:pt-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:pb-24 lg:pt-20`}>
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-blue-500" /></span>
            Synced from LeetCode every 24 hours
          </span>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl xl:text-7xl">
            Every student's LeetCode progress,{" "}
            <span className="text-gradient-brand">in one place.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Track solved problems by difficulty, streaks and submissions for a whole cohort. Rank batches fairly, see which topics each student is weak in, and give them the next problems to practise.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" onClick={goToSignIn} className="h-12 gap-2 rounded-xl px-6 text-base shadow-lg shadow-blue-600/25">
              Open the dashboard <ArrowRight className="h-4 w-4" />
            </Button>
            <Button size="lg" variant="outline" asChild className="h-12 rounded-xl bg-card px-6 text-base">
              <a href="#features">See what's inside</a>
            </Button>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2.5">
            {HIGHLIGHTS.map((h) => (
              <li key={h} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                <Check className="h-4 w-4 text-emerald-600" /> {h}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:mx-0 lg:justify-self-end">
          <div aria-hidden className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-blue-500/15 via-indigo-500/10 to-transparent blur-2xl" />
          <div className="mb-3 flex items-center gap-3">
            <BrandMark size="lg" />
            <div>
              <p className="font-semibold text-foreground">Sign in to continue</p>
              <p className="text-xs text-muted-foreground">The dashboard is for your university or club only.</p>
            </div>
          </div>
          <LoginCard id="signin" className="shadow-xl shadow-slate-900/5" />
        </div>
      </div>
    </section>
  );
}

/* ── Features ───────────────────────────────────────────────────────────── */

const FEATURES = [
  { icon: RefreshCw, title: "Automatic LeetCode sync", body: "Solved counts by difficulty, the submission calendar, recent accepted problems and badges, pulled from LeetCode daily or on demand." },
  { icon: LayoutDashboard, title: "Dashboards at every level", body: "A student directory, a page for each student, dashboards for each batch, and one view for the whole university." },
  { icon: Trophy, title: "Leaderboards & live tracker", body: "Overall, batch and university rankings. The live tracker and analytics refresh every 30 seconds." },
  { icon: Target, title: "Topic scores", body: "A score for every LeetCode topic, weighted by difficulty and fading over 90 days, so it shows what a student knows now." },
  { icon: Lightbulb, title: "What to practise next", body: "Each student gets fundamental, refresh and new problem suggestions based on their weakest topics." },
  { icon: Crosshair, title: "Goal profiles", body: "Compare a student's topic scores with a target such as an Amazon or Google interview profile, or one you define." },
  { icon: Users, title: "Compare students", body: "Put up to four students side by side: difficulty mix, topics, streaks and recent activity." },
  { icon: ShieldCheck, title: "Admin tools", body: "CSV import and export, weekly progress uploads, bulk edits and sync controls, all behind sign-in." },
];

function Features() {
  return (
    <section id="features" className="scroll-mt-20 border-t border-border bg-card/60 py-20 lg:py-28">
      <div className={WRAP}>
        <div className="max-w-3xl">
          <Eyebrow>Features</Eyebrow>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">Built for whoever runs the cohort.</h2>
          <p className="mt-4 text-lg text-muted-foreground">No more updating a spreadsheet by hand. Import your students once and the tracker keeps every number current.</p>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="group rounded-2xl border border-border bg-background p-6 transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-semibold text-foreground">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Analytics preview (illustrative sample data) ───────────────────────── */

const SAMPLE_LEADERS = [
  { name: "Aarav S.", batch: "2027", solved: 612, streak: 41 },
  { name: "Diya K.", batch: "2028", solved: 547, streak: 23 },
  { name: "Kabir M.", batch: "2027", solved: 498, streak: 19 },
  { name: "Ananya R.", batch: "2028", solved: 451, streak: 12 },
  { name: "Vihaan P.", batch: "2027", solved: 433, streak: 9 },
];

const SAMPLE_TOPICS = [
  { name: "Arrays", score: 86 },
  { name: "Dynamic Programming", score: 54 },
  { name: "Graphs", score: 41 },
  { name: "Trees", score: 72 },
  { name: "Binary Search", score: 63 },
];

function Panel({ title, note, children, className = "" }: { title: string; note?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`min-w-0 rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur ${className}`}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-semibold text-white">{title}</h3>
        {note && <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">{note}</span>}
      </div>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Heatmap() {
  // Deterministic pseudo-random sample so the preview looks the same every visit.
  const cells = useMemo(() => {
    let seed = 7;
    const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    return Array.from({ length: 52 * 7 }, (_, i) => {
      const r = rand() + (i / (52 * 7)) * 0.35;
      return r < 0.45 ? 0 : r < 0.7 ? 1 : r < 0.9 ? 2 : r < 1.1 ? 3 : 4;
    });
  }, []);
  const shade = ["bg-white/[0.06]", "bg-blue-900", "bg-blue-700", "bg-blue-500", "bg-blue-300"];
  return (
    <div>
      <div className="grid grid-flow-col grid-rows-7 gap-[2px] overflow-hidden sm:gap-[3px]">
        {cells.map((v, i) => <span key={i} className={`aspect-square w-full rounded-[2px] ${shade[v]}`} />)}
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1"><Flame className="h-3.5 w-3.5 text-amber-400" /> 41-day streak</span>
        <span className="flex items-center gap-1">Less {shade.map((c) => <span key={c} className={`h-2.5 w-2.5 rounded-[2px] ${c}`} />)} More</span>
      </div>
    </div>
  );
}

function AnalyticsPreview() {
  const easy = 1840, medium = 2210, hard = 610;
  const total = easy + medium + hard;
  const pct = (n: number) => `${((n / total) * 100).toFixed(1)}%`;

  return (
    <section id="analytics" className="scroll-mt-20 bg-[hsl(222,47%,11%)] py-20 text-white lg:py-28">
      <div className={WRAP}>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <Eyebrow dark>Analytics</Eyebrow>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">See the whole batch at a glance.</h2>
            <p className="mt-4 text-lg text-slate-300">Difficulty mix, rankings, daily activity and topic strength, for one student or everyone at once.</p>
          </div>
          <span className="w-fit rounded-full border border-white/15 px-3 py-1 font-mono text-[11px] text-slate-400">Preview with sample data</span>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-flow-dense lg:grid-cols-3">
          <Panel title="Batch 2027 · solved by difficulty" note={`${total.toLocaleString()} solved`}>
            <div className="flex h-3 overflow-hidden rounded-full">
              <span className="bg-leetcode-easy" style={{ width: pct(easy) }} />
              <span className="bg-leetcode-medium" style={{ width: pct(medium) }} />
              <span className="bg-leetcode-hard" style={{ width: pct(hard) }} />
            </div>
            <dl className="mt-5 grid grid-cols-3 gap-3">
              {[
                { label: "Easy", n: easy, cls: "leetcode-easy" },
                { label: "Medium", n: medium, cls: "leetcode-medium" },
                { label: "Hard", n: hard, cls: "leetcode-hard" },
              ].map((d) => (
                <div key={d.label} className="rounded-xl bg-white/[0.04] p-3">
                  <dt className={`text-xs font-medium ${d.cls}`}>{d.label}</dt>
                  <dd className="mt-1 text-xl font-bold tabular-nums">{d.n.toLocaleString()}</dd>
                  <dd className="text-[11px] text-slate-400">{pct(d.n)}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          <Panel title="University leaderboard" note="this week" className="lg:col-start-3 lg:row-span-2 lg:row-start-1">
            <ol className="space-y-2">
              {SAMPLE_LEADERS.map((s, i) => (
                <li key={s.name} className="flex items-center gap-3 rounded-xl bg-white/[0.03] px-3 py-2.5">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${i === 0 ? "bg-amber-400 text-slate-900" : i === 1 ? "bg-slate-300 text-slate-900" : i === 2 ? "bg-orange-400 text-slate-900" : "bg-white/10 text-slate-300"}`}>{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{s.name}</span>
                    <span className="block text-[11px] text-slate-400">Batch {s.batch} · {s.streak}-day streak</span>
                  </span>
                  <span className="text-right">
                    <span className="block text-sm font-bold tabular-nums">{s.solved}</span>
                    <span className="block text-[10px] text-slate-400">solved</span>
                  </span>
                </li>
              ))}
            </ol>
            <div className="mt-5 rounded-xl border border-blue-400/20 bg-blue-500/10 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">Suggested next for Kabir</p>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-200">
                <li className="flex items-center justify-between gap-2"><span className="truncate">Course Schedule</span><span className="leetcode-medium text-xs">Medium · Graphs</span></li>
                <li className="flex items-center justify-between gap-2"><span className="truncate">House Robber II</span><span className="leetcode-medium text-xs">Medium · DP</span></li>
                <li className="flex items-center justify-between gap-2"><span className="truncate">Word Ladder</span><span className="leetcode-hard text-xs">Hard · Graphs</span></li>
              </ul>
            </div>
          </Panel>

          <Panel title="Topic scores" note="90-day decay">
            <ul className="space-y-3">
              {SAMPLE_TOPICS.map((t) => (
                <li key={t.name}>
                  <div className="flex justify-between text-xs"><span className="text-slate-300">{t.name}</span><span className="tabular-nums text-slate-400">{t.score}</span></div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-white/10">
                    <div className={`h-1.5 rounded-full ${t.score >= 70 ? "bg-emerald-400" : t.score >= 50 ? "bg-blue-400" : "bg-amber-400"}`} style={{ width: `${t.score}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Submission activity" note="last 12 months" className="lg:col-span-2">
            <Heatmap />
          </Panel>
        </div>
      </div>
    </section>
  );
}

/* ── How it works ───────────────────────────────────────────────────────── */

const STEPS = [
  { icon: Upload, title: "Import your students", body: "Upload a CSV with names, LeetCode usernames and batches. Weekly progress sheets can be imported too." },
  { icon: RefreshCw, title: "Sync from LeetCode", body: "Every profile is fetched at startup and then every 24 hours. Admins can sync one student or everyone at any time." },
  { icon: Gauge, title: "Score every topic", body: "Solved problems are mapped to topic tags and scored by difficulty, with older work slowly counting less." },
  { icon: Rocket, title: "Act on it", body: "Rank batches, set weekly goals, spot who has gone quiet and hand each student the next problems to solve." },
];

function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-20 py-20 lg:py-28">
      <div className={WRAP}>
        <div className="max-w-3xl">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">From a CSV to a live leaderboard.</h2>
        </div>
        <ol className="relative mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, body }, i) => (
            <li key={title} className="relative rounded-2xl border border-border bg-card p-6">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-900/20">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs font-semibold text-muted-foreground">0{i + 1}</span>
              </div>
              <h3 className="mt-5 font-semibold text-foreground">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ── Mobile + CTA ───────────────────────────────────────────────────────── */

function MobileAndCta() {
  return (
    <section id="mobile" className="scroll-mt-20 pb-20 lg:pb-28">
      <div className={WRAP}>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-600 px-6 py-12 text-white sm:px-12 lg:px-16 lg:py-16">
          <div aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
          <div aria-hidden className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-indigo-400/30 blur-3xl" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Your batch's progress, ready when you are.</h2>
              <p className="mt-4 max-w-xl text-lg text-blue-100">Sign in to see today's numbers. On a phone, install it from your browser's menu or use the Android app; it opens full screen like any other app.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button size="lg" onClick={goToSignIn} className="h-12 gap-2 rounded-xl bg-white px-6 text-base text-blue-700 hover:bg-blue-50">
                  Sign in <ArrowRight className="h-4 w-4" />
                </Button>
                <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/30 px-6 font-medium text-white hover:bg-white/10">
                  <Github className="h-4 w-4" /> Source on GitHub
                </a>
              </div>
            </div>
            <ul className="space-y-3">
              {[
                { icon: Smartphone, text: "Installable web app with an offline screen" },
                { icon: RefreshCw, text: "Fresh data every day, or sync on demand" },
                { icon: ShieldCheck, text: "Private: only signed-in members can see it" },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur">
                  <Icon className="h-5 w-5 shrink-0 text-blue-100" />
                  <span className="text-sm font-medium">{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border bg-card/60 safe-bottom">
      <div className={`${WRAP} flex flex-col items-start justify-between gap-4 py-8 sm:flex-row sm:items-center`}>
        <div className="flex items-center gap-2.5">
          <BrandMark />
          <span className="text-sm text-muted-foreground">LeetCode Tracker · student progress for universities and coding clubs</span>
        </div>
        <div className="flex items-center gap-5 text-sm text-muted-foreground">
          <a href="#features" className="hover:text-foreground">Features</a>
          <a href="#how" className="hover:text-foreground">How it works</a>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="hover:text-foreground">GitHub</a>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}

/** Public landing page shown to signed-out visitors; the sign-in form sits in the hero. */
export default function Landing() {
  // The app shell scrolls inside <main>; this page scrolls the window.
  useEffect(() => {
    document.documentElement.style.scrollBehavior = "smooth";
    return () => { document.documentElement.style.scrollBehavior = ""; };
  }, []);

  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      <Header />
      <main>
        <Hero />
        <Features />
        <AnalyticsPreview />
        <HowItWorks />
        <MobileAndCta />
      </main>
      <Footer />
    </div>
  );
}
