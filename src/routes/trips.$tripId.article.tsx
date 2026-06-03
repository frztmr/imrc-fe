import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppSelector } from "@/store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Clock, MapPin, Printer, Share2 } from "lucide-react";
import type { Trip } from "@/store/types";
import { toast } from "sonner";

export const Route = createFileRoute("/trips/$tripId/article")({
  component: Article,
  head: () => ({ meta: [{ title: "Article — IMRC" }] }),
});

function initialsOf(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function readMinutes(t: Trip) {
  const words =
    (t.report.adjustments?.length ?? 0) +
    t.appointments.reduce((s, a) => s + a.agenda.length + a.outcome.length + a.notes.length, 0) +
    t.retailAudits.reduce((s, a) => s + (a.notes?.length ?? 0), 0) +
    t.partnerLogs.reduce((s, p) => s + p.notes.length, 0) +
    t.sentiment.reduce((s, p) => s + p.note.length, 0);
  return Math.max(3, Math.round(words / 200) + 2);
}

function Article() {
  const { tripId } = Route.useParams();
  const trip = useAppSelector((s) => s.trips.trips.find((t) => t.id === tripId));
  if (!trip) throw notFound();

  const cities = (trip.cities ?? []).join(", ");
  const cover = trip.retailAudits.flatMap((a) => (a.photos ?? []).map((p) => p.url))[0];
  const allPhotos = trip.retailAudits.flatMap((a) => (a.photos ?? []).map((p) => p.url));
  const topComp = trip.competitors[0];

  const share = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share) {
      try { await navigator.share({ title: trip.title, url }); return; } catch { /* ignore */ }
    }
    try { await navigator.clipboard.writeText(url); toast.success("Link copied"); }
    catch { toast.error("Couldn't copy link"); }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl">
        <div className="mb-4 flex items-center justify-between gap-2">
          <Link to="/trips/$tripId" params={{ tripId }} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to trip
          </Link>
          <div className="flex items-center gap-2 print:hidden">
            <Button size="sm" variant="outline" onClick={share}><Share2 className="mr-1 h-4 w-4" /> Share</Button>
            <Button size="sm" variant="outline" onClick={() => window.print()}><Printer className="mr-1 h-4 w-4" /> Print</Button>
          </div>
        </div>

        <article className="space-y-6">
          <header className="space-y-3">
            <Badge variant="outline" className="w-fit">Field Article · {trip.country}</Badge>
            <h1 className="text-3xl font-semibold leading-tight tracking-tight md:text-4xl">{trip.title}</h1>
            <p className="text-lg text-muted-foreground">
              A market-visit account from {cities}, {trip.country}. Compiled from {trip.appointments.length} meeting(s),
              {" "}{trip.retailAudits.length} store audit(s) and {trip.sentiment.length} consumer note(s).
            </p>
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary text-xs text-primary-foreground">{initialsOf(trip.assignee)}</AvatarFallback>
                </Avatar>
                <span className="font-medium text-foreground">{trip.assignee}</span>
              </div>
              <span>·</span>
              <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {trip.startDate} → {trip.endDate}</span>
              <span>·</span>
              <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {cities}</span>
              <span>·</span>
              <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {readMinutes(trip)} min read</span>
            </div>
          </header>

          {cover && (
            <img src={cover} alt={cities + " field cover"} className="aspect-[16/9] w-full rounded-lg border object-cover" />
          )}

          <Section title="The lay of the land">
            <p>
              We landed in <strong>{cities}</strong> with one question: can our noodle range earn shelf space against
              {" "}{topComp ? <strong>{topComp.brand}</strong> : <strong>local incumbents</strong>}?
              {topComp ? " " + topComp.brand + " is currently " + topComp.presence.toLowerCase() + " at " + topComp.price + ". " : " "}
              Import duty sits at <strong>{trip.marketIntel.importDuty || "—"}</strong>, VAT at <strong>{trip.marketIntel.vat || "—"}</strong>,
              and the regulatory bar is <strong>{trip.marketIntel.certifications || "to be confirmed"}</strong>.
            </p>
          </Section>

          {trip.appointments.length > 0 && (
            <Section title="Meetings on the ground">
              <p>Across {trip.appointments.length} meeting(s) we walked partners through the range and listened hard.</p>
              <div className="not-prose mt-4 space-y-3">
                {trip.appointments.map((a) => (
                  <Card key={a.id}>
                    <CardContent className="space-y-1.5 p-4 text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-semibold">{a.partner}</div>
                        <div className="text-xs text-muted-foreground">{a.date}{a.location ? " · " + a.location : ""}</div>
                      </div>
                      {a.contact && <div className="text-xs text-muted-foreground">With {a.contact}</div>}
                      {a.agenda && <p><span className="font-medium">Agenda — </span>{a.agenda}</p>}
                      {a.outcome && <p><span className="font-medium">Outcome — </span>{a.outcome}</p>}
                      {a.notes && <p className="text-muted-foreground">{a.notes}</p>}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </Section>
          )}

          {trip.retailAudits.length > 0 && (
            <Section title="At the shelf">
              <p>
                We audited {trip.retailAudits.length} store(s) to read the shelf in person — facings, pricing, promo mechanics
                and out-of-stocks.
              </p>
              <div className="not-prose mt-4 space-y-4">
                {trip.retailAudits.map((a) => (
                  <Card key={a.id}>
                    <CardContent className="space-y-2 p-4 text-sm">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="font-semibold">{a.storeName}</div>
                        {a.category && <Badge variant="secondary">{a.category}</Badge>}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Shelf {a.shelfPrice || "—"} · Promo {a.promoPrice || "—"}
                        {a.contactPerson ? " · " + a.contactPerson : ""}
                      </div>
                      {a.notes && <p>{a.notes}</p>}
                      {a.details && a.details.length > 0 && (
                        <ul className="grid gap-1 text-xs">
                          {a.details.map((d) => (
                            <li key={d.id} className="grid grid-cols-[140px_1fr] gap-2">
                              <span className="text-muted-foreground">{d.label}</span>
                              <span>{d.value}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {a.photos && a.photos.length > 0 && (
                        <div className="flex gap-2 overflow-x-auto pt-1">
                          {a.photos.map((p, i) => (
                            <figure key={p.id} className="flex-none">
                              <img src={p.url} alt={p.caption || a.storeName + " photo " + (i + 1)} className="h-24 w-24 rounded-md border object-cover" />
                              {p.caption && <figcaption className="mt-1 max-w-[6rem] text-[10px] text-muted-foreground">{p.caption}</figcaption>}
                            </figure>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </Section>
          )}

          {trip.sentiment.length > 0 && (
            <Section title="What consumers told us">
              <ul className="space-y-2">
                {trip.sentiment.map((s) => (
                  <li key={s.id}>
                    <blockquote className="border-l-4 border-primary/40 pl-4 italic text-foreground/90">
                      “{s.note}”
                    </blockquote>
                    {s.competitor && <div className="pl-4 text-xs text-muted-foreground">vs. {s.competitor}</div>}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {trip.toolkit.items.some((i) => i.checked || i.notes) && (
            <Section title="What we carried into the field">
              <ul className="space-y-1">
                {trip.toolkit.items.filter((i) => i.checked || i.notes).map((i) => (
                  <li key={i.id}>
                    <span className="font-medium">{i.label}</span>
                    {i.notes ? <span className="text-muted-foreground"> — {i.notes}</span> : null}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section title="Where we go from here">
            <p>
              Our forecast for the next cycle stands at <strong>{trip.report.forecastVolume.toLocaleString()} units</strong>.
              {trip.report.adjustments ? <> The single biggest product adjustment: <strong>{trip.report.adjustments}</strong>.</> : null}
              {trip.report.followUpSent ? " Follow-up notes have already gone out to every confirmed partner." : " Follow-up notes are queued for the 48-hour window."}
            </p>
          </Section>

          {allPhotos.length > 1 && (
            <Section title="Field gallery">
              <div className="not-prose grid grid-cols-2 gap-2 sm:grid-cols-3">
                {allPhotos.slice(0, 9).map((src, i) => (
                  <img key={i} src={src} alt={"gallery " + (i + 1)} className="aspect-square w-full rounded-md border object-cover" />
                ))}
              </div>
            </Section>
          )}

          <footer className="border-t pt-4 text-sm text-muted-foreground">
            Written from the field by {trip.assignee} · {trip.startDate}
          </footer>
        </article>
      </div>
    </AppShell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-xl font-semibold tracking-tight md:text-2xl">{title}</h2>
      <div className="prose prose-sm max-w-none text-foreground/90 [&_p]:leading-relaxed">
        {children}
      </div>
    </section>
  );
}
