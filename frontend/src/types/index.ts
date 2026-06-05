// ── Auth ──────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  full_name: string | null;
  is_active: boolean;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ── Profile ───────────────────────────────────────────────────────────────────

export interface CVSection {
  heading: string;
  level: number;
  content: string[];
  raw_text: string;
}

export interface CVData {
  sections: CVSection[];
  tables: Array<{ table_index: number; rows: string[][] }>;
  raw_text: string;
  metadata: {
    paragraph_count: number;
    section_count: number;
    table_count: number;
  };
}

export interface Profile {
  id: string;
  user_id: string;
  cv_data: CVData | null;
  original_filename: string | null;
  storage_key: string | null;
  created_at: string;
  updated_at: string;
}

// ── Jobs ──────────────────────────────────────────────────────────────────────

export type JobStatus =
  | "pending"
  | "analyzing"
  | "analyzed"
  | "generating"
  | "completed"
  | "failed";

export interface MatchResult {
  match_score: number;
  matched_keywords: string[];
  missing_keywords: string[];
  partially_matched: string[];
  section_scores: {
    skills: number;
    experience: number;
    education: number;
    overall_presentation: number;
  };
  strengths: string[];
  weaknesses: string[];
  gap_analysis: string;
  recommendations: string[];
}

export interface JobKeywords {
  job_title: string;
  company_name: string | null;
  seniority_level: string | null;
  required_skills: string[];
  preferred_skills: string[];
  programming_languages: string[];
  frameworks_and_tools: string[];
  soft_skills: string[];
  keywords: string[];
  industry: string;
  employment_type: string | null;
  remote_policy: string | null;
}

export interface AnalysisResult {
  keywords: JobKeywords;
  match: MatchResult;
  edits_summary: string | null;
  estimated_score_after_edits: number | null;
}

export interface Job {
  id: string;
  status: JobStatus;
  analysis_result: AnalysisResult | null;
  output_docx_key: string | null;
  output_pdf_key: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

// ── EditLog ───────────────────────────────────────────────────────────────────

export interface EditLog {
  id: string;
  job_id: string;
  section_name: string;
  original_text: string;
  proposed_text: string;
  reason: string;
  priority: 1 | 2 | 3;
  applied: boolean;
  created_at: string;
}

// ── Settings ──────────────────────────────────────────────────────────────────

export interface UserSettings {
  id: string;
  user_id: string;
  has_openai_key: boolean;
  use_platform_key: boolean;
  preferred_model: string;
  created_at: string;
  updated_at: string;
}

// ── API ───────────────────────────────────────────────────────────────────────

export interface ApiError {
  detail: string | Array<{ msg: string; loc: string[] }>;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}
