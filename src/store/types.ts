export type TripStatus = "planned" | "in_progress" | "completed";

export interface Photo {
  id: string;
  url: string;
  caption: string;
}

export interface MarketIntel {
  importDuty: string;
  vat: string;
  certifications: string;
}

export interface Competitor {
  id: string;
  brand: string;
  flavour: string;
  noodleType: string;
  price: string;
  presence: string;
  caption: string;
  photo?: Photo;
  isDraft?: boolean;
}

export interface Appointment {
  id: string;
  partner: string;
  date: string;
  status: "confirmed" | "pending" | "cancelled";
  location: string;
  contact: string;
  agenda: string;
  outcome: string;
  notes: string;
  isDraft?: boolean;
}

export interface ToolkitItem {
  id: string;
  label: string;
  checked: boolean;
  notes: string;
}
export interface Toolkit {
  items: ToolkitItem[];
}

export interface AuditDetail {
  id: string;
  label: string;
  value: string;
}

export interface RetailAudit {
  id: string;
  storeName: string;
  lat: number;
  lng: number;
  shelfPrice: string;
  promoPrice: string;
  category: string;
  contactPerson: string;
  notes: string;
  details: AuditDetail[];
  photos: Photo[];
  isDraft?: boolean;
}

export interface PartnerLog {
  id: string;
  partner: string;
  notes: string;
  painPoint: string;
  evidence: string;
  photos: Photo[];
  isDraft?: boolean;
}

export interface SentimentLog {
  id: string;
  note: string;
  competitor: string;
  photos: Photo[];
  isDraft?: boolean;
}

export interface TripReport {
  followUpSent: boolean;
  forecastVolume: number;
  adjustments: string;
}

export interface Trip {
  id: string;
  title: string;
  country: string;
  cities: string[];
  assignee: string;
  startDate: string;
  endDate: string;
  status: TripStatus;
  isDraft?: boolean;
  marketIntel: MarketIntel;
  competitors: Competitor[];
  appointments: Appointment[];
  toolkit: Toolkit;
  retailAudits: RetailAudit[];
  partnerLogs: PartnerLog[];
  sentiment: SentimentLog[];
  postVisitPhotos: Photo[];
  report: TripReport;
}

export interface FeedPost {
  id: string;
  author: string;
  createdAt: string;
  text: string;
  location: string;
  tags: string[];
  photos: Photo[];
}

export interface Account {
  id: string;
  name: string;
  email: string;
  password: string;
  role: "admin" | "user";
  createdAt: string;
}

export interface Invitation {
  id: string;
  pin: string;
  email: string;
  createdAt: string;
  used: boolean;
}
