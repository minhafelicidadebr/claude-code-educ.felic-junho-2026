export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      academy_progress: {
        Row: {
          completed: boolean | null
          completed_at: string | null
          content_id: string
          course_id: string
          created_at: string
          id: string
          module_id: string
          progress_percent: number | null
          quiz_score: number | null
          time_spent: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          completed?: boolean | null
          completed_at?: string | null
          content_id: string
          course_id: string
          created_at?: string
          id?: string
          module_id: string
          progress_percent?: number | null
          quiz_score?: number | null
          time_spent?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean | null
          completed_at?: string | null
          content_id?: string
          course_id?: string
          created_at?: string
          id?: string
          module_id?: string
          progress_percent?: number | null
          quiz_score?: number | null
          time_spent?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      badges_earned: {
        Row: {
          badge_id: string
          earned_at: string
          id: string
          user_id: string
        }
        Insert: {
          badge_id: string
          earned_at?: string
          id?: string
          user_id: string
        }
        Update: {
          badge_id?: string
          earned_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      check_ins: {
        Row: {
          check_in_date: string
          created_at: string
          energy: number
          id: string
          mood: number
          note: string | null
          user_id: string
        }
        Insert: {
          check_in_date?: string
          created_at?: string
          energy: number
          id?: string
          mood: number
          note?: string | null
          user_id: string
        }
        Update: {
          check_in_date?: string
          created_at?: string
          energy?: number
          id?: string
          mood?: number
          note?: string | null
          user_id?: string
        }
        Relationships: []
      }
      diagnostic_results: {
        Row: {
          answers: Json
          completed_at: string
          created_at: string
          id: string
          overall_score: number
          scores: Json
          survey_id: string
          time_spent: number | null
          user_id: string
        }
        Insert: {
          answers?: Json
          completed_at?: string
          created_at?: string
          id?: string
          overall_score: number
          scores?: Json
          survey_id: string
          time_spent?: number | null
          user_id: string
        }
        Update: {
          answers?: Json
          completed_at?: string
          created_at?: string
          id?: string
          overall_score?: number
          scores?: Json
          survey_id?: string
          time_spent?: number | null
          user_id?: string
        }
        Relationships: []
      }
      gamification_stats: {
        Row: {
          coins: number
          created_at: string
          id: string
          last_check_in_date: string | null
          longest_streak: number
          streak: number
          total_check_ins: number
          updated_at: string
          user_id: string
          xp: number
        }
        Insert: {
          coins?: number
          created_at?: string
          id?: string
          last_check_in_date?: string | null
          longest_streak?: number
          streak?: number
          total_check_ins?: number
          updated_at?: string
          user_id: string
          xp?: number
        }
        Update: {
          coins?: number
          created_at?: string
          id?: string
          last_check_in_date?: string | null
          longest_streak?: number
          streak?: number
          total_check_ins?: number
          updated_at?: string
          user_id?: string
          xp?: number
        }
        Relationships: []
      }
      missions_completed: {
        Row: {
          completed_at: string
          id: string
          mission_id: string
          user_id: string
          xp_earned: number
        }
        Insert: {
          completed_at?: string
          id?: string
          mission_id: string
          user_id: string
          xp_earned?: number
        }
        Update: {
          completed_at?: string
          id?: string
          mission_id?: string
          user_id?: string
          xp_earned?: number
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          link_to: string | null
          message: string
          read: boolean | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          link_to?: string | null
          message: string
          read?: boolean | null
          title: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          link_to?: string | null
          message?: string
          read?: boolean | null
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_id: string | null
          bio: string | null
          class_id: string | null
          created_at: string
          email: string | null
          has_completed_onboarding: boolean | null
          id: string
          league: Database["public"]["Enums"]["league_type"] | null
          name: string
          school_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_id?: string | null
          bio?: string | null
          class_id?: string | null
          created_at?: string
          email?: string | null
          has_completed_onboarding?: boolean | null
          id?: string
          league?: Database["public"]["Enums"]["league_type"] | null
          name: string
          school_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_id?: string | null
          bio?: string | null
          class_id?: string | null
          created_at?: string
          email?: string | null
          has_completed_onboarding?: boolean | null
          id?: string
          league?: Database["public"]["Enums"]["league_type"] | null
          name?: string
          school_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      store_purchases: {
        Row: {
          coins_spent: number
          id: string
          item_id: string
          item_type: string
          purchased_at: string
          user_id: string
        }
        Insert: {
          coins_spent: number
          id?: string
          item_id: string
          item_type: string
          purchased_at?: string
          user_id: string
        }
        Update: {
          coins_spent?: number
          id?: string
          item_id?: string
          item_type?: string
          purchased_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          granted_at: string
          granted_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          granted_at?: string
          granted_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          granted_at?: string
          granted_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      weekly_xp: {
        Row: {
          id: string
          updated_at: string
          user_id: string
          week_start: string
          xp_earned: number
        }
        Insert: {
          id?: string
          updated_at?: string
          user_id: string
          week_start: string
          xp_earned?: number
        }
        Update: {
          id?: string
          updated_at?: string
          user_id?: string
          week_start?: string
          xp_earned?: number
        }
        Relationships: []
      }
      xp_history: {
        Row: {
          amount: number
          created_at: string
          description: string | null
          id: string
          source: string
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          description?: string | null
          id?: string
          source: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string | null
          id?: string
          source?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      award_badge_if_not_exists: {
        Args: { p_badge_id: string; p_user_id: string }
        Returns: undefined
      }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      get_user_school_id: { Args: { _user_id: string }; Returns: string }
      get_user_weekly_rank: {
        Args: { p_user_id: string }
        Returns: {
          class_rank: number
          global_rank: number
          school_rank: number
          xp_earned: number
        }[]
      }
      get_weekly_leaderboard: {
        Args: { p_limit?: number }
        Returns: {
          avatar_id: string
          class_id: string
          name: string
          rank: number
          school_id: string
          user_id: string
          xp_earned: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role:
        | "admin_rede"
        | "gestor_escolar"
        | "professor_mentor"
        | "lider_estudantil"
        | "estudante"
        | "familia"
        | "parceiro"
        | "funcionario"
      badge_rarity: "COMMON" | "RARE" | "EPIC" | "LEGENDARY"
      content_type: "VIDEO" | "ARTICLE" | "EXERCISE" | "QUIZ" | "REFLECTION"
      difficulty_level: "EASY" | "MEDIUM" | "HARD"
      league_type: "A" | "B"
      mission_category: "DAILY" | "WEEKLY" | "SPECIAL"
      notification_type: "SUCCESS" | "INFO" | "WARNING" | "MENTOR"
      perma_factor: "P" | "E" | "R" | "M" | "A" | "V"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "admin_rede",
        "gestor_escolar",
        "professor_mentor",
        "lider_estudantil",
        "estudante",
        "familia",
        "parceiro",
        "funcionario",
      ],
      badge_rarity: ["COMMON", "RARE", "EPIC", "LEGENDARY"],
      content_type: ["VIDEO", "ARTICLE", "EXERCISE", "QUIZ", "REFLECTION"],
      difficulty_level: ["EASY", "MEDIUM", "HARD"],
      league_type: ["A", "B"],
      mission_category: ["DAILY", "WEEKLY", "SPECIAL"],
      notification_type: ["SUCCESS", "INFO", "WARNING", "MENTOR"],
      perma_factor: ["P", "E", "R", "M", "A", "V"],
    },
  },
} as const
