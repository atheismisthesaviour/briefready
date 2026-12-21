export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AccountType = "user" | "demo" | "admin";

/**
 * Currently enabled: "website_development".
 * Schema accepts any snake_case identifier so future types can be added
 * without destructive database migrations.
 */
export type ProjectType = "website_development" | (string & {});

export type ProjectStatus = "draft" | "in_review" | "confirmed" | "archived";

export type SourceType =
  | "pasted_text"
  | "email"
  | "chat_message"
  | "meeting_notes"
  | "document_excerpt";

export type AnalysisStatus = "draft" | "reviewed" | "finalized";

export type RequirementClassification = "confirmed" | "unclear" | "missing";

export type RequirementOrigin = "deterministic" | "user" | "ai_suggestion";

export type QuestionPriority = "high" | "medium" | "low";

export type QuestionStatus = "open" | "answered" | "dismissed";

export type Profile = {
  id: string;
  full_name: string | null;
  email: string;
  account_type: AccountType;
  created_at: string;
  updated_at: string;
};

export type Project = {
  id: string;
  user_id: string;
  project_name: string;
  project_type: ProjectType;
  description: string | null;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
};

export type SourceMaterial = {
  id: string;
  project_id: string;
  original_text: string;
  source_type: SourceType;
  created_at: string;
};

export type Analysis = {
  id: string;
  project_id: string;
  source_material_id: string | null;
  analysis_version: string;
  status: AnalysisStatus;
  created_at: string;
  updated_at: string;
};

export type Requirement = {
  id: string;
  analysis_id: string;
  requirement_text: string;
  original_quote: string | null;
  source_start_offset: number | null;
  source_end_offset: number | null;
  classification: RequirementClassification;
  confidence: number;
  origin: RequirementOrigin;
  user_edited: boolean;
  created_at: string;
  updated_at: string;
};

export type ClarificationQuestion = {
  id: string;
  analysis_id: string;
  question_text: string;
  priority: QuestionPriority;
  status: QuestionStatus;
  user_edited: boolean;
  created_at: string;
  updated_at: string;
};

export type Deliverable = {
  id: string;
  analysis_id: string;
  title: string;
  description: string | null;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: {
          id: string;
          full_name?: string | null;
          email: string;
          account_type?: AccountType;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string | null;
          email?: string;
          account_type?: AccountType;
          updated_at?: string;
        };
        Relationships: [];
      };
      projects: {
        Row: Project;
        Insert: {
          id?: string;
          user_id: string;
          project_name: string;
          project_type?: ProjectType;
          description?: string | null;
          status?: ProjectStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          project_name?: string;
          project_type?: ProjectType;
          description?: string | null;
          status?: ProjectStatus;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "projects_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      source_materials: {
        Row: SourceMaterial;
        Insert: {
          id?: string;
          project_id: string;
          original_text: string;
          source_type?: SourceType;
          created_at?: string;
        };
        Update: {
          original_text?: string;
          source_type?: SourceType;
        };
        Relationships: [
          {
            foreignKeyName: "source_materials_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      analyses: {
        Row: Analysis;
        Insert: {
          id?: string;
          project_id: string;
          source_material_id?: string | null;
          analysis_version?: string;
          status?: AnalysisStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          source_material_id?: string | null;
          analysis_version?: string;
          status?: AnalysisStatus;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "analyses_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "analyses_source_material_id_fkey";
            columns: ["source_material_id"];
            isOneToOne: false;
            referencedRelation: "source_materials";
            referencedColumns: ["id"];
          },
        ];
      };
      requirements: {
        Row: Requirement;
        Insert: {
          id?: string;
          analysis_id: string;
          requirement_text: string;
          original_quote?: string | null;
          source_start_offset?: number | null;
          source_end_offset?: number | null;
          classification: RequirementClassification;
          confidence?: number;
          origin?: RequirementOrigin;
          user_edited?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          requirement_text?: string;
          original_quote?: string | null;
          source_start_offset?: number | null;
          source_end_offset?: number | null;
          classification?: RequirementClassification;
          confidence?: number;
          origin?: RequirementOrigin;
          user_edited?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "requirements_analysis_id_fkey";
            columns: ["analysis_id"];
            isOneToOne: false;
            referencedRelation: "analyses";
            referencedColumns: ["id"];
          },
        ];
      };
      clarification_questions: {
        Row: ClarificationQuestion;
        Insert: {
          id?: string;
          analysis_id: string;
          question_text: string;
          priority?: QuestionPriority;
          status?: QuestionStatus;
          user_edited?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          question_text?: string;
          priority?: QuestionPriority;
          status?: QuestionStatus;
          user_edited?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "clarification_questions_analysis_id_fkey";
            columns: ["analysis_id"];
            isOneToOne: false;
            referencedRelation: "analyses";
            referencedColumns: ["id"];
          },
        ];
      };
      deliverables: {
        Row: Deliverable;
        Insert: {
          id?: string;
          analysis_id: string;
          title: string;
          description?: string | null;
          is_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          description?: string | null;
          is_completed?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "deliverables_analysis_id_fkey";
            columns: ["analysis_id"];
            isOneToOne: false;
            referencedRelation: "analyses";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      save_project_analysis: {
        Args: {
          p_project_name: string;
          p_project_type: string;
          p_description: string | null;
          p_original_text: string | null;
          p_source_type: string;
          p_analysis_version: string;
          p_requirements: Json;
          p_questions: Json;
          p_deliverables: Json;
        };
        Returns: {
          project_id: string;
          analysis_id: string;
          source_material_id: string | null;
        }[];
      };
      is_writable_account: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      owns_project: {
        Args: { p_project_id: string };
        Returns: boolean;
      };
      owns_analysis: {
        Args: { p_analysis_id: string };
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
