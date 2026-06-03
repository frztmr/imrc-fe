import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppSelector } from "@/store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Clock, MapPin, TrendingUp, ArrowRight, BookOpen } from "lucide-react";
import type { Trip } from "@/store/types";

export const Route = createFileRoute("/reports")({
  component: Reports,
  head: () => ({
    meta: [
      { title: "Field Articles — IMRC" },
      { name: "description", content: "Long-form market visit articles from the field." },
    ],
  }),
});

function initialsOf(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function readMinutes(t: Trip) {
  const words =
    (t.report.adjustments?.length ?? 0) +
    t.partnerLogs.reduce((s, p) => s + p.notes.length, 0) +
    t.sentiment.reduce((s, p) => s + p.note.length, 0);
  return Math.max(2, Math.round(words / 250) + 2);
}

function snippet(t: Trip) {
  const comp = t.competitors[0];
  const cities = (t.cities ?? []).join(", ");
  return `In ${cities}, ${t.country}, the shelf reality is clear${comp ? `: ${comp.brand} sits at ${comp.price}, ${comp.presence.toLowerCase()}` : ""}. Our forecast lands at ${t.report.forecastVolume.toLocaleString()} units, with ${t.retailAudits.length} store audits and ${t.partnerLogs.length} partner conversations behind it.`;
}

function Hero({ trip }: { trip: Trip }) {
  const cover = trip.retailAudits.flatMap((a) => (a.photos ?? []).map((p) => p.url))[0];
  return (
    <Card className="overflow-hidden">
      <div className="grid md:grid-cols-2">
        {cover ? (
          <img
            src={cover}
            alt={`${(trip.cities ?? []).join(", ")} field cover`}
            className="h-56 w-full object-cover md:h-full"
            loading="lazy"
          />
        ) : (
          <div className="grid h-56 place-items-center bg-gradient-to-br from-primary/20 to-accent md:h-full">
            <BookOpen className="h-12 w-12 text-primary/70" />
          </div>
        )}
        <CardContent className="flex flex-col justify-center gap-3 p-6">
          <Badge variant="outline" className="w-fit">Featured Article</Badge>
          <h2 className="text-2xl font-semibold leading-tight md:text-3xl">{trip.title}</h2>
          <p className="text-sm text-muted-foreground">{snippet(trip)}</p>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <Avatar className="h-7 w-7">
              <AvatarFallback className="bg-primary text-[10px] text-primary-foreground">
                {initialsOf(trip.assignee)}
              </AvatarFallback>
            </Avatar>
            <span className="font-medium text-foreground">{trip.assignee}</span>
            <span>·</span>
            <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {readMinutes(trip)} min read</span>
          </div>
          <Link
            to="/trips/$tripId"
            params={{ tripId: trip.id }}
            className="inline-flex w-fit items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            Read article <ArrowRight className="h-4 w-4" />
          </Link>
        </CardContent>
      </div>
    </Card>
  );
}

function ArticleCard({ trip }: { trip: Trip }) {
  const cover = trip.retailAudits.flatMap((a) => (a.photos ?? []).map((p) => p.url))[0];
  return (
    <Link to="/trips/$tripId" params={{ tripId: trip.id }} className="group block">
      <Card className="h-full overflow-hidden">
        {cover ? (
          <img
            src={cover}
            alt={`${(trip.cities ?? []).join(", ")} cover`}
            loading="lazy"
            className="h-44 w-full object-cover transition group-hover:scale-[1.02]"
          />
        ) : (
          <div className="grid h-44 place-items-center bg-gradient-to-br from-secondary to-muted">
            <BookOpen className="h-10 w-10 text-muted-foreground/60" />
          </div>
        )}
        <CardContent className="space-y-2 p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="outline" className="rounded-full">{trip.country}</Badge>
            <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {(trip.cities ?? []).join(", ")}</span>
          </div>
          <h3 className="line-clamp-2 text-base font-semibold leading-snug group-hover:text-primary">
            {trip.title}
          </h3>
          <p className="line-clamp-3 text-sm text-muted-foreground">{snippet(trip)}</p>
          <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6">
                <AvatarFallback className="bg-primary text-[10px] text-primary-foreground">
                  {initialsOf(trip.assignee)}
                </AvatarFallback>
              </Avatar>
              <span>{trip.assignee}</span>
            </div>
            <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {readMinutes(trip)} min</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function Reports() {
  const trips = useAppSelector((s) => s.trips.trips);
  const totalForecast = trips.reduce((s, t) => s + (t.report?.forecastVolume ?? 0), 0);
  const [featured, ...rest] = trips;

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Field Articles</h1>
        <p className="text-sm text-muted-foreground">
          Long-form market visit reports — written from the field, ready to share.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-lg border bg-card p-4 text-sm">
        <TrendingUp className="h-4 w-4 text-primary" />
        <span className="text-muted-foreground">Aggregate forecast across all articles:</span>
        <span className="font-semibold">{totalForecast.toLocaleString()} units</span>
      </div>

      {featured && <Hero trip={featured} />}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((t) => (
          <ArticleCard key={t.id} trip={t} />
        ))}
      </div>
    </AppShell>
  );
}
