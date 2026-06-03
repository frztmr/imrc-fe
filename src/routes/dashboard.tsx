import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppSelector } from "@/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plane, MapPin, CheckCircle2, Clock, TrendingUp, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Dashboard — IMRC" },
      { name: "description", content: "Overview of international market research trips and KPIs." },
    ],
  }),
});

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    planned: { label: "Planned", cls: "bg-info/10 text-info border-info/20" },
    in_progress: { label: "In Progress", cls: "bg-warning/15 text-warning-foreground border-warning/30" },
    completed: { label: "Completed", cls: "bg-success/10 text-success border-success/20" },
  };
  const v = map[status] ?? map.planned;
  return <Badge variant="outline" className={v.cls}>{v.label}</Badge>;
}

function Index() {
  const trips = useAppSelector((s) => s.trips.trips);
  const totalForecast = trips.reduce((s, t) => s + (t.report?.forecastVolume ?? 0), 0);
  const active = trips.filter((t) => t.status === "in_progress").length;
  const planned = trips.filter((t) => t.status === "planned").length;
  const completed = trips.filter((t) => t.status === "completed").length;

  const stats = [
    { label: "Active Trips", value: active, icon: Plane, tone: "text-info" },
    { label: "Planned", value: planned, icon: Clock, tone: "text-warning-foreground" },
    { label: "Completed", value: completed, icon: CheckCircle2, tone: "text-success" },
    { label: "Forecast Volume", value: totalForecast.toLocaleString(), icon: TrendingUp, tone: "text-primary" },
  ];

  return (
    <AppShell>
      <section className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Welcome back</h1>
        <p className="text-sm text-muted-foreground">Your international market research at a glance.</p>
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="border-border/60">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">{s.label}</span>
                  <Icon className={`h-4 w-4 ${s.tone}`} />
                </div>
                <div className="mt-2 text-2xl font-semibold">{s.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent trips</h2>
          <Link to="/trips" className="flex items-center gap-1 text-sm text-primary hover:underline">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {trips.slice(0, 4).map((t) => (
            <Link key={t.id} to="/trips/$tripId" params={{ tripId: t.id }}>
              <Card className="transition hover:border-primary/40 hover:shadow-sm">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base">{t.title}</CardTitle>
                    <StatusBadge status={t.status} />
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{(t.cities ?? []).join(", ")}, {t.country}</span>
                    <span>·</span>
                    <span>{t.assignee}</span>
                    <span>·</span>
                    <span>{t.startDate} → {t.endDate}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
