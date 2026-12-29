export type Role = 'owner' | 'admin' | 'recruiter' | 'viewer';
export type JobStatus = 'draft' | 'published' | 'closed' | 'archived';
export type ApplicationStatus = 'applied' | 'screened' | 'shortlisted' | 'interview' | 'selected' | 'rejected';
export type EmploymentType = 'full_time' | 'part_time' | 'contract' | 'temporary' | 'internship';
export type QuestionType = 'text' | 'textarea' | 'yes_no' | 'single_select' | 'multi_select' | 'number';

export interface CompanyMembership {
  company_id: string;
  role: Role;
  company: { id: string; name: string; slug: string; is_active?: boolean };
}
export interface AuthMe {
  user: { id: string; email: string };
  membership: { company_id: string; role: Role };
  company: { id: string; name: string; slug: string };
}
export interface Pagination { page: number; limit: number; total: number }
export interface PageResult<T> { items: T[]; pagination: Pagination }
export interface ScreeningQuestion {
  id?: string;
  question: string;
  type: QuestionType;
  is_required: boolean;
  options: string[];
  sort_order?: number;
}
export interface Job {
  id: string;
  company_id: string;
  title: string;
  description: string;
  company_name: string;
  location: string;
  employment_type: EmploymentType;
  experience_min: number;
  experience_max: number;
  vacancies: number;
  status: JobStatus;
  public_token: string;
  published_at?: string | null;
  closed_at?: string | null;
  created_at: string;
  job_skills?: Array<{ id?: string; skill: string }>;
  screening_questions?: ScreeningQuestion[];
  application_url?: string;
}
export interface Candidate {
  id: string;
  candidate_code: string;
  full_name: string;
  email: string;
  phone: string;
  location?: string | null;
  linkedin_url?: string | null;
  created_at?: string;
}
export interface ScreeningResult {
  summary: string;
  matched_requirements: string[];
  missing_requirements: string[];
  relevant_experience_years: number | null;
  evidence: string[];
  review_recommendation: 'review' | 'potential_match' | 'insufficient_match';
  screening_provider?: string;
  requires_human_review?: boolean;
}
export interface Application {
  id: string;
  company_id?: string;
  job_id: string;
  candidate_id: string;
  status: ApplicationStatus;
  applied_at: string;
  updated_at?: string;
  candidates?: Candidate | null;
  jobs?: Pick<Job, 'id' | 'title' | 'location' | 'employment_type'> | null;
  screening_results?: ScreeningResult | ScreeningResult[] | null;
  screening_answers?: Array<{ id: string; question_id: string; answer: unknown }>;
  cv_documents?: Array<{ id: string; original_filename: string; mime_type: string; file_size_bytes: number; extraction_status: string }>;
  application_status_history?: Array<{ id: string; from_status: ApplicationStatus | null; to_status: ApplicationStatus; notes?: string; created_at: string }>;
}
export interface DashboardSummary {
  total_applications: number;
  total_jobs: number;
  active_jobs: number;
  applications_by_status: Record<ApplicationStatus, number>;
}
export interface PreboardingRecord {
  id: string;
  status: 'initiated' | 'in_progress' | 'completed' | 'cancelled';
  candidate_id: string;
  application_id: string;
  candidates?: Candidate;
  applications?: { id: string; status: ApplicationStatus; jobs?: { title: string } };
  created_at: string;
}
export interface ApiErrorShape { code?: string; message?: string; details?: unknown }
