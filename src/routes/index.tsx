import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppSelector } from "@/store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Heart, MessageCircle, Share2, Bookmark, MapPin, Sparkles, TrendingUp, FileText, PenSquare, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import type { Trip, FeedPost } from "@/store/types";
import { useAppDispatch } from "@/store";
import { deletePost } from "@/store/postsSlice";

export const Route = createFileRoute("/")({
  component: Feed,
  head: () => ({
    meta: [
      { title: "For You — IMRC Field Stories" },
      { name: "description", content: "Latest market visit stories from the field, in a social feed." },
    ],
  }),
});

function initialsOf(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function flagOf(country: string) {
  const map: Record<string, string> = {
    Thailand: "🇹🇭", Philippines: "🇵🇭", Japan: "🇯🇵", Indonesia: "🇮🇩",
    Vietnam: "🇻🇳", Malaysia: "🇲🇾", Singapore: "🇸🇬", "South Korea": "🇰🇷",
    China: "🇨🇳", India: "🇮🇳", Australia: "🇦🇺",
  };
  return map[country] ?? "🌏";
}

function articleFor(t: Trip) {
  const compNames = t.competitors.map((c) => c.brand).join(", ") || "no major competitors logged";
  const audit = t.retailAudits[0];
  const sentiment = t.sentiment[0]?.note;
  const partner = t.partnerLogs[0];
  const cities = (t.cities ?? []).join(", ");
  return [
    `Just wrapped a market sweep across ${cities}, ${t.country}. The shelves told a clear story — ${compNames} is what we're up against, and the pricing band sits around ${audit?.shelfPrice ?? "the local sweet spot"} per pack.`,
    sentiment ? `Consumers we talked to said: "${sentiment}" — that's gold for our R&D team.` : null,
    partner ? `Met with ${partner.partner}. ${partner.notes}${partner.painPoint ? ` Their biggest pain right now: ${partner.painPoint}.` : ""}` : null,
    t.report.adjustments ? `Action item: ${t.report.adjustments}.` : null,
    t.report.forecastVolume ? `Forecast: ${t.report.forecastVolume.toLocaleString()} units in the next cycle.` : null,
  ].filter(Boolean).join("\n\n");
}

function FeedCard({ trip }: { trip: Trip }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const likes = 80 + (trip.id.charCodeAt(trip.id.length - 1) % 60) + (liked ? 1 : 0);
  const comments = 5 + (trip.retailAudits.length + trip.partnerLogs.length) * 3;
  const photos = trip.retailAudits.flatMap((a) => (a.photos ?? []).map((p) => p.url));
  const text = articleFor(trip);
  const citiesLabel = (trip.cities ?? []).join(", ");
  const tags = [
    `#${trip.country.replace(/\s+/g, "")}`,
    ...(trip.cities ?? []).map((c) => `#${c.replace(/\s+/g, "")}`),
    "#NoodleMarket",
    trip.status === "completed" ? "#FieldReport" : "#OnTheGround",
  ];

  return (
    <Card className="overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 ring-2 ring-primary/30">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
              {initialsOf(trip.assignee)}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="text-sm font-semibold">{trip.assignee}</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" /> {citiesLabel}, {trip.country} · {trip.startDate}
            </div>
          </div>
        </div>
        <span className="text-2xl leading-none" aria-hidden>{flagOf(trip.country)}</span>
      </div>

      {/* Photos */}
      {photos.length > 0 && (
        <div className={photos.length === 1 ? "" : "grid grid-cols-2 gap-0.5"}>
          {photos.slice(0, 4).map((src, i) => (
            <img
              key={i}
              src={src}
              alt={`${citiesLabel} field photo ${i + 1}`}
              loading="lazy"
              className={
                photos.length === 1
                  ? "h-72 w-full object-cover sm:h-96"
                  : "aspect-square w-full object-cover"
              }
            />
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-1 px-2 py-2">
        <button
          onClick={() => setLiked((v) => !v)}
          className="rounded-full p-2 transition hover:bg-muted"
          aria-label="Like"
        >
          <Heart className={`h-5 w-5 ${liked ? "fill-destructive text-destructive" : ""}`} />
        </button>
        <button className="rounded-full p-2 transition hover:bg-muted" aria-label="Comment">
          <MessageCircle className="h-5 w-5" />
        </button>
        <button className="rounded-full p-2 transition hover:bg-muted" aria-label="Share">
          <Share2 className="h-5 w-5" />
        </button>
        <div className="flex-1" />
        <button
          onClick={() => setSaved((v) => !v)}
          className="rounded-full p-2 transition hover:bg-muted"
          aria-label="Save"
        >
          <Bookmark className={`h-5 w-5 ${saved ? "fill-primary text-primary" : ""}`} />
        </button>
      </div>

      {/* Body */}
      <CardContent className="space-y-2 pt-0">
        <div className="text-sm font-semibold">{likes.toLocaleString()} likes</div>
        <article className="space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-semibold">{trip.title}</h2>
          {text.split("\n\n").map((p, i) => (
            <p key={i} className="text-foreground/90">
              <span className="font-medium text-foreground">{i === 0 ? `${trip.assignee} ` : ""}</span>
              {p}
            </p>
          ))}
        </article>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {tags.map((t) => (
            <Badge key={t} variant="secondary" className="rounded-full font-normal">
              {t}
            </Badge>
          ))}
        </div>
        <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground">
          <span>View all {comments} comments</span>
          <Link
            to="/trips/$tripId"
            params={{ tripId: trip.id }}
            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
          >
            <FileText className="h-3.5 w-3.5" /> Open full report
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function Feed() {
  const trips = useAppSelector((s) => s.trips.trips);
  const posts = useAppSelector((s) => s.posts.posts);
  const [tab, setTab] = useState<"foryou" | "following">("foryou");

  const items = useMemo(() => {
    const tripItems = trips
      .filter((t) => tab === "foryou" || t.status !== "planned")
      .map((t) => ({ kind: "trip" as const, id: `trip-${t.id}`, date: t.startDate, trip: t }));
    const postItems = posts.map((p) => ({
      kind: "post" as const, id: `post-${p.id}`, date: p.createdAt.slice(0, 10), post: p,
    }));
    return [...tripItems, ...postItems].sort((a, b) => (b.date > a.date ? 1 : -1));
  }, [trips, posts, tab]);

  return (
    <AppShell>
      <div className="mx-auto max-w-xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
              <Sparkles className="h-5 w-5 text-primary" /> For You
            </h1>
            <p className="text-sm text-muted-foreground">Field stories from the IMRC team.</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/reports"
              className="hidden items-center gap-1 text-sm text-primary hover:underline sm:inline-flex"
            >
              <TrendingUp className="h-4 w-4" /> Articles
            </Link>
            <Link
              to="/feed/new"
              className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground shadow hover:opacity-90"
            >
              <PenSquare className="h-4 w-4" /> New Post
            </Link>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-2 rounded-full bg-muted p-1 text-sm font-medium">
          {(["foryou", "following"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-1.5 transition ${
                tab === t ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              {t === "foryou" ? "For You" : "Following"}
            </button>
          ))}
        </div>

        <div className="space-y-5">
          {items.map((it) =>
            it.kind === "trip" ? (
              <FeedCard key={it.id} trip={it.trip} />
            ) : (
              <PostCard key={it.id} post={it.post} />
            ),
          )}
        </div>
      </div>
    </AppShell>
  );
}

function PostCard({ post }: { post: FeedPost }) {
  const dispatch = useAppDispatch();
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const likes = 12 + (post.id.charCodeAt(post.id.length - 1) % 40) + (liked ? 1 : 0);
  const when = new Date(post.createdAt).toLocaleString();

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 ring-2 ring-primary/30">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
              {initialsOf(post.author)}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="text-sm font-semibold">{post.author}</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              {post.location && (<><MapPin className="h-3 w-3" /> {post.location} · </>)}{when}
            </div>
          </div>
        </div>
        <button
          onClick={() => dispatch(deletePost(post.id))}
          aria-label="Delete post"
          className="rounded-full p-2 text-muted-foreground transition hover:bg-muted hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {post.photos.length > 0 && (
        <div className={post.photos.length === 1 ? "" : "grid grid-cols-2 gap-0.5"}>
          {post.photos.slice(0, 4).map((p, i) => (
            <figure key={p.id} className={post.photos.length === 1 ? "" : ""}>
              <img
                src={p.url}
                alt={p.caption || `Post photo ${i + 1}`}
                loading="lazy"
                className={post.photos.length === 1 ? "h-72 w-full object-cover sm:h-96" : "aspect-square w-full object-cover"}
              />
              {p.caption && <figcaption className="px-3 py-1 text-[11px] text-muted-foreground">{p.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}

      <div className="flex items-center gap-1 px-2 py-2">
        <button onClick={() => setLiked((v) => !v)} className="rounded-full p-2 transition hover:bg-muted" aria-label="Like">
          <Heart className={`h-5 w-5 ${liked ? "fill-destructive text-destructive" : ""}`} />
        </button>
        <button className="rounded-full p-2 transition hover:bg-muted" aria-label="Comment"><MessageCircle className="h-5 w-5" /></button>
        <button className="rounded-full p-2 transition hover:bg-muted" aria-label="Share"><Share2 className="h-5 w-5" /></button>
        <div className="flex-1" />
        <button onClick={() => setSaved((v) => !v)} className="rounded-full p-2 transition hover:bg-muted" aria-label="Save">
          <Bookmark className={`h-5 w-5 ${saved ? "fill-primary text-primary" : ""}`} />
        </button>
      </div>

      <CardContent className="space-y-2 pt-0">
        <div className="text-sm font-semibold">{likes.toLocaleString()} likes</div>
        {post.text && (
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
            <span className="font-medium text-foreground">{post.author} </span>{post.text}
          </p>
        )}
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {post.tags.map((t) => (
              <Badge key={t} variant="secondary" className="rounded-full font-normal">#{t.replace(/^#/, "")}</Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
