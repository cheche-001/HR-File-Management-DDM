export type Status = "Active" | "On Leave" | "Resigned" | "Terminated";
export const STATUSES: Status[] = ["Active", "On Leave", "Resigned", "Terminated"];
export const MARITAL = ["Single", "Married", "Divorced", "Widowed"];
export const ID_TYPES = ["National ID (NIN)", "International Passport", "Voter Card", "Driver's Licence"];
export const LEAVE_TYPES = ["Annual", "Medical", "Compassionate", "Maternity", "Paternity", "Study", "Unpaid"];
export const RATINGS = [
  "Outstanding",
  "Exceeds Expectations",
  "Meets Expectations",
  "Needs Improvement",
  "Unsatisfactory",
];
export const CONTRACT_TYPES = ["Full-time Permanent", "Fixed-term Contract", "Part-time", "Internship", "Consultant"];
export const RECRUITMENT_CHANNELS = ["LinkedIn", "Referral", "Job board", "Company website", "Agency", "Walk-in", "Other"];

export const DOC_CATEGORIES: Record<string, string> = {
  photo: "Passport Photograph",
  cv: "Curriculum Vitae",
  id_card: "Identification Card",
  qualification: "Qualification Certificate",
  recruitment: "Recruitment Document",
  appointment_letter: "Appointment Letter",
  payslip: "Payslip",
  performance: "Performance Review File",
  training: "Training Certificate",
  leave: "Leave Document",
  resignation_letter: "Resignation Letter",
  termination_notice: "Termination Notice",
  other: "Other Document",
};

export type Employee = {
  id: number;
  staff_id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  marital_status: string | null;
  id_type: string | null;
  id_code: string | null;
  status: Status;
  job_title: string | null;
  department: string | null;
  photo_doc_id: number | null;
  recruitment: Record<string, string>;
  appointment: Record<string, string>;
  payroll: Record<string, string>;
  next_of_kin: Record<string, string>;
  emergency: Record<string, string>;
  exit_record: Record<string, string>;
  leave_balance: number;
  archived: boolean;
  created_at: string;
  updated_at: string;
};

export type DocMeta = {
  id: number;
  employee_id: number;
  category: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  uploaded_by: string | null;
  uploaded_at: string;
};

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // Vercel function body limit is 4.5 MB
export const ALLOWED_MIME = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
  "image/webp",
];
