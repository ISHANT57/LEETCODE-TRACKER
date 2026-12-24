import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  RefreshCw,
  Users,
  Activity,
  BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import PageHeader from "@/components/page-header";
import StatCard from "@/components/stat-card";
import PracticeOverview from "@/components/practice/practice-overview";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { CHART_AXIS, CHART_GRID, CHART_TOOLTIP_STYLE } from "@/lib/constants";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface StudentTrend {
  student: { name: string; leetcodeUsername: string; leetcodeProfileLink: string };
  checkpoints: (number | null)[];
  currentSolved: number;
  baselineSolved: number | null;
  baselineDate: string | null;
  improvement: number;
  improvementPercent: number;
  status: "improved" | "declined" | "same";
}

interface AnalyticsData {
  summaryStats: {
    totalStudents: number;
    improved: number;
    declined: number;
    same: number;
    averageImprovement: number;
  };
  checkpoints: { date: string; label: string }[];
  baselineDate: string;
  firstSnapshot: string | null;
  lastSnapshot: string | null;
  top10Students: StudentTrend[];
  top15Improvers: StudentTrend[];
  progressCategories: { improved: number; declined: number; same: number };
  classAverageProgression: { week: string; average: number | null; students: number }[];
  allStudentsData: StudentTrend[];
}

const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

const COLORS = {
  improved: "#10B981",
  declined: "#EF4444",
  same: "#94A3B8",
  primary: "#3B82F6",
  secondary: "#8B5CF6",
};
const PIE_COLORS = [COLORS.improved, COLORS.declined, COLORS.same];

function statusBadge(status: string) {
  switch (status) {
    case "improved":
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
    case "declined":
      return "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20";
    default:
      return "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20";
  }
}

function statusIcon(status: string) {
  switch (status) {
    case "improved":
      return <TrendingUp className="h-4 w-4 text-emerald-500" />;
    case "declined":
      return <TrendingDown className="h-4 w-4 text-red-500" />;
    default:
      return <Minus className="h-4 w-4 text-muted-foreground" />;
  }
}

export default function AnalyticsDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [autoRefresh, setAutoRefresh] = useState(false);

  const { data: analyticsData, isLoading, error, refetch } = useQuery<AnalyticsData>({
    queryKey: ["/api/analytics"],
    refetchInterval: autoRefresh ? 30000 : false,
  });

  const syncMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/sync/all"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analytics"] });
      toast({ title: "Sync completed", description: "All student data has been updated with real-time LeetCode data." });
    },
    onError: () => {
      toast({ title: "Sync failed", description: "Failed to sync with LeetCode. Please try again.", variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <div className="text-center">
          <RefreshCw className="mx-auto mb-4 h-8 w-8 animate-spin text-primary" />
          <p className="text-lg font-medium text-foreground">Loading analytics data…</p>
        </div>
      </div>
    );
  }

  if (error || !analyticsData) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <div className="text-center">
          <p className="mb-4 text-lg font-medium text-destructive">Failed to load analytics data</p>
          <Button onClick={() => refetch()} variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  const total = analyticsData.summaryStats.totalStudents || 0;
  const pct = (n: number) => (total ? ((n / total) * 100).toFixed(1) : "0.0");
  const avgImp = analyticsData.summaryStats.averageImprovement;

  // One row per checkpoint (oldest first) plus "Now"; one line per top student.
  const sinceLabel = shortDate(analyticsData.baselineDate);
  const trendData = [
    ...analyticsData.checkpoints.map((c, i) => {
      const row: Record<string, string | number | null> = { label: c.label };
      analyticsData.top10Students.forEach((s) => (row[s.student.name] = s.checkpoints[i]));
      return row;
    }),
    Object.fromEntries([["label", "Now"], ...analyticsData.top10Students.map((s) => [s.student.name, s.currentSolved])]),
  ];
  const hasHistory = analyticsData.allStudentsData.some((s) => s.checkpoints.some((v) => v !== null));

  const improvementData = analyticsData.top15Improvers.map((student) => ({
    name: student.student.name.split(" ").slice(0, 2).join(" "),
    improvement: student.improvement,
  }));

  const pieData = [
    { name: "Improved", value: analyticsData.progressCategories.improved, color: COLORS.improved },
    { name: "Declined", value: analyticsData.progressCategories.declined, color: COLORS.declined },
    { name: "Same", value: analyticsData.progressCategories.same, color: COLORS.same },
  ];

  return (
    <div>
      <PageHeader
        icon={<BarChart3 size={20} />}
        title="Analytics Dashboard"
        description={
          analyticsData.lastSnapshot
            ? `From the daily snapshots each sync saves${analyticsData.firstSnapshot ? `, ${shortDate(analyticsData.firstSnapshot)} to ${shortDate(analyticsData.lastSnapshot)}` : ""}`
            : "Progress from the daily snapshots each sync saves"
        }
        actions={
          <>
            <Button onClick={() => setAutoRefresh(!autoRefresh)} variant={autoRefresh ? "default" : "outline"} size="sm">
              <RefreshCw className={`mr-2 h-4 w-4 ${autoRefresh ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">{autoRefresh ? "Auto-Refresh ON" : "Auto-Refresh OFF"}</span>
            </Button>
            <Button onClick={() => syncMutation.mutate()} disabled={syncMutation.isPending} size="sm">
              <RefreshCw className={`mr-2 h-4 w-4 ${syncMutation.isPending ? "animate-spin" : ""}`} />
              {syncMutation.isPending ? "Syncing…" : "Sync"}
            </Button>
          </>
        }
      />

      <div className="page-container py-6 space-y-6">
        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            label="Total Students"
            value={total}
            icon={<Users size={18} />}
          />
          <StatCard
            label="Improved"
            value={<span className="text-emerald-600 dark:text-emerald-400">{analyticsData.summaryStats.improved}</span>}
            hint={`${pct(analyticsData.summaryStats.improved)}%`}
            icon={<TrendingUp size={18} />}
            accent="text-emerald-600 dark:text-emerald-400 bg-emerald-500/10"
          />
          <StatCard
            label="Declined"
            value={<span className="text-red-600 dark:text-red-400">{analyticsData.summaryStats.declined}</span>}
            hint={`${pct(analyticsData.summaryStats.declined)}%`}
            icon={<TrendingDown size={18} />}
            accent="text-red-600 dark:text-red-400 bg-red-500/10"
          />
          <StatCard
            label="Unchanged"
            value={<span className="text-muted-foreground">{analyticsData.summaryStats.same}</span>}
            hint={`${pct(analyticsData.summaryStats.same)}%`}
            icon={<Minus size={18} />}
            accent="text-slate-600 dark:text-slate-400 bg-slate-500/10"
          />
          <StatCard
            label="Avg Improvement"
            value={
              <span className={avgImp >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}>
                {avgImp >= 0 ? "+" : ""}{avgImp}
              </span>
            }
            hint={`problems since ${sinceLabel}`}
            icon={<Activity size={18} />}
            accent="text-blue-600 dark:text-blue-400 bg-blue-500/10"
          />
        </div>

        <PracticeOverview />

        {!hasHistory && (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
            The weekly charts fill in as daily syncs build up history. No snapshots older than a week yet, so changes are counted from each student's first snapshot.
          </div>
        )}

        {/* Charts row 1 */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <Card className="shadow-soft border-border/70">
            <CardHeader>
              <CardTitle>Top 10 Students Progress Trend</CardTitle>
              <p className="text-sm text-muted-foreground">Total problems solved at each of the last four weeks, and now</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" {...CHART_GRID} />
                  <XAxis dataKey="label" tick={CHART_AXIS} tickLine={false} axisLine={false} />
                  <YAxis tick={CHART_AXIS} tickLine={false} axisLine={false} domain={["auto", "auto"]} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  {analyticsData.top10Students.map((s, index) => (
                    <Line
                      key={s.student.leetcodeUsername}
                      type="monotone"
                      dataKey={s.student.name}
                      stroke={`hsl(${(index * 360) / 10}, 70%, 55%)`}
                      strokeWidth={2}
                      dot={{ r: 2 }}
                      connectNulls
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="shadow-soft border-border/70">
            <CardHeader>
              <CardTitle>Top 15 Students with Most Improvement</CardTitle>
              <p className="text-sm text-muted-foreground">Most problems solved since {sinceLabel}</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={improvementData}>
                  <CartesianGrid strokeDasharray="3 3" {...CHART_GRID} />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} tick={CHART_AXIS} tickLine={false} axisLine={false} />
                  <YAxis tick={CHART_AXIS} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(value: number) => [`${value} problems`, "Improvement"]} />
                  <Bar dataKey="improvement" fill={COLORS.primary} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Charts row 2 */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <Card className="shadow-soft border-border/70">
            <CardHeader>
              <CardTitle>Progress Categories Distribution</CardTitle>
              <p className="text-sm text-muted-foreground">Students who solved more, fewer or the same number of problems since {sinceLabel}</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="shadow-soft border-border/70">
            <CardHeader>
              <CardTitle>Class Average Progress Over Time</CardTitle>
              <p className="text-sm text-muted-foreground">Average total solved at each weekly checkpoint, over students with a snapshot by then</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={analyticsData.classAverageProgression}>
                  <defs>
                    <linearGradient id="classAvg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={COLORS.secondary} stopOpacity={0.35} />
                      <stop offset="100%" stopColor={COLORS.secondary} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" {...CHART_GRID} />
                  <XAxis dataKey="week" tick={CHART_AXIS} tickLine={false} axisLine={false} />
                  <YAxis tick={CHART_AXIS} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(value: number) => [`${value} problems`, "Class Average"]} />
                  <Area type="monotone" dataKey="average" stroke={COLORS.secondary} strokeWidth={2.5} fill="url(#classAvg)" connectNulls />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Detailed table */}
        <Card className="shadow-soft border-border/70">
          <CardHeader>
            <CardTitle>Detailed Student Comparison</CardTitle>
            <p className="text-sm text-muted-foreground">
              Total solved at each weekly checkpoint and now. "—" means the student had no snapshot yet; their change is counted from their first one.
            </p>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Username</TableHead>
                    {analyticsData.checkpoints.map((c) => (
                      <TableHead key={c.date} className="text-right whitespace-nowrap">{c.label}</TableHead>
                    ))}
                    <TableHead className="text-right">Current</TableHead>
                    <TableHead className="text-right">Change</TableHead>
                    <TableHead className="text-right">Improvement %</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {analyticsData.allStudentsData.map((student, index) => {
                    const current = student.currentSolved;
                    const up = student.improvement >= 0;
                    return (
                      <TableRow key={student.student.leetcodeUsername ?? index}>
                        <TableCell className="font-medium text-foreground">{student.student.name}</TableCell>
                        <TableCell>
                          <a
                            href={student.student.leetcodeProfileLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                          >
                            @{student.student.leetcodeUsername}
                          </a>
                        </TableCell>
                        {student.checkpoints.map((v, i) => (
                          <TableCell key={i} className="text-right tabular-nums text-muted-foreground">{v ?? "—"}</TableCell>
                        ))}
                        <TableCell className="text-right font-semibold tabular-nums text-foreground">{current}</TableCell>
                        <TableCell className={`text-right font-medium tabular-nums ${up ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
                          {up ? "+" : ""}{student.improvement}
                        </TableCell>
                        <TableCell className={`text-right tabular-nums ${student.improvementPercent >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
                          {student.improvementPercent >= 0 ? "+" : ""}{student.improvementPercent}%
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {statusIcon(student.status)}
                            <Badge variant="outline" className={statusBadge(student.status)}>
                              {student.status}
                            </Badge>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
