import { createSlice, PayloadAction, nanoid } from "@reduxjs/toolkit";
import { seedTrips } from "@/db/seed";
import type {
  Trip, Appointment, RetailAudit, PartnerLog, SentimentLog,
  Toolkit, TripReport, MarketIntel, ToolkitItem, Competitor, Photo,
} from "./types";

interface TripsState { trips: Trip[]; hydrated: boolean; }

const initialState: TripsState = { trips: seedTrips, hydrated: false };

const find = (s: TripsState, id: string) => s.trips.find((t) => t.id === id);

const slice = createSlice({
  name: "trips",
  initialState,
  reducers: {
    hydrate(state, action: PayloadAction<Trip[]>) {
      state.trips = action.payload;
      state.hydrated = true;
    },
    addTrip: {
      reducer(state, action: PayloadAction<Trip>) { state.trips.unshift(action.payload); },
      prepare(input: Pick<Trip, "title" | "country" | "cities" | "assignee" | "startDate" | "endDate">) {
        const trip: Trip = {
          id: nanoid(), ...input,
          status: "planned", isDraft: true,
          marketIntel: { importDuty: "", vat: "", certifications: "" },
          competitors: [],
          appointments: [],
          toolkit: { items: [
            { id: nanoid(), label: "Compliance-ready product samples", checked: false, notes: "" },
            { id: nanoid(), label: "Localized brochures (digital/physical)", checked: false, notes: "" },
            { id: nanoid(), label: "Price list matrix (FOB, CIF, DDP)", checked: false, notes: "" },
            { id: nanoid(), label: "Legal/contract templates for new leads", checked: false, notes: "" },
          ]},
          retailAudits: [], partnerLogs: [], sentiment: [],
          postVisitPhotos: [],
          report: { followUpSent: false, forecastVolume: 0, adjustments: "" },
        };
        return { payload: trip };
      },
    },
    updateMarketIntel(s, a: PayloadAction<{ tripId: string; intel: MarketIntel }>) {
      const t = find(s, a.payload.tripId); if (t) t.marketIntel = a.payload.intel;
    },
    setTripDraft(s, a: PayloadAction<{ tripId: string; isDraft: boolean }>) {
      const t = find(s, a.payload.tripId); if (t) t.isDraft = a.payload.isDraft;
    },
    setStatus(s, a: PayloadAction<{ tripId: string; status: Trip["status"] }>) {
      const t = find(s, a.payload.tripId); if (t) t.status = a.payload.status;
    },

    // Competitors
    addCompetitor(s, a: PayloadAction<{ tripId: string; competitor: Omit<Competitor, "id"> }>) {
      const t = find(s, a.payload.tripId); if (t) t.competitors.push({ id: nanoid(), isDraft: true, ...a.payload.competitor });
    },
    updateCompetitor(s, a: PayloadAction<{ tripId: string; competitor: Competitor }>) {
      const t = find(s, a.payload.tripId); if (!t) return;
      const i = t.competitors.findIndex((c) => c.id === a.payload.competitor.id);
      if (i >= 0) t.competitors[i] = a.payload.competitor;
    },
    deleteCompetitor(s, a: PayloadAction<{ tripId: string; id: string }>) {
      const t = find(s, a.payload.tripId); if (t) t.competitors = t.competitors.filter((c) => c.id !== a.payload.id);
    },

    // Appointments
    addAppointment(s, a: PayloadAction<{ tripId: string; appointment: Omit<Appointment, "id"> }>) {
      const t = find(s, a.payload.tripId); if (t) t.appointments.push({ id: nanoid(), isDraft: true, ...a.payload.appointment });
    },
    updateAppointment(s, a: PayloadAction<{ tripId: string; appointment: Appointment }>) {
      const t = find(s, a.payload.tripId); if (!t) return;
      const i = t.appointments.findIndex((x) => x.id === a.payload.appointment.id);
      if (i >= 0) t.appointments[i] = a.payload.appointment;
    },
    deleteAppointment(s, a: PayloadAction<{ tripId: string; id: string }>) {
      const t = find(s, a.payload.tripId); if (t) t.appointments = t.appointments.filter((x) => x.id !== a.payload.id);
    },

    // Toolkit
    updateToolkit(s, a: PayloadAction<{ tripId: string; toolkit: Toolkit }>) {
      const t = find(s, a.payload.tripId); if (t) t.toolkit = a.payload.toolkit;
    },
    addToolkitItem(s, a: PayloadAction<{ tripId: string; item: Omit<ToolkitItem, "id"> }>) {
      const t = find(s, a.payload.tripId); if (t) t.toolkit.items.push({ id: nanoid(), ...a.payload.item });
    },

    // Audits
    addAudit(s, a: PayloadAction<{ tripId: string; audit: Omit<RetailAudit, "id"> }>) {
      const t = find(s, a.payload.tripId); if (t) t.retailAudits.push({ id: nanoid(), isDraft: true, ...a.payload.audit });
    },
    updateAudit(s, a: PayloadAction<{ tripId: string; audit: RetailAudit }>) {
      const t = find(s, a.payload.tripId); if (!t) return;
      const i = t.retailAudits.findIndex((x) => x.id === a.payload.audit.id);
      if (i >= 0) t.retailAudits[i] = a.payload.audit;
    },
    deleteAudit(s, a: PayloadAction<{ tripId: string; id: string }>) {
      const t = find(s, a.payload.tripId); if (t) t.retailAudits = t.retailAudits.filter((x) => x.id !== a.payload.id);
    },

    // Partner logs
    addPartnerLog(s, a: PayloadAction<{ tripId: string; log: Omit<PartnerLog, "id"> }>) {
      const t = find(s, a.payload.tripId); if (t) t.partnerLogs.push({ id: nanoid(), isDraft: true, ...a.payload.log });
    },
    updatePartnerLog(s, a: PayloadAction<{ tripId: string; log: PartnerLog }>) {
      const t = find(s, a.payload.tripId); if (!t) return;
      const i = t.partnerLogs.findIndex((x) => x.id === a.payload.log.id);
      if (i >= 0) t.partnerLogs[i] = a.payload.log;
    },
    deletePartnerLog(s, a: PayloadAction<{ tripId: string; id: string }>) {
      const t = find(s, a.payload.tripId); if (t) t.partnerLogs = t.partnerLogs.filter((x) => x.id !== a.payload.id);
    },

    // Sentiment
    addSentiment(s, a: PayloadAction<{ tripId: string; log: Omit<SentimentLog, "id"> }>) {
      const t = find(s, a.payload.tripId); if (t) t.sentiment.push({ id: nanoid(), isDraft: true, ...a.payload.log });
    },
    updateSentiment(s, a: PayloadAction<{ tripId: string; log: SentimentLog }>) {
      const t = find(s, a.payload.tripId); if (!t) return;
      const i = t.sentiment.findIndex((x) => x.id === a.payload.log.id);
      if (i >= 0) t.sentiment[i] = a.payload.log;
    },
    deleteSentiment(s, a: PayloadAction<{ tripId: string; id: string }>) {
      const t = find(s, a.payload.tripId); if (t) t.sentiment = t.sentiment.filter((x) => x.id !== a.payload.id);
    },

    // Post-visit photos
    addPostVisitPhotos(s, a: PayloadAction<{ tripId: string; photos: Photo[] }>) {
      const t = find(s, a.payload.tripId); if (t) t.postVisitPhotos.push(...a.payload.photos);
    },
    updatePostVisitPhoto(s, a: PayloadAction<{ tripId: string; photo: Photo }>) {
      const t = find(s, a.payload.tripId); if (!t) return;
      const i = t.postVisitPhotos.findIndex((p) => p.id === a.payload.photo.id);
      if (i >= 0) t.postVisitPhotos[i] = a.payload.photo;
    },
    deletePostVisitPhoto(s, a: PayloadAction<{ tripId: string; id: string }>) {
      const t = find(s, a.payload.tripId); if (t) t.postVisitPhotos = t.postVisitPhotos.filter((p) => p.id !== a.payload.id);
    },

    // Report
    updateReport(s, a: PayloadAction<{ tripId: string; report: TripReport }>) {
      const t = find(s, a.payload.tripId); if (t) t.report = a.payload.report;
    },
  },
});

export const {
  hydrate, addTrip, updateMarketIntel, setTripDraft, setStatus,
  addCompetitor, updateCompetitor, deleteCompetitor,
  addAppointment, updateAppointment, deleteAppointment,
  updateToolkit, addToolkitItem,
  addAudit, updateAudit, deleteAudit,
  addPartnerLog, updatePartnerLog, deletePartnerLog,
  addSentiment, updateSentiment, deleteSentiment,
  addPostVisitPhotos, updatePostVisitPhoto, deletePostVisitPhoto,
  updateReport,
} = slice.actions;

export default slice.reducer;
