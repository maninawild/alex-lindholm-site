export const alexOsProjects = [
  "bulgaria",
  "inspirexchange",
  "crash-test",
  "relocating-expert",
  "bear-grid",
  "bess-energy",
  "personal-consulting",
  "career",
  "other",
] as const;

export type AlexOsProject = (typeof alexOsProjects)[number];
export type LeadStatus = "new" | "contacted" | "qualified" | "won" | "lost" | "spam";

export type LeadInput = {
  source: string;
  external_id: string;
  project: AlexOsProject;
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
  source_url?: string;
  metadata?: Record<string, unknown>;
};

export type AlexOsLead = {
  id: string;
  source: string;
  external_id: string;
  project: AlexOsProject;
  name: string | null;
  email: string | null;
  phone: string | null;
  message: string;
  source_url: string | null;
  status: LeadStatus;
  received_at: string;
  updated_at: string;
  telegram_message_id: number | null;
  telegram_thread_id: number | null;
};
