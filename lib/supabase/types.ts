// أنواع قاعدة البيانات لمجلس أجوة الثقافي
// مطابقة لملف ajwa-blueprint/supabase_schema.sql
// عند تغيير المخطط أعد توليد الملف عبر Supabase CLI إن أمكن.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type RegistrationStatus = 'pending' | 'approved' | 'rejected';

type Rel = [];

export type Database = {
  public: {
    Tables: {
      roles: {
        Row: { id: string; name: string };
        Insert: { id: string; name: string };
        Update: { id?: string; name?: string };
        Relationships: Rel;
      };
      profiles: {
        Row: {
          id: string;
          full_name: string;
          role_id: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          role_id?: string;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          full_name?: string;
          role_id?: string;
          is_active?: boolean;
        };
        Relationships: Rel;
      };
      events: {
        Row: {
          id: string;
          title: string;
          category: string;
          starts_at: string | null;
          location: string | null;
          registration_open: boolean;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          category: string;
          starts_at?: string | null;
          location?: string | null;
          registration_open?: boolean;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['events']['Insert']>;
        Relationships: Rel;
      };
      event_registrations: {
        Row: {
          id: string;
          event_id: string;
          user_id: string;
          status: RegistrationStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          event_id: string;
          user_id: string;
          status?: RegistrationStatus;
          created_at?: string;
        };
        Update: { status?: RegistrationStatus };
        Relationships: Rel;
      };
      talents: {
        Row: {
          id: string;
          user_id: string;
          category: string;
          title: string;
          bio: string;
          status: RegistrationStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          category: string;
          title: string;
          bio: string;
          status?: RegistrationStatus;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['talents']['Insert']>;
        Relationships: Rel;
      };
      audit_logs: {
        Row: {
          id: string;
          actor_id: string | null;
          action: string;
          target_table: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor_id?: string | null;
          action: string;
          target_table: string;
          created_at?: string;
        };
        Update: never;
        Relationships: Rel;
      };
      news: {
        Row: {
          id: string;
          title: string;
          body: string;
          is_published: boolean;
          created_by: string | null;
          created_at: string;
          summary: string | null;
          cover_url: string | null;
          video_url: string | null;
        };
        Insert: {
          id?: string;
          title: string;
          body: string;
          is_published?: boolean;
          created_by?: string | null;
          created_at?: string;
          summary?: string | null;
          cover_url?: string | null;
          video_url?: string | null;
        };
        Update: Partial<Database['public']['Tables']['news']['Insert']>;
        Relationships: Rel;
      };
      announcements: {
        Row: {
          id: string;
          title: string;
          body: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          body: string;
          is_active?: boolean;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['announcements']['Insert']>;
        Relationships: Rel;
      };
      ramadan_seasons: {
        Row: {
          id: string;
          year_label: string;
          edition_number: number;
          summary: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          year_label: string;
          edition_number: number;
          summary?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['ramadan_seasons']['Insert']>;
        Relationships: Rel;
      };
      competitions: {
        Row: {
          id: string;
          title: string;
          category: string;
          requires_manual_judging: boolean;
          allow_multiple_submissions: boolean;
          status: string;
          created_at: string;
          season_id: string | null;
        };
        Insert: {
          id?: string;
          title: string;
          category: string;
          requires_manual_judging?: boolean;
          allow_multiple_submissions?: boolean;
          status?: string;
          created_at?: string;
          season_id?: string | null;
        };
        Update: Partial<Database['public']['Tables']['competitions']['Insert']>;
        Relationships: Rel;
      };
      questions: {
        Row: {
          id: string;
          competition_id: string;
          prompt: string;
          points: number;
        };
        Insert: {
          id?: string;
          competition_id: string;
          prompt: string;
          points?: number;
        };
        Update: Partial<Database['public']['Tables']['questions']['Insert']>;
        Relationships: Rel;
      };
      answers: {
        // تحذير: is_correct حساس. لا تقرأه أي واجهة عامة أو عضو.
        Row: {
          id: string;
          question_id: string;
          label: string;
          is_correct: boolean;
        };
        Insert: {
          id?: string;
          question_id: string;
          label: string;
          is_correct?: boolean;
        };
        Update: Partial<Database['public']['Tables']['answers']['Insert']>;
        Relationships: Rel;
      };
      submissions: {
        Row: {
          id: string;
          competition_id: string;
          user_id: string;
          payload: Json;
          score: number | null;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          competition_id: string;
          user_id: string;
          payload?: Json;
          score?: number | null;
          status?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['submissions']['Insert']>;
        Relationships: Rel;
      };
      results: {
        Row: {
          id: string;
          competition_id: string;
          user_id: string;
          rank: number | null;
          published: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          competition_id: string;
          user_id: string;
          rank?: number | null;
          published?: boolean;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['results']['Insert']>;
        Relationships: Rel;
      };
      committees: {
        Row: { id: string; name: string };
        Insert: { id?: string; name: string };
        Update: { name?: string };
        Relationships: Rel;
      };
      volunteer_applications: {
        Row: {
          id: string;
          user_id: string;
          committee_id: string | null;
          notes: string | null;
          status: RegistrationStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          committee_id?: string | null;
          notes?: string | null;
          status?: RegistrationStatus;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['volunteer_applications']['Insert']>;
        Relationships: Rel;
      };
      library_categories: {
        Row: { id: string; name: string };
        Insert: { id?: string; name: string };
        Update: { name?: string };
        Relationships: Rel;
      };
      articles: {
        Row: {
          id: string;
          category_id: string | null;
          title: string;
          content: string;
          is_published: boolean;
          created_at: string;
          summary: string | null;
          cover_url: string | null;
          video_url: string | null;
          attachment_url: string | null;
        };
        Insert: {
          id?: string;
          category_id?: string | null;
          title: string;
          content: string;
          is_published?: boolean;
          created_at?: string;
          summary?: string | null;
          cover_url?: string | null;
          video_url?: string | null;
          attachment_url?: string | null;
        };
        Update: Partial<Database['public']['Tables']['articles']['Insert']>;
        Relationships: Rel;
      };
      archive_items: {
        Row: {
          id: string;
          season_id: string | null;
          event_id: string | null;
          item_type: string;
          title: string;
          media_url: string | null;
          year_label: string | null;
          is_public: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          season_id?: string | null;
          event_id?: string | null;
          item_type: string;
          title: string;
          media_url?: string | null;
          year_label?: string | null;
          is_public?: boolean;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['archive_items']['Insert']>;
        Relationships: Rel;
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          body: string;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          body: string;
          is_read?: boolean;
          created_at?: string;
        };
        Update: { is_read?: boolean };
        Relationships: Rel;
      };
      certificates: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          verification_code: string;
          issued_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          verification_code: string;
          issued_at?: string;
        };
        Update: never;
        Relationships: Rel;
      };
      suggestions: {
        Row: {
          id: string;
          user_id: string | null;
          subject: string;
          message: string;
          status: string;
          admin_reply: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          subject: string;
          message: string;
          status?: string;
          admin_reply?: string | null;
          created_at?: string;
        };
        Update: { status?: string; admin_reply?: string | null };
        Relationships: Rel;
      };
    };
    Views: {
      public_question_choices: {
        Row: {
          id: string;
          question_id: string;
          label: string;
        };
        Relationships: Rel;
      };
    };
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      submit_competition: {
        Args: { p_competition_id: string; p_payload: Json };
        Returns: string;
      };
      get_my_competition_result: {
        Args: { p_competition_id: string };
        Returns: {
          best_score: number | null;
          result_rank: number | null;
          is_published: boolean;
        }[];
      };
      competition_scoreboard: {
        Args: { p_competition_id: string };
        Returns: {
          sub_id: string;
          member_id: string;
          member_name: string;
          sub_score: number | null;
          sub_status: string;
          sub_created_at: string;
        }[];
      };
      judge_submission: {
        Args: { p_submission_id: string; p_score: number };
        Returns: undefined;
      };
      publish_competition_results: {
        Args: { p_competition_id: string };
        Returns: number;
      };
      verify_certificate: {
        Args: { p_code: string };
        Returns: {
          holder_name: string;
          title: string;
          issued_at: string;
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];
