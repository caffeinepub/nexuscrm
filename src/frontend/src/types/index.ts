// TypeScript interfaces for NexusCRM

export type LeadStatus =
  | "New"
  | "Qualifying"
  | "Contacted"
  | "Converted"
  | "Lost";
export type LeadSource =
  | "Web"
  | "Referral"
  | "Cold Call"
  | "Social"
  | "Event"
  | "Other";

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  source: LeadSource;
  status: LeadStatus;
  owner: string;
  createdAt: string;
  notes?: string;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
  whatsapp: string;
  company: string;
  address?: string;
  tags: string[];
  owner: string;
  notes?: string;
  createdAt: string;
}

export type DealStage =
  | "Prospecting"
  | "Qualification"
  | "Proposal"
  | "Negotiation"
  | "Closed Won";

export interface Deal {
  id: string;
  title: string;
  company: string;
  value: number;
  stage: DealStage;
  owner: string;
  ownerInitials: string;
  daysInStage: number;
  contactId?: string;
  notes?: string;
  createdAt: string;
}

export type CallDirection = "IN" | "OUT";
export type CallDisposition =
  | "Interested"
  | "Not Interested"
  | "Callback"
  | "Busy/No Answer"
  | "Wrong Number"
  | "DND";

export interface CallLog {
  id: string;
  dateTime: string;
  contactName: string;
  contactPhone: string;
  agent: string;
  direction: CallDirection;
  duration: string;
  disposition: CallDisposition;
  subDisposition: string;
  notes?: string;
  hasRecording: boolean;
  recordingFile?: string;
}

export type FollowUpType = "Call" | "Email" | "WhatsApp" | "Meeting" | "Demo";
export type FollowUpPriority = "High" | "Medium" | "Low";
export type FollowUpStatus = "Pending" | "Completed" | "Overdue";

export interface FollowUp {
  id: string;
  contactName: string;
  contactId?: string;
  type: FollowUpType;
  scheduledAt: string;
  priority: FollowUpPriority;
  status: FollowUpStatus;
  agent: string;
  notes?: string;
}

export type DocumentType =
  | "Excel"
  | "PDF"
  | "Recording"
  | "Video"
  | "Word"
  | "Other";

export interface Document {
  id: string;
  name: string;
  type: DocumentType;
  linkedTo: string;
  linkedType: "Contact" | "Lead";
  uploadedBy: string;
  uploadedAt: string;
  size: string;
  description?: string;
  blobHash?: string;
}

export type TrainingCategory =
  | "Sales Skills"
  | "Product Knowledge"
  | "Compliance"
  | "Onboarding"
  | "Soft Skills";

export interface TrainingMaterial {
  id: string;
  title: string;
  category: TrainingCategory;
  description: string;
  uploadedAt: string;
  fileType: "PDF" | "Video" | "PPT" | "Other";
  fileName: string;
  uploadedBy: string;
}

export type UserRole = "Admin" | "Manager" | "Agent";
export type UserStatus = "Active" | "Inactive";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  avatar?: string;
  initials: string;
}

export interface Disposition {
  id: string;
  name: string;
  active: boolean;
  subDispositions: SubDisposition[];
}

export interface SubDisposition {
  id: string;
  name: string;
  active: boolean;
}

export interface ActivityItem {
  id: string;
  type: "call" | "lead" | "deal" | "followup" | "document";
  description: string;
  agent: string;
  timestamp: string;
}
