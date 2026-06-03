import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  addAppointment, deleteAppointment, updateAppointment,
  addAudit, deleteAudit, updateAudit,
  addCompetitor, deleteCompetitor, updateCompetitor,
  addPartnerLog, deletePartnerLog, updatePartnerLog,
  addPostVisitPhotos, deletePostVisitPhoto, updatePostVisitPhoto,
  addSentiment, deleteSentiment, updateSentiment,
  addToolkitItem, setStatus, setTripDraft,
  updateMarketIntel, updateReport, updateToolkit,
} from "@/store/tripsSlice";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { toast } from "sonner";
import { PhotoUploader, PhotoGallery } from "@/components/PhotoUploader";
import type {
  Appointment, AuditDetail, Competitor, MarketIntel, PartnerLog,
  Photo, RetailAudit, SentimentLog, Toolkit, ToolkitItem, TripReport,
} from "@/store/types";
import {
  ArrowLeft, MapPin, Calendar, FileText, Camera, Users, MessageSquare,
  TrendingUp, Mail, ShoppingBag, AlertTriangle, BookOpen, Plus, X,
  ChevronDown, ChevronUp, Image, Pencil, Trash2, FileEdit,
} from "lucide-react";

export const Route = createFileRoute("/trips/$tripId")({
  component: TripDetail,
  head: () => ({ meta: [{ title: "Trip — IMRC" }] }),
});

const tones: Record<string, string> = {
  planned: "bg-info/10 text-info border-info/20",
  in_progress: "bg-warning/15 text-warning-foreground border-warning/30",
  completed: "bg-success/10 text-success border-success/20",
};

function TripDetail() {
  const { tripId } = Route.useParams();
  const trip = useAppSelector((s) => s.trips.trips.find((t) => t.id === tripId));
  const dispatch = useAppDispatch();
  if (!trip) throw notFound();
  const citiesLabel = (trip.cities ?? []).join(", ");

  return (
    <AppShell>
      <Link to="/trips" className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> All trips
      </Link>

      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">{trip.title}</h1>
            {trip.isDraft && <Badge variant="outline" className="border-warning/40 bg-warning/10 text-warning-foreground"><FileEdit className="mr-1 h-3 w-3" />Draft</Badge>}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{citiesLabel}, {trip.country}</span>
            <span>·</span>
            <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{trip.startDate} → {trip.endDate}</span>
            <span>·</span>
            <span>{trip.assignee}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className={tones[trip.status]}>{trip.status.replace("_", " ")}</Badge>
          <Select value={trip.status} onValueChange={(v) => dispatch(setStatus({ tripId: trip.id, status: v as never }))}>
            <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="planned">Planned</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant={trip.isDraft ? "default" : "outline"}
            size="sm"
            onClick={() => dispatch(setTripDraft({ tripId: trip.id, isDraft: !trip.isDraft }))}
          >
            {trip.isDraft ? "Mark as final" : "Save as draft"}
          </Button>
          <Link
            to="/trips/$tripId/article"
            params={{ tripId: trip.id }}
            className="inline-flex items-center gap-1 rounded-md border-2 border-border bg-card px-3 py-2 text-sm font-medium hover:border-primary/50 hover:text-primary"
          >
            <BookOpen className="h-4 w-4" /> Article
          </Link>
        </div>
      </div>

      <Tabs defaultValue="pre" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pre">Pre-Visit</TabsTrigger>
          <TabsTrigger value="exec">Execution</TabsTrigger>
          <TabsTrigger value="post">Post-Visit</TabsTrigger>
        </TabsList>

        <TabsContent value="pre" className="mt-4 space-y-4">
          <MarketIntelCard tripId={trip.id} intel={trip.marketIntel} />
          <AppointmentsCard tripId={trip.id} appointments={trip.appointments} />
          <ToolkitCard tripId={trip.id} toolkit={trip.toolkit} />
        </TabsContent>

        <TabsContent value="exec" className="mt-4 space-y-4">
          <CompetitorCard tripId={trip.id} competitors={trip.competitors} />
          <AuditCard tripId={trip.id} audits={trip.retailAudits} />
          <PartnerCard tripId={trip.id} logs={trip.partnerLogs} />
          <SentimentCard tripId={trip.id} logs={trip.sentiment} />
        </TabsContent>

        <TabsContent value="post" className="mt-4 space-y-4">
          <PostVisitPhotosCard tripId={trip.id} photos={trip.postVisitPhotos} />
          <FollowUpCard tripId={trip.id} report={trip.report} />
          <ArticleCTA tripId={trip.id} />
          <ReportCard trip={trip} />
          <ForecastCard tripId={trip.id} report={trip.report} />
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}

/* -------------------------------- helpers -------------------------------- */

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function DraftBadge({ isDraft }: { isDraft?: boolean }) {
  if (!isDraft) return null;
  return (
    <Badge variant="outline" className="border-warning/40 bg-warning/10 text-[10px] text-warning-foreground">
      <FileEdit className="mr-1 h-3 w-3" />Draft
    </Badge>
  );
}

function RowActions({ onEdit, onDelete, onToggleDraft, isDraft }: {
  onEdit: () => void; onDelete: () => void; onToggleDraft: () => void; isDraft?: boolean;
}) {
  return (
    <div className="flex items-center gap-1">
      <Button size="sm" variant="outline" onClick={onToggleDraft}>
        {isDraft ? "Mark final" : "Mark draft"}
      </Button>
      <Button size="icon" variant="outline" onClick={onEdit} aria-label="Edit"><Pencil className="h-3.5 w-3.5" /></Button>
      <Button size="icon" variant="outline" onClick={onDelete} aria-label="Delete">
        <Trash2 className="h-3.5 w-3.5 text-destructive" />
      </Button>
    </div>
  );
}

/* ---------------------------- Market Intelligence ---------------------------- */

function MarketIntelCard({ tripId, intel }: { tripId: string; intel: MarketIntel }) {
  const dispatch = useAppDispatch();
  const [form, setForm] = useState<MarketIntel>({ ...intel });
  return (
    <Card>
      <CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><ShoppingBag className="h-4 w-4 text-primary" /> Market Intelligence</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 md:grid-cols-3">
          <Labeled label="Import duty"><Input value={form.importDuty} onChange={(e) => setForm({ ...form, importDuty: e.target.value })} /></Labeled>
          <Labeled label="VAT"><Input value={form.vat} onChange={(e) => setForm({ ...form, vat: e.target.value })} /></Labeled>
          <Labeled label="Certifications"><Input value={form.certifications} onChange={(e) => setForm({ ...form, certifications: e.target.value })} /></Labeled>
        </div>
        <div className="flex justify-end">
          <Button onClick={() => { dispatch(updateMarketIntel({ tripId, intel: form })); toast.success("Market intel saved"); }}>Save</Button>
        </div>
      </CardContent>
    </Card>
  );
}

/* --------------------------- Competitor Benchmarking --------------------------- */

function emptyCompetitor(): Omit<Competitor, "id"> {
  return { brand: "", flavour: "", noodleType: "", price: "", presence: "", caption: "" };
}

function CompetitorCard({ tripId, competitors }: { tripId: string; competitors: Competitor[] }) {
  const dispatch = useAppDispatch();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<Omit<Competitor, "id">>(emptyCompetitor());
  const [photoDraft, setPhotoDraft] = useState<Photo[]>([]);
  const [editId, setEditId] = useState<string | null>(null);
  const [edit, setEdit] = useState<Competitor | null>(null);

  const reset = () => { setForm(emptyCompetitor()); setPhotoDraft([]); setShowAdd(false); };
  const add = () => {
    if (!form.brand.trim()) { toast.error("Brand required"); return; }
    dispatch(addCompetitor({ tripId, competitor: { ...form, photo: photoDraft[0] } }));
    reset(); toast.success("Competitor logged");
  };
  const startEdit = (c: Competitor) => { setEditId(c.id); setEdit({ ...c }); };
  const saveEdit = () => {
    if (!edit) return;
    dispatch(updateCompetitor({ tripId, competitor: edit })); setEditId(null); setEdit(null);
    toast.success("Competitor updated");
  };

  return (
    <Card>
      <CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><TrendingUp className="h-4 w-4 text-primary" /> Competitor Benchmarking</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          {competitors.map((c) => {
            const isEditing = editId === c.id && edit;
            return (
              <div key={c.id} className="rounded-md border-2 border-border bg-muted/30 p-3 text-sm">
                {!isEditing ? (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-sm">{c.brand}</Badge>
                          <DraftBadge isDraft={c.isDraft} />
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">
                          {c.flavour && <>Flavour: {c.flavour} · </>}
                          {c.noodleType && <>Type: {c.noodleType} · </>}
                          {c.price && <>{c.price} · </>}
                          {c.presence}
                        </div>
                        {c.caption && <p className="mt-1 text-foreground/90">{c.caption}</p>}
                      </div>
                      <RowActions
                        onEdit={() => startEdit(c)}
                        onDelete={() => dispatch(deleteCompetitor({ tripId, id: c.id }))}
                        onToggleDraft={() => dispatch(updateCompetitor({ tripId, competitor: { ...c, isDraft: !c.isDraft } }))}
                        isDraft={c.isDraft}
                      />
                    </div>
                    {c.photo && (
                      <figure className="mt-2 max-w-xs overflow-hidden rounded-md border-2 border-border">
                        <img src={c.photo.url} alt={c.photo.caption || c.brand} className="h-32 w-full object-cover" />
                        {c.photo.caption && <figcaption className="bg-card px-2 py-1 text-[11px] text-muted-foreground">{c.photo.caption}</figcaption>}
                      </figure>
                    )}
                  </>
                ) : (
                  <CompetitorForm value={edit!} onChange={setEdit as (c: Competitor) => void}
                    onSave={saveEdit} onCancel={() => { setEditId(null); setEdit(null); }} />
                )}
              </div>
            );
          })}
          {competitors.length === 0 && <p className="text-sm text-muted-foreground">No competitors logged yet.</p>}
        </div>

        {!showAdd ? (
          <Button variant="outline" size="sm" onClick={() => setShowAdd(true)}><Plus className="mr-1 h-4 w-4" />Add competitor</Button>
        ) : (
          <div className="space-y-3 rounded-md border-2 border-border bg-card p-3">
            <div className="text-sm font-medium">New competitor</div>
            <div className="grid gap-2 md:grid-cols-2">
              <Input placeholder="Brand *" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
              <Input placeholder="Flavour (e.g. Tom Yum)" value={form.flavour} onChange={(e) => setForm({ ...form, flavour: e.target.value })} />
              <Input placeholder="Noodle type (Wavy thin, Cup, Stir-fry…)" value={form.noodleType} onChange={(e) => setForm({ ...form, noodleType: e.target.value })} />
              <Input placeholder="Price (e.g. ฿6 / pack)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              <Input placeholder="Presence (Dominant, Niche…)" value={form.presence} onChange={(e) => setForm({ ...form, presence: e.target.value })} className="md:col-span-2" />
              <Textarea placeholder="Additional caption / context" value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} className="md:col-span-2" />
            </div>
            <PhotoUploader photos={photoDraft} onChange={setPhotoDraft} label="Product photo" single />
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={reset}>Cancel</Button>
              <Button size="sm" onClick={add}>Add competitor</Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CompetitorForm({ value, onChange, onSave, onCancel }: {
  value: Competitor; onChange: (c: Competitor) => void; onSave: () => void; onCancel: () => void;
}) {
  return (
    <div className="space-y-3">
      <div className="grid gap-2 md:grid-cols-2">
        <Input placeholder="Brand" value={value.brand} onChange={(e) => onChange({ ...value, brand: e.target.value })} />
        <Input placeholder="Flavour" value={value.flavour} onChange={(e) => onChange({ ...value, flavour: e.target.value })} />
        <Input placeholder="Noodle type" value={value.noodleType} onChange={(e) => onChange({ ...value, noodleType: e.target.value })} />
        <Input placeholder="Price" value={value.price} onChange={(e) => onChange({ ...value, price: e.target.value })} />
        <Input placeholder="Presence" value={value.presence} onChange={(e) => onChange({ ...value, presence: e.target.value })} className="md:col-span-2" />
        <Textarea placeholder="Caption" value={value.caption} onChange={(e) => onChange({ ...value, caption: e.target.value })} className="md:col-span-2" />
      </div>
      <PhotoUploader
        photos={value.photo ? [value.photo] : []}
        onChange={(ps) => onChange({ ...value, photo: ps[0] })}
        label="Product photo" single
      />
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button size="sm" onClick={onSave}>Save</Button>
      </div>
    </div>
  );
}

/* ------------------------------ Appointments ------------------------------ */

function emptyAppointment(): Omit<Appointment, "id"> {
  return { partner: "", date: "", status: "confirmed", location: "", contact: "", agenda: "", outcome: "", notes: "" };
}

function AppointmentsCard({ tripId, appointments }: { tripId: string; appointments: Appointment[] }) {
  const dispatch = useAppDispatch();
  const [form, setForm] = useState<Omit<Appointment, "id">>(emptyAppointment());
  const [showAdd, setShowAdd] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Appointment | null>(null);

  const add = () => {
    if (!form.partner || !form.date) { toast.error("Partner and date required"); return; }
    dispatch(addAppointment({ tripId, appointment: form }));
    setForm(emptyAppointment()); setShowAdd(false); toast.success("Meeting added");
  };
  const saveEdit = () => {
    if (!editForm) return;
    dispatch(updateAppointment({ tripId, appointment: editForm }));
    setEditForm(null); toast.success("Meeting updated");
  };

  return (
    <Card>
      <CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><Calendar className="h-4 w-4 text-primary" /> Meeting Scheduler</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          {appointments.map((a) => {
            const open = expanded === a.id;
            const isEditing = editForm?.id === a.id;
            return (
              <div key={a.id} className="rounded-md border-2 border-border bg-muted/30 p-3 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <button type="button" onClick={() => setExpanded(open ? null : a.id)} className="flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{a.partner}</span>
                      <DraftBadge isDraft={a.isDraft} />
                    </div>
                    <div className="text-xs text-muted-foreground">{a.date}{a.location ? " · " + a.location : ""}</div>
                  </button>
                  <div className="flex items-center gap-1">
                    <Badge variant="outline" className={a.status === "confirmed" ? "border-success/40 text-success" : ""}>{a.status}</Badge>
                    <Button size="icon" variant="outline" onClick={() => setExpanded(open ? null : a.id)} aria-label="Toggle">
                      {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    </Button>
                    <Button size="icon" variant="outline" onClick={() => dispatch(deleteAppointment({ tripId, id: a.id }))} aria-label="Delete">
                      <Trash2 className="h-3.5 w-3.5 text-destructive" />
                    </Button>
                  </div>
                </div>

                {open && !isEditing && (
                  <div className="mt-3 space-y-2 border-t-2 border-border pt-3 text-xs">
                    {a.contact && <DetailRow label="Contact" value={a.contact} />}
                    {a.agenda && <DetailRow label="Agenda" value={a.agenda} />}
                    {a.outcome && <DetailRow label="Outcome" value={a.outcome} />}
                    {a.notes && <DetailRow label="Notes" value={a.notes} />}
                    <div className="flex justify-end gap-2 pt-1">
                      <Button size="sm" variant="outline" onClick={() => dispatch(updateAppointment({ tripId, appointment: { ...a, isDraft: !a.isDraft } }))}>
                        {a.isDraft ? "Mark final" : "Mark draft"}
                      </Button>
                      <Button size="sm" onClick={() => setEditForm({ ...a })}>Edit details</Button>
                    </div>
                  </div>
                )}

                {open && isEditing && editForm && (
                  <div className="mt-3 grid gap-2 border-t-2 border-border pt-3">
                    <Input placeholder="Partner" value={editForm.partner} onChange={(e) => setEditForm({ ...editForm, partner: e.target.value })} />
                    <div className="grid gap-2 md:grid-cols-2">
                      <Input type="date" value={editForm.date} onChange={(e) => setEditForm({ ...editForm, date: e.target.value })} />
                      <Select value={editForm.status} onValueChange={(v) => setEditForm({ ...editForm, status: v as never })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="confirmed">Confirmed</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Input placeholder="Location" value={editForm.location} onChange={(e) => setEditForm({ ...editForm, location: e.target.value })} />
                    <Input placeholder="Contact" value={editForm.contact} onChange={(e) => setEditForm({ ...editForm, contact: e.target.value })} />
                    <Textarea placeholder="Agenda" value={editForm.agenda} onChange={(e) => setEditForm({ ...editForm, agenda: e.target.value })} />
                    <Textarea placeholder="Outcome" value={editForm.outcome} onChange={(e) => setEditForm({ ...editForm, outcome: e.target.value })} />
                    <Textarea placeholder="Notes" value={editForm.notes} onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })} />
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="outline" onClick={() => setEditForm(null)}>Cancel</Button>
                      <Button size="sm" onClick={saveEdit}>Save</Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {appointments.length === 0 && <p className="text-sm text-muted-foreground">No meetings yet.</p>}
        </div>

        {!showAdd ? (
          <Button variant="outline" size="sm" onClick={() => setShowAdd(true)}><Plus className="mr-1 h-4 w-4" />Add meeting</Button>
        ) : (
          <div className="grid gap-2 rounded-md border-2 border-border bg-card p-3">
            <div className="text-sm font-medium">New meeting</div>
            <Input placeholder="Partner" value={form.partner} onChange={(e) => setForm({ ...form, partner: e.target.value })} />
            <div className="grid gap-2 md:grid-cols-2">
              <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as never })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            <Input placeholder="Contact" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
            <Textarea placeholder="Agenda" value={form.agenda} onChange={(e) => setForm({ ...form, agenda: e.target.value })} />
            <Textarea placeholder="Outcome" value={form.outcome} onChange={(e) => setForm({ ...form, outcome: e.target.value })} />
            <Textarea placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => { setShowAdd(false); setForm(emptyAppointment()); }}>Cancel</Button>
              <Button size="sm" onClick={add}>Add meeting</Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[110px_1fr] gap-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="whitespace-pre-wrap text-foreground">{value}</span>
    </div>
  );
}

/* --------------------------------- Toolkit --------------------------------- */

function ToolkitCard({ tripId, toolkit }: { tripId: string; toolkit: Toolkit }) {
  const dispatch = useAppDispatch();
  const [newLabel, setNewLabel] = useState("");
  const updateItem = (id: string, patch: Partial<ToolkitItem>) => {
    dispatch(updateToolkit({ tripId, toolkit: { items: toolkit.items.map((it) => it.id === id ? { ...it, ...patch } : it) } }));
  };
  const remove = (id: string) => dispatch(updateToolkit({ tripId, toolkit: { items: toolkit.items.filter((it) => it.id !== id) } }));
  const addCustom = () => {
    if (!newLabel.trim()) return;
    dispatch(addToolkitItem({ tripId, item: { label: newLabel.trim(), checked: false, notes: "" } }));
    setNewLabel(""); toast.success("Item added");
  };
  return (
    <Card>
      <CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><FileText className="h-4 w-4 text-primary" /> Sales Toolkit Checklist</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <ul className="space-y-2">
          {toolkit.items.map((it) => (
            <li key={it.id} className="rounded-md border-2 border-border bg-card p-3">
              <div className="flex items-start gap-3">
                <Checkbox id={it.id} checked={it.checked} onCheckedChange={(v) => updateItem(it.id, { checked: !!v })} className="mt-0.5" />
                <div className="flex-1">
                  <Label htmlFor={it.id} className="cursor-pointer text-sm font-medium">{it.label}</Label>
                  <Textarea placeholder="Details — quantity, version, owner…" value={it.notes}
                    onChange={(e) => updateItem(it.id, { notes: e.target.value })} className="mt-2 min-h-[60px] text-sm" />
                </div>
                <button type="button" onClick={() => remove(it.id)} className="text-muted-foreground hover:text-destructive" aria-label="Remove">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
        <div className="flex gap-2 pt-1">
          <Input placeholder="Add custom toolkit item…" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} />
          <Button variant="outline" onClick={addCustom}><Plus className="mr-1 h-4 w-4" />Add</Button>
        </div>
      </CardContent>
    </Card>
  );
}

/* ----------------------------- Retail Audits ----------------------------- */

function emptyAudit(): Omit<RetailAudit, "id"> {
  return { storeName: "", lat: 0, lng: 0, shelfPrice: "", promoPrice: "", category: "",
    contactPerson: "", notes: "", details: [], photos: [] };
}

function AuditCard({ tripId, audits }: { tripId: string; audits: RetailAudit[] }) {
  const dispatch = useAppDispatch();
  const [form, setForm] = useState<Omit<RetailAudit, "id">>(emptyAudit());
  const [detail, setDetail] = useState({ label: "", value: "" });
  const [editId, setEditId] = useState<string | null>(null);
  const [edit, setEdit] = useState<RetailAudit | null>(null);

  const capture = () => {
    if (!navigator.geolocation) { toast.error("Geolocation unavailable"); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => { setForm((f) => ({ ...f, lat: +pos.coords.latitude.toFixed(4), lng: +pos.coords.longitude.toFixed(4) })); toast.success("Location captured"); },
      () => toast.error("Permission denied"),
    );
  };
  const addDetail = () => {
    if (!detail.label.trim()) return;
    setForm((f) => ({ ...f, details: [...f.details, { id: Math.random().toString(36).slice(2), label: detail.label, value: detail.value }] }));
    setDetail({ label: "", value: "" });
  };
  const removeDetail = (id: string) => setForm((f) => ({ ...f, details: f.details.filter((d) => d.id !== id) }));
  const add = () => {
    if (!form.storeName) { toast.error("Store name required"); return; }
    dispatch(addAudit({ tripId, audit: form })); setForm(emptyAudit()); toast.success("Audit logged");
  };
  const startEdit = (a: RetailAudit) => { setEditId(a.id); setEdit({ ...a }); };
  const saveEdit = () => { if (edit) { dispatch(updateAudit({ tripId, audit: edit })); setEditId(null); setEdit(null); toast.success("Audit updated"); } };

  return (
    <Card>
      <CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><Camera className="h-4 w-4 text-primary" /> Retail Audit · Store Check</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          {audits.map((a) => editId === a.id && edit ? (
            <div key={a.id} className="space-y-3 rounded-md border-2 border-border bg-card p-3">
              <AuditEditor value={edit} onChange={setEdit as (a: RetailAudit) => void} />
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => { setEditId(null); setEdit(null); }}>Cancel</Button>
                <Button size="sm" onClick={saveEdit}>Save</Button>
              </div>
            </div>
          ) : (
            <div key={a.id} className="rounded-md border-2 border-border bg-muted/30 p-3 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{a.storeName}</span>
                    <DraftBadge isDraft={a.isDraft} />
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {a.category && <span>{a.category} · </span>}
                    Shelf: {a.shelfPrice || "—"} · Promo: {a.promoPrice || "—"} · {a.photos.length} photo(s)
                  </div>
                  {a.contactPerson && <div className="text-xs text-muted-foreground">Contact: {a.contactPerson}</div>}
                </div>
                <RowActions
                  onEdit={() => startEdit(a)}
                  onDelete={() => dispatch(deleteAudit({ tripId, id: a.id }))}
                  onToggleDraft={() => dispatch(updateAudit({ tripId, audit: { ...a, isDraft: !a.isDraft } }))}
                  isDraft={a.isDraft}
                />
              </div>
              {a.notes && <div className="mt-1 text-sm">{a.notes}</div>}
              {a.details.length > 0 && (
                <ul className="mt-2 space-y-1 text-xs">
                  {a.details.map((d: AuditDetail) => (
                    <li key={d.id} className="grid grid-cols-[120px_1fr] gap-2">
                      <span className="text-muted-foreground">{d.label}</span><span>{d.value}</span>
                    </li>
                  ))}
                </ul>
              )}
              <PhotoGallery photos={a.photos} />
            </div>
          ))}
          {audits.length === 0 && <p className="text-sm text-muted-foreground">No store audits yet.</p>}
        </div>

        <div className="space-y-3 rounded-md border-2 border-border bg-card p-3">
          <div className="text-sm font-medium">New audit</div>
          <div className="grid gap-2 md:grid-cols-2">
            <Input placeholder="Store name *" value={form.storeName} onChange={(e) => setForm({ ...form, storeName: e.target.value })} />
            <Input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <div className="flex gap-2">
              <Input placeholder="Lat" value={form.lat || ""} onChange={(e) => setForm({ ...form, lat: +e.target.value })} />
              <Input placeholder="Lng" value={form.lng || ""} onChange={(e) => setForm({ ...form, lng: +e.target.value })} />
              <Button type="button" variant="outline" onClick={capture}><MapPin className="h-4 w-4" /></Button>
            </div>
            <Input placeholder="Contact person" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} />
            <Input placeholder="Shelf price" value={form.shelfPrice} onChange={(e) => setForm({ ...form, shelfPrice: e.target.value })} />
            <Input placeholder="Promo price" value={form.promoPrice} onChange={(e) => setForm({ ...form, promoPrice: e.target.value })} />
            <Textarea placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="md:col-span-2" />
          </div>

          <div className="rounded-md border-2 border-border bg-card/50 p-3">
            <Label className="mb-2 block text-sm font-medium">Additional details</Label>
            {form.details.length > 0 && (
              <ul className="mb-2 space-y-1">
                {form.details.map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-2 rounded bg-muted/50 px-2 py-1 text-xs">
                    <span><span className="font-medium">{d.label}:</span> {d.value}</span>
                    <button type="button" onClick={() => removeDetail(d.id)} className="text-muted-foreground hover:text-destructive"><X className="h-3 w-3" /></button>
                  </li>
                ))}
              </ul>
            )}
            <div className="grid gap-2 md:grid-cols-[1fr_2fr_auto]">
              <Input placeholder="Label (e.g. Facings)" value={detail.label} onChange={(e) => setDetail({ ...detail, label: e.target.value })} />
              <Input placeholder="Value" value={detail.value} onChange={(e) => setDetail({ ...detail, value: e.target.value })} />
              <Button type="button" variant="outline" onClick={addDetail}><Plus className="h-4 w-4" /></Button>
            </div>
          </div>

          <PhotoUploader photos={form.photos} onChange={(ps) => setForm({ ...form, photos: ps })} label="Store photos" />
          <div className="flex justify-end"><Button onClick={add}>Log audit</Button></div>
        </div>
      </CardContent>
    </Card>
  );
}

function AuditEditor({ value, onChange }: { value: RetailAudit; onChange: (a: RetailAudit) => void }) {
  const updateDetail = (id: string, patch: Partial<AuditDetail>) =>
    onChange({ ...value, details: value.details.map((d) => d.id === id ? { ...d, ...patch } : d) });
  const removeDetail = (id: string) => onChange({ ...value, details: value.details.filter((d) => d.id !== id) });
  const addDetail = () => onChange({ ...value, details: [...value.details, { id: Math.random().toString(36).slice(2), label: "", value: "" }] });
  return (
    <div className="space-y-3">
      <div className="grid gap-2 md:grid-cols-2">
        <Input placeholder="Store" value={value.storeName} onChange={(e) => onChange({ ...value, storeName: e.target.value })} />
        <Input placeholder="Category" value={value.category} onChange={(e) => onChange({ ...value, category: e.target.value })} />
        <Input placeholder="Contact" value={value.contactPerson} onChange={(e) => onChange({ ...value, contactPerson: e.target.value })} />
        <Input placeholder="Shelf price" value={value.shelfPrice} onChange={(e) => onChange({ ...value, shelfPrice: e.target.value })} />
        <Input placeholder="Promo price" value={value.promoPrice} onChange={(e) => onChange({ ...value, promoPrice: e.target.value })} />
        <Textarea placeholder="Notes" value={value.notes} onChange={(e) => onChange({ ...value, notes: e.target.value })} className="md:col-span-2" />
      </div>
      <div className="rounded-md border-2 border-border bg-card/50 p-3">
        <div className="mb-2 flex items-center justify-between">
          <Label className="text-sm font-medium">Details</Label>
          <Button size="sm" variant="outline" onClick={addDetail}><Plus className="mr-1 h-3 w-3" />Row</Button>
        </div>
        <div className="space-y-2">
          {value.details.map((d) => (
            <div key={d.id} className="grid gap-2 md:grid-cols-[1fr_2fr_auto]">
              <Input placeholder="Label" value={d.label} onChange={(e) => updateDetail(d.id, { label: e.target.value })} />
              <Input placeholder="Value" value={d.value} onChange={(e) => updateDetail(d.id, { value: e.target.value })} />
              <Button size="icon" variant="outline" onClick={() => removeDetail(d.id)}><X className="h-3.5 w-3.5" /></Button>
            </div>
          ))}
        </div>
      </div>
      <PhotoUploader photos={value.photos} onChange={(ps) => onChange({ ...value, photos: ps })} label="Store photos" />
    </div>
  );
}

/* --------------------------- Partner Engagement --------------------------- */

function emptyPartner(): Omit<PartnerLog, "id"> {
  return { partner: "", notes: "", painPoint: "", evidence: "", photos: [] };
}

function PartnerCard({ tripId, logs }: { tripId: string; logs: PartnerLog[] }) {
  const dispatch = useAppDispatch();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<Omit<PartnerLog, "id">>(emptyPartner());
  const [editId, setEditId] = useState<string | null>(null);
  const [edit, setEdit] = useState<PartnerLog | null>(null);

  const add = () => {
    if (!form.partner.trim()) { toast.error("Partner required"); return; }
    dispatch(addPartnerLog({ tripId, log: form }));
    setForm(emptyPartner()); setShowAdd(false); toast.success("Partner log added");
  };
  const saveEdit = () => { if (edit) { dispatch(updatePartnerLog({ tripId, log: edit })); setEditId(null); setEdit(null); toast.success("Updated"); } };

  return (
    <Card>
      <CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><Users className="h-4 w-4 text-primary" /> Partner Engagement Log</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          {logs.map((l) => editId === l.id && edit ? (
            <div key={l.id} className="space-y-3 rounded-md border-2 border-border bg-card p-3">
              <PartnerForm value={edit} onChange={setEdit as (p: PartnerLog) => void} />
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => { setEditId(null); setEdit(null); }}>Cancel</Button>
                <Button size="sm" onClick={saveEdit}>Save</Button>
              </div>
            </div>
          ) : (
            <div key={l.id} className="rounded-md border-2 border-border bg-muted/30 p-3 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{l.partner}</span>
                    <DraftBadge isDraft={l.isDraft} />
                  </div>
                  {l.notes && <div className="mt-0.5 text-foreground/90">{l.notes}</div>}
                  {l.painPoint && (
                    <div className="mt-1 flex items-center gap-1 text-xs text-destructive"><AlertTriangle className="h-3 w-3" />{l.painPoint}</div>
                  )}
                  {l.evidence && (
                    <div className="mt-1 rounded bg-info/10 px-2 py-1 text-xs text-info">
                      <span className="font-medium">Evidence:</span> {l.evidence}
                    </div>
                  )}
                </div>
                <RowActions
                  onEdit={() => { setEditId(l.id); setEdit({ ...l }); }}
                  onDelete={() => dispatch(deletePartnerLog({ tripId, id: l.id }))}
                  onToggleDraft={() => dispatch(updatePartnerLog({ tripId, log: { ...l, isDraft: !l.isDraft } }))}
                  isDraft={l.isDraft}
                />
              </div>
              <PhotoGallery photos={l.photos} />
            </div>
          ))}
          {logs.length === 0 && <p className="text-sm text-muted-foreground">No partner logs yet.</p>}
        </div>

        {!showAdd ? (
          <Button variant="outline" size="sm" onClick={() => setShowAdd(true)}><Plus className="mr-1 h-4 w-4" />Add partner log</Button>
        ) : (
          <div className="space-y-3 rounded-md border-2 border-border bg-card p-3">
            <div className="text-sm font-medium">New partner log</div>
            <PartnerForm value={form as PartnerLog} onChange={(p) => setForm(p)} />
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => { setShowAdd(false); setForm(emptyPartner()); }}>Cancel</Button>
              <Button size="sm" onClick={add}>Add</Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function PartnerForm({ value, onChange }: { value: PartnerLog | Omit<PartnerLog, "id">; onChange: (v: any) => void }) {
  return (
    <div className="grid gap-2">
      <Input placeholder="Partner / Distributor" value={value.partner} onChange={(e) => onChange({ ...value, partner: e.target.value })} />
      <Textarea placeholder="Meeting notes" value={value.notes} onChange={(e) => onChange({ ...value, notes: e.target.value })} />
      <Input placeholder="Pain point (logistics, customs…)" value={value.painPoint} onChange={(e) => onChange({ ...value, painPoint: e.target.value })} />
      <Textarea placeholder="Evidence — what proof did you see / collect?" value={value.evidence} onChange={(e) => onChange({ ...value, evidence: e.target.value })} />
      <PhotoUploader photos={value.photos} onChange={(ps) => onChange({ ...value, photos: ps })} label="Evidence photos" />
    </div>
  );
}

/* ---------------------------- Consumer Sentiment ---------------------------- */

function emptySentiment(): Omit<SentimentLog, "id"> {
  return { note: "", competitor: "", photos: [] };
}

function SentimentCard({ tripId, logs }: { tripId: string; logs: SentimentLog[] }) {
  const dispatch = useAppDispatch();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<Omit<SentimentLog, "id">>(emptySentiment());
  const [editId, setEditId] = useState<string | null>(null);
  const [edit, setEdit] = useState<SentimentLog | null>(null);

  const add = () => {
    if (!form.note.trim()) { toast.error("Note required"); return; }
    dispatch(addSentiment({ tripId, log: form }));
    setForm(emptySentiment()); setShowAdd(false); toast.success("Sentiment logged");
  };
  const saveEdit = () => { if (edit) { dispatch(updateSentiment({ tripId, log: edit })); setEditId(null); setEdit(null); toast.success("Updated"); } };

  return (
    <Card>
      <CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><MessageSquare className="h-4 w-4 text-primary" /> Consumer Sentiment</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          {logs.map((l) => editId === l.id && edit ? (
            <div key={l.id} className="space-y-3 rounded-md border-2 border-border bg-card p-3">
              <SentimentForm value={edit} onChange={setEdit as (s: SentimentLog) => void} />
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => { setEditId(null); setEdit(null); }}>Cancel</Button>
                <Button size="sm" onClick={saveEdit}>Save</Button>
              </div>
            </div>
          ) : (
            <div key={l.id} className="rounded-md border-2 border-border bg-muted/30 p-3 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-foreground">"{l.note}"</span>
                    <DraftBadge isDraft={l.isDraft} />
                  </div>
                  {l.competitor && <div className="mt-1 text-xs text-muted-foreground">vs. {l.competitor}</div>}
                </div>
                <RowActions
                  onEdit={() => { setEditId(l.id); setEdit({ ...l }); }}
                  onDelete={() => dispatch(deleteSentiment({ tripId, id: l.id }))}
                  onToggleDraft={() => dispatch(updateSentiment({ tripId, log: { ...l, isDraft: !l.isDraft } }))}
                  isDraft={l.isDraft}
                />
              </div>
              <PhotoGallery photos={l.photos} />
            </div>
          ))}
          {logs.length === 0 && <p className="text-sm text-muted-foreground">No sentiment logs yet.</p>}
        </div>

        {!showAdd ? (
          <Button variant="outline" size="sm" onClick={() => setShowAdd(true)}><Plus className="mr-1 h-4 w-4" />Add sentiment</Button>
        ) : (
          <div className="space-y-3 rounded-md border-2 border-border bg-card p-3">
            <div className="text-sm font-medium">New consumer sentiment</div>
            <SentimentForm value={form as SentimentLog} onChange={(s) => setForm(s)} />
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => { setShowAdd(false); setForm(emptySentiment()); }}>Cancel</Button>
              <Button size="sm" onClick={add}>Add</Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function SentimentForm({ value, onChange }: { value: SentimentLog | Omit<SentimentLog, "id">; onChange: (v: any) => void }) {
  return (
    <div className="grid gap-2">
      <Textarea placeholder='What did the consumer say? Why do they buy competitor X?'
        value={value.note} onChange={(e) => onChange({ ...value, note: e.target.value })} />
      <Input placeholder="Competitor referenced (optional)" value={value.competitor} onChange={(e) => onChange({ ...value, competitor: e.target.value })} />
      <PhotoUploader photos={value.photos} onChange={(ps) => onChange({ ...value, photos: ps })} label="Evidence photos" />
    </div>
  );
}

/* ----------------------------- Post-Visit Photos ----------------------------- */

function PostVisitPhotosCard({ tripId, photos }: { tripId: string; photos: Photo[] }) {
  const dispatch = useAppDispatch();
  const onChange = (next: Photo[]) => {
    // Diff: detect adds, removes, caption updates
    const prevById = new Map(photos.map((p) => [p.id, p]));
    const nextById = new Map(next.map((p) => [p.id, p]));
    const added = next.filter((p) => !prevById.has(p.id));
    if (added.length > 0) dispatch(addPostVisitPhotos({ tripId, photos: added }));
    for (const p of photos) {
      if (!nextById.has(p.id)) dispatch(deletePostVisitPhoto({ tripId, id: p.id }));
    }
    for (const p of next) {
      const prev = prevById.get(p.id);
      if (prev && prev.caption !== p.caption) dispatch(updatePostVisitPhoto({ tripId, photo: p }));
    }
  };
  return (
    <Card>
      <CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><Image className="h-4 w-4 text-primary" /> Post-Visit Photo Journal</CardTitle></CardHeader>
      <CardContent>
        <PhotoUploader photos={photos} onChange={onChange} label="Trip photos" max={50} />
      </CardContent>
    </Card>
  );
}

/* -------------------------------- Follow-up -------------------------------- */

function FollowUpCard({ tripId, report }: { tripId: string; report: TripReport }) {
  const dispatch = useAppDispatch();
  return (
    <Card>
      <CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><Mail className="h-4 w-4 text-primary" /> 48-Hour Follow-up</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {report.followUpSent ? "Thank-you emails sent." : "Send thank-you emails to all confirmed partners."}
        </p>
        <Button onClick={() => { dispatch(updateReport({ tripId, report: { ...report, followUpSent: true } })); toast.success("Follow-up emails queued"); }}
          disabled={report.followUpSent} variant={report.followUpSent ? "outline" : "default"}>
          {report.followUpSent ? "Sent" : "Send Follow-up"}
        </Button>
      </CardContent>
    </Card>
  );
}

function ArticleCTA({ tripId }: { tripId: string }) {
  return (
    <Card>
      <CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><BookOpen className="h-4 w-4 text-primary" /> Publish as Article</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">Turn this report into a long-form article — auto-composed from your logs.</p>
        <Link to="/trips/$tripId/article" params={{ tripId }}
          className="inline-flex items-center gap-1 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90">
          <BookOpen className="h-4 w-4" /> Open article
        </Link>
      </CardContent>
    </Card>
  );
}

function ReportCard({ trip }: { trip: any }) {
  const generate = () => {
    const blob = new Blob([JSON.stringify(trip, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "MVR-" + trip.id + ".json"; a.click();
    URL.revokeObjectURL(url);
    toast.success("Report generated");
  };
  return (
    <Card>
      <CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><FileText className="h-4 w-4 text-primary" /> Market Visit Report (MVR)</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-muted-foreground">
          {trip.retailAudits.length} audit(s), {trip.appointments.length} meeting(s), {trip.partnerLogs.length} partner log(s), {trip.sentiment.length} sentiment note(s).
        </div>
        <Button onClick={generate} variant="outline">Download JSON</Button>
      </CardContent>
    </Card>
  );
}

function ForecastCard({ tripId, report }: { tripId: string; report: TripReport }) {
  const dispatch = useAppDispatch();
  const [form, setForm] = useState({ forecastVolume: report.forecastVolume, adjustments: report.adjustments });
  return (
    <Card>
      <CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><TrendingUp className="h-4 w-4 text-primary" /> Strategy Pivot & Forecast</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <Labeled label="Expected volume (units)">
          <Input type="number" value={form.forecastVolume || ""} onChange={(e) => setForm({ ...form, forecastVolume: +e.target.value })} />
        </Labeled>
        <Labeled label="Required product adjustments">
          <Textarea value={form.adjustments} onChange={(e) => setForm({ ...form, adjustments: e.target.value })} placeholder="e.g. label, sweetness…" />
        </Labeled>
        <div className="flex justify-end">
          <Button onClick={() => { dispatch(updateReport({ tripId, report: { ...report, ...form } })); toast.success("Forecast updated"); }}>Save</Button>
        </div>
      </CardContent>
    </Card>
  );
}
