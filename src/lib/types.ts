export type Role = "patient" | "operator" | "admin";
export type Mode = "In-Person" | "Online";
export type AppointmentStatus = "pending" | "confirmed" | "in-progress" | "completed" | "cancelled";

export interface Department {
  _id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  conditions: string[];
  doctorCount: number;
  minFee?: number | null;
  isActive?: boolean;
}

export interface Doctor {
  _id: string;
  name: string;
  image: string | null;
  title: string;
  department: string;
  clinicName: string;
  city: string;
  address?: string;
  fee: number;
  experienceYears: number;
  qualifications: string[];
  conditions: string[];
  languages: string[];
  bio?: string;
  licenseNumber: string;
  isVerified: boolean;
  rating: number;
  reviewCount: number;
  nextSlot?: { _id: string; date: string; startTime: string; mode: Mode } | null;
  openSlotCount?: number;
}

export interface OwnDoctor extends Doctor {
  userId: string | { _id: string; email: string; phone: string };
  documents: { label: string; url: string }[];
  verificationStatus: "pending" | "approved" | "rejected";
  rejectionReason: string;
  isSuspended: boolean;
  createdAt: string;
}

export interface Slot {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: Mode;
  status: "available" | "held" | "booked";
}

export interface HeroSlot extends Omit<Slot, "status"> {
  doctorId: string;
  doctorName: string;
  department: string;
  image: string | null;
  city: string;
}

export interface Review {
  _id: string;
  patientName: string;
  patientImage?: string | null;
  doctorName?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Clinic {
  _id: string;
  name: string;
  kind: "Hospital" | "Clinic" | "Diagnostic Center";
  city: string;
  address: string;
  phone: string;
  hours: string;
  departments: string[];
  services: string[];
}

export interface PrescriptionLine {
  medicine: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export interface Appointment {
  _id: string;
  reference: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  patientImage?: string | null;
  contactPhone: string;
  doctorId: string;
  doctorName: string;
  doctorImage?: string | null;
  doctorTitle: string;
  doctorLicense: string;
  department: string;
  clinicName: string;
  date: string;
  startTime: string;
  endTime: string;
  mode: Mode;
  fee: number;
  symptoms: string;
  medicalHistory: string;
  status: AppointmentStatus;
  paymentStatus: "Paid" | "Unpaid";
  meetingUrl: string;
  attendance: "unmarked" | "present" | "absent";
  diagnosis: string;
  prescription: PrescriptionLine[];
  prescribedAt: string | null;
  notes: string;
  attachments: { label: string; url: string }[];
  cancelReason: string;
  isReviewed: boolean;
  createdAt: string;
}

export interface Payment {
  _id: string;
  transactionId: string;
  appointmentId: string | Partial<Appointment> | null;
  appointmentRef: string;
  patientName: string;
  doctorName: string;
  amount: number;
  gateway: string;
  status: "Paid" | "Unpaid";
  outcome: "initiated" | "paid" | "failed" | "cancelled" | "refund-due";
  bankTransactionId: string;
  method: string;
  paidAt: string | null;
  createdAt: string;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  counts?: Record<string, number>;
}
export interface Paged<T> {
  data: T[];
  meta: PageMeta;
}

export interface AppUser {
  _id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  phone: string;
  bio: string;
  city: string;
  isSuspended: boolean;
  createdAt: string;
}
