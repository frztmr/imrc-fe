import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SearchableSelect } from "@/components/SearchableSelect";
import { useAppDispatch } from "@/store";
import { addTrip } from "@/store/tripsSlice";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { X, Plus } from "lucide-react";
import countriesCities from "@/data/countriesCities.json";
import { useCurrentUser } from "@/lib/currentUser";

export const Route = createFileRoute("/trips/new")({
  component: NewTrip,
  head: () => ({ meta: [{ title: "New Trip — IMRC" }] }),
});

function NewTrip() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useCurrentUser();
  const [form, setForm] = useState({
    title: "",
    country: "", // ini nanti jadi country ID, di sqlite lokal ada data country, city, walaupun statis, tapi better disimpan di database
    cities: [] as string[], // lebih dari satu, bisa visit multiple city
    assignee: user.name,  // ambil dari redux
    startDate: "", // date time, string
    endDate: "", // date time, string
  });
  const [pendingCity, setPendingCity] = useState("");

  const data = countriesCities as Record<string, string[]>;
  const countries = useMemo(() => Object.keys(data).sort(), [data]);
  const availableCities = useMemo(
    () =>
      form.country
        ? (data[form.country] ?? []).filter((c) => !form.cities.includes(c))
        : [],
    [form.country, form.cities, data],
  );

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const addCity = (c: string) => {
    if (!c || form.cities.includes(c)) return;
    setForm((f) => ({ ...f, cities: [...f.cities, c] }));
    setPendingCity("");
  };
  const removeCity = (c: string) =>
    setForm((f) => ({ ...f, cities: f.cities.filter((x) => x !== c) }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.country || form.cities.length === 0) {
      toast.error("Title, country and at least one city are required");
      return;
    }
    const action = dispatch(addTrip(form));
    toast.success("Trip created");
    navigate({ to: "/trips/$tripId", params: { tripId: action.payload.id } });
  };

  return (
    <AppShell>
      <div className="mb-4">
        <h1 className="text-2xl font-semibold">New Trip</h1>
        <p className="text-sm text-muted-foreground">Create a market research trip.</p>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Trip details</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
            <Field label="Title" id="title">
              <Input id="title" value={form.title} onChange={set("title")} placeholder="e.g. Seoul Distributor Sweep" />
            </Field>
            <Field label="Assignee" id="assignee">
              <Input id="assignee" value={form.assignee} disabled readOnly />
              <p className="text-xs text-muted-foreground">Auto-filled from your account.</p>
            </Field>
            <Field label="Country" id="country">
              <SearchableSelect
                id="country"
                value={form.country}
                onChange={(v) => setForm((f) => ({ ...f, country: v, cities: [] }))}
                options={countries}
                placeholder="Select country"
                searchPlaceholder="Search country..."
              />
            </Field>
            <div className="grid gap-1.5">
              <Label>Cities</Label>
              <div className="flex gap-2">
                <div className="flex-1">
                  <SearchableSelect
                    value={pendingCity}
                    onChange={(v) => addCity(v)}
                    options={availableCities}
                    placeholder={
                      !form.country
                        ? "Select country first"
                        : availableCities.length === 0
                          ? "No more cities"
                          : "Add a city"
                    }
                    searchPlaceholder="Search city..."
                    disabled={!form.country || availableCities.length === 0}
                  />
                </div>
              </div>
              {form.cities.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {form.cities.map((c) => (
                    <Badge key={c} variant="secondary" className="gap-1">
                      {c}
                      <button
                        type="button"
                        onClick={() => removeCity(c)}
                        className="ml-1 rounded-full hover:bg-muted-foreground/20"
                        aria-label={`Remove ${c}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                <Plus className="mr-0.5 inline h-3 w-3" />
                Add as many cities as you'll visit on this trip.
              </p>
            </div>
            <Field label="Start date" id="start"><Input id="start" type="date" value={form.startDate} onChange={set("startDate")} /></Field>
            <Field label="End date" id="end"><Input id="end" type="date" value={form.endDate} onChange={set("endDate")} /></Field>
            <div className="md:col-span-2 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => navigate({ to: "/trips" })}>Cancel</Button>
              <Button type="submit">Create Trip</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}
