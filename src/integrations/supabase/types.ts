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
    PostgrestVersion: "14.5"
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
        ComputedFields: never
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
      activation_events: {
        Row: {
          event_type: string
          id: string
          metadata: Json | null
          occurred_at: string
          school_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          event_type: string
          id?: string
          metadata?: Json | null
          occurred_at?: string
          school_id?: string | null
          user_id: string
        }
        Update: {
          event_type?: string
          id?: string
          metadata?: Json | null
          occurred_at?: string
          school_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      agent_actions: {
        Row: {
          action_payload: NonNullable<Json>
          action_type: string
          executed_at: string
          goal_id: string | null
          id: string
          model_used: string
          outcome: string | null
          outcome_observed_at: string | null
          reasoning: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_payload?: NonNullable<Json>
          action_type: string
          executed_at?: string
          goal_id?: string | null
          id?: string
          model_used?: string
          outcome?: string | null
          outcome_observed_at?: string | null
          reasoning?: string | null
          user_id: string
        }
        Update: {
          action_payload?: NonNullable<Json>
          action_type?: string
          executed_at?: string
          goal_id?: string | null
          id?: string
          model_used?: string
          outcome?: string | null
          outcome_observed_at?: string | null
          reasoning?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_actions_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "agent_goals"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_goals: {
        Row: {
          baseline_value: number | null
          created_at: string
          current_value: number | null
          ends_at: string
          goal_type: string
          id: string
          starts_at: string
          status: string
          target_metric: string
          target_value: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          baseline_value?: number | null
          created_at?: string
          current_value?: number | null
          ends_at?: string
          goal_type: string
          id?: string
          starts_at?: string
          status?: string
          target_metric: string
          target_value: number
          updated_at?: string
          user_id: string
        }
        Update: {
          baseline_value?: number | null
          created_at?: string
          current_value?: number | null
          ends_at?: string
          goal_type?: string
          id?: string
          starts_at?: string
          status?: string
          target_metric?: string
          target_value?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_chat_sessions: {
        Row: {
          created_at: string
          dynamic_type: string
          id: string
          message_count: number
          messages_json: NonNullable<Json>
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dynamic_type?: string
          id?: string
          message_count?: number
          messages_json?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          dynamic_type?: string
          id?: string
          message_count?: number
          messages_json?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_feedback: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          interaction_id: string | null
          rating: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          interaction_id?: string | null
          rating: number
          user_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          interaction_id?: string | null
          rating?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_feedback_interaction_id_fkey"
            columns: ["interaction_id"]
            isOneToOne: false
            referencedRelation: "ai_interaction_log"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_interaction_log: {
        Row: {
          created_at: string
          dynamic_type: string
          id: string
          pillar: string | null
          prompt_version: string | null
          response_time_ms: number | null
          safety_flag: boolean | null
          tool_name: string | null
          user_id: string
          validation_passed: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dynamic_type: string
          id?: string
          pillar?: string | null
          prompt_version?: string | null
          response_time_ms?: number | null
          safety_flag?: boolean | null
          tool_name?: string | null
          user_id: string
          validation_passed?: boolean | null
        }
        Update: {
          created_at?: string
          dynamic_type?: string
          id?: string
          pillar?: string | null
          prompt_version?: string | null
          response_time_ms?: number | null
          safety_flag?: boolean | null
          tool_name?: string | null
          user_id?: string
          validation_passed?: boolean | null
        }
        Relationships: []
      }
      ai_public_rate_limits: {
        Row: {
          created_at: string
          id: string
          ip_hash: string
          namespace: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip_hash: string
          namespace: string
        }
        Update: {
          created_at?: string
          id?: string
          ip_hash?: string
          namespace?: string
        }
        Relationships: []
      }
      ai_usage_log: {
        Row: {
          cost_usd: number
          created_at: string
          dynamic_type: string
          id: string
          input_tokens: number
          model_used: string
          output_tokens: number
          plan_id: string
          school_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cost_usd?: number
          created_at?: string
          dynamic_type: string
          id?: string
          input_tokens?: number
          model_used: string
          output_tokens?: number
          plan_id?: string
          school_id?: string | null
          user_id: string
        }
        Update: {
          cost_usd?: number
          created_at?: string
          dynamic_type?: string
          id?: string
          input_tokens?: number
          model_used?: string
          output_tokens?: number
          plan_id?: string
          school_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      alegria_memory: {
        Row: {
          content: string
          created_at: string
          id: string
          last_referenced: string | null
          memory_type: string
          salience_score: number
          source_session_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          last_referenced?: string | null
          memory_type: string
          salience_score?: number
          source_session_id?: string | null
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          last_referenced?: string | null
          memory_type?: string
          salience_score?: number
          source_session_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      api_keys: {
        Row: {
          created_at: string
          created_by: string
          expires_at: string | null
          id: string
          key_hash: string
          key_prefix: string
          last_used_at: string | null
          name: string
          rate_limit_per_minute: number
          revoked_at: string | null
          school_id: string
          scopes: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          expires_at?: string | null
          id?: string
          key_hash: string
          key_prefix: string
          last_used_at?: string | null
          name: string
          rate_limit_per_minute?: number
          revoked_at?: string | null
          school_id: string
          scopes?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          created_by?: string
          expires_at?: string | null
          id?: string
          key_hash?: string
          key_prefix?: string
          last_used_at?: string | null
          name?: string
          rate_limit_per_minute?: number
          revoked_at?: string | null
          school_id?: string
          scopes?: NonNullable<Json>
        }
        Relationships: []
      }
      api_rate_buckets: {
        Row: {
          api_key_id: string
          id: string
          request_count: number
          window_start: string
        }
        ComputedFields: never
        Insert: {
          api_key_id: string
          id?: string
          request_count?: number
          window_start: string
        }
        Update: {
          api_key_id?: string
          id?: string
          request_count?: number
          window_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "api_rate_buckets_api_key_id_fkey"
            columns: ["api_key_id"]
            isOneToOne: false
            referencedRelation: "api_keys"
            referencedColumns: ["id"]
          },
        ]
      }
      api_usage_log: {
        Row: {
          api_key_id: string
          created_at: string
          endpoint: string
          id: string
          ip_hash: string | null
          method: string
          response_time_ms: number | null
          status_code: number
        }
        ComputedFields: never
        Insert: {
          api_key_id: string
          created_at?: string
          endpoint: string
          id?: string
          ip_hash?: string | null
          method: string
          response_time_ms?: number | null
          status_code: number
        }
        Update: {
          api_key_id?: string
          created_at?: string
          endpoint?: string
          id?: string
          ip_hash?: string | null
          method?: string
          response_time_ms?: number | null
          status_code?: number
        }
        Relationships: [
          {
            foreignKeyName: "api_usage_log_api_key_id_fkey"
            columns: ["api_key_id"]
            isOneToOne: false
            referencedRelation: "api_keys"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          created_at: string | null
          id: string
          metadata: Json | null
          resource: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string | null
          id?: string
          metadata?: Json | null
          resource?: string | null
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string | null
          id?: string
          metadata?: Json | null
          resource?: string | null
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
        ComputedFields: never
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
      best_practices: {
        Row: {
          accessibility_adaptations: string | null
          cost_level: string | null
          created_at: string
          created_by: string
          id: string
          impact_indicator: string | null
          impact_result: string | null
          likes_count: number | null
          ods_ids: number[] | null
          offline_version: string | null
          perma_factors: string[] | null
          problem_solved: string
          published_at: string | null
          replications_count: number | null
          resources_needed: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          scalability: string | null
          school_id: string
          solution_description: string
          status: string
          step_by_step: Json | null
          tags: string[] | null
          target_audience: string[] | null
          team_id: string | null
          time_required: string | null
          title: string
          updated_at: string
          views_count: number | null
        }
        ComputedFields: never
        Insert: {
          accessibility_adaptations?: string | null
          cost_level?: string | null
          created_at?: string
          created_by: string
          id?: string
          impact_indicator?: string | null
          impact_result?: string | null
          likes_count?: number | null
          ods_ids?: number[] | null
          offline_version?: string | null
          perma_factors?: string[] | null
          problem_solved: string
          published_at?: string | null
          replications_count?: number | null
          resources_needed?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          scalability?: string | null
          school_id: string
          solution_description: string
          status?: string
          step_by_step?: Json | null
          tags?: string[] | null
          target_audience?: string[] | null
          team_id?: string | null
          time_required?: string | null
          title: string
          updated_at?: string
          views_count?: number | null
        }
        Update: {
          accessibility_adaptations?: string | null
          cost_level?: string | null
          created_at?: string
          created_by?: string
          id?: string
          impact_indicator?: string | null
          impact_result?: string | null
          likes_count?: number | null
          ods_ids?: number[] | null
          offline_version?: string | null
          perma_factors?: string[] | null
          problem_solved?: string
          published_at?: string | null
          replications_count?: number | null
          resources_needed?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          scalability?: string | null
          school_id?: string
          solution_description?: string
          status?: string
          step_by_step?: Json | null
          tags?: string[] | null
          target_audience?: string[] | null
          team_id?: string | null
          time_required?: string | null
          title?: string
          updated_at?: string
          views_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "best_practices_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "class_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      boss_battles: {
        Row: {
          antagonist_emoji: string
          antagonist_id: string
          antagonist_name: string
          class_id: string | null
          created_at: string
          current_hp: number
          ends_at: string
          id: string
          max_hp: number
          school_id: string
          season_chapter: number
          starts_at: string
          status: string
          winner_summary: Json | null
        }
        ComputedFields: never
        Insert: {
          antagonist_emoji?: string
          antagonist_id: string
          antagonist_name: string
          class_id?: string | null
          created_at?: string
          current_hp: number
          ends_at: string
          id?: string
          max_hp: number
          school_id: string
          season_chapter?: number
          starts_at: string
          status?: string
          winner_summary?: Json | null
        }
        Update: {
          antagonist_emoji?: string
          antagonist_id?: string
          antagonist_name?: string
          class_id?: string | null
          created_at?: string
          current_hp?: number
          ends_at?: string
          id?: string
          max_hp?: number
          school_id?: string
          season_chapter?: number
          starts_at?: string
          status?: string
          winner_summary?: Json | null
        }
        Relationships: []
      }
      boss_damage_log: {
        Row: {
          action_type: string
          battle_id: string
          damage_dealt: number
          dealt_at: string
          id: string
          user_id: string
          xp_bonus: number
        }
        ComputedFields: never
        Insert: {
          action_type: string
          battle_id: string
          damage_dealt: number
          dealt_at?: string
          id?: string
          user_id: string
          xp_bonus?: number
        }
        Update: {
          action_type?: string
          battle_id?: string
          damage_dealt?: number
          dealt_at?: string
          id?: string
          user_id?: string
          xp_bonus?: number
        }
        Relationships: [
          {
            foreignKeyName: "boss_damage_log_battle_id_fkey"
            columns: ["battle_id"]
            isOneToOne: false
            referencedRelation: "boss_battles"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_awards: {
        Row: {
          awarded_at: string
          awarded_by: string
          ceremony_date: string | null
          criteria_snapshot: NonNullable<Json>
          id: string
          level: string
          metrics_snapshot: NonNullable<Json>
          school_id: string
          score: number
          season_id: string | null
        }
        ComputedFields: never
        Insert: {
          awarded_at?: string
          awarded_by: string
          ceremony_date?: string | null
          criteria_snapshot?: NonNullable<Json>
          id?: string
          level: string
          metrics_snapshot?: NonNullable<Json>
          school_id: string
          score?: number
          season_id?: string | null
        }
        Update: {
          awarded_at?: string
          awarded_by?: string
          ceremony_date?: string | null
          criteria_snapshot?: NonNullable<Json>
          id?: string
          level?: string
          metrics_snapshot?: NonNullable<Json>
          school_id?: string
          score?: number
          season_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "certification_awards_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_evaluations: {
        Row: {
          criteria: NonNullable<Json>
          evaluated_at: string
          evaluated_by: string | null
          id: string
          is_bronze: boolean
          level: string
          met_count: number
          school_id: string
          snapshot_hash: string
          total_criteria: number
        }
        ComputedFields: never
        Insert: {
          criteria: NonNullable<Json>
          evaluated_at?: string
          evaluated_by?: string | null
          id?: string
          is_bronze: boolean
          level?: string
          met_count: number
          school_id: string
          snapshot_hash: string
          total_criteria: number
        }
        Update: {
          criteria?: NonNullable<Json>
          evaluated_at?: string
          evaluated_by?: string | null
          id?: string
          is_bronze?: boolean
          level?: string
          met_count?: number
          school_id?: string
          snapshot_hash?: string
          total_criteria?: number
        }
        Relationships: []
      }
      check_ins: {
        Row: {
          check_in_date: string
          created_at: string
          daily_word: string | null
          emotion_primary: string | null
          energy: number
          id: string
          mood: number
          note: string | null
          pulse_e: number | null
          pulse_p: number | null
          pulse_r: number | null
          pulse_v: number | null
          sentiment_analyzed_at: string | null
          sentiment_score: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          check_in_date?: string
          created_at?: string
          daily_word?: string | null
          emotion_primary?: string | null
          energy: number
          id?: string
          mood: number
          note?: string | null
          pulse_e?: number | null
          pulse_p?: number | null
          pulse_r?: number | null
          pulse_v?: number | null
          sentiment_analyzed_at?: string | null
          sentiment_score?: number | null
          user_id: string
        }
        Update: {
          check_in_date?: string
          created_at?: string
          daily_word?: string | null
          emotion_primary?: string | null
          energy?: number
          id?: string
          mood?: number
          note?: string | null
          pulse_e?: number | null
          pulse_p?: number | null
          pulse_r?: number | null
          pulse_v?: number | null
          sentiment_analyzed_at?: string | null
          sentiment_score?: number | null
          user_id?: string
        }
        Relationships: []
      }
      class_team_members: {
        Row: {
          id: string
          joined_at: string
          role: string
          team_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          joined_at?: string
          role?: string
          team_id: string
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          role?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "class_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      class_teams: {
        Row: {
          ambassador_module: string | null
          badge_ids: string[] | null
          class_id: string
          collective_xp: number
          created_at: string
          id: string
          league: Database["public"]["Enums"]["league_type"] | null
          league_xp_at_end: number | null
          level: number
          name: string
          school_id: string
          season_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ambassador_module?: string | null
          badge_ids?: string[] | null
          class_id: string
          collective_xp?: number
          created_at?: string
          id?: string
          league?: Database["public"]["Enums"]["league_type"] | null
          league_xp_at_end?: number | null
          level?: number
          name: string
          school_id: string
          season_id?: string | null
          updated_at?: string
        }
        Update: {
          ambassador_module?: string | null
          badge_ids?: string[] | null
          class_id?: string
          collective_xp?: number
          created_at?: string
          id?: string
          league?: Database["public"]["Enums"]["league_type"] | null
          league_xp_at_end?: number | null
          level?: number
          name?: string
          school_id?: string
          season_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_teams_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      collective_missions: {
        Row: {
          chapter_number: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          evidence_notes: string | null
          evidence_url: string | null
          id: string
          mission_id: string
          required_participants: number | null
          season_id: string | null
          status: string
          submitted_at: string | null
          submitted_by: string | null
          team_id: string
          title: string | null
          validated_at: string | null
          validated_by: string | null
          validation_notes: string | null
          xp_earned: number
          xp_reward: number | null
        }
        ComputedFields: never
        Insert: {
          chapter_number?: number | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          evidence_notes?: string | null
          evidence_url?: string | null
          id?: string
          mission_id: string
          required_participants?: number | null
          season_id?: string | null
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          team_id: string
          title?: string | null
          validated_at?: string | null
          validated_by?: string | null
          validation_notes?: string | null
          xp_earned?: number
          xp_reward?: number | null
        }
        Update: {
          chapter_number?: number | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          evidence_notes?: string | null
          evidence_url?: string | null
          id?: string
          mission_id?: string
          required_participants?: number | null
          season_id?: string | null
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          team_id?: string
          title?: string | null
          validated_at?: string | null
          validated_by?: string | null
          validation_notes?: string | null
          xp_earned?: number
          xp_reward?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "collective_missions_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collective_missions_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "class_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      concept_mastery: {
        Row: {
          concept_id: string
          confidence: number
          last_reviewed: string | null
          mastery_level: number
          reviews_count: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          concept_id: string
          confidence?: number
          last_reviewed?: string | null
          mastery_level?: number
          reviews_count?: number
          user_id: string
        }
        Update: {
          concept_id?: string
          confidence?: number
          last_reviewed?: string | null
          mastery_level?: number
          reviews_count?: number
          user_id?: string
        }
        Relationships: []
      }
      contracts_b2g: {
        Row: {
          contract_number: string
          contracting_body: string
          created_at: string
          edital_url: string | null
          ends_at: string
          fiscal_responsible: Json | null
          id: string
          metadata: Json | null
          modality: string
          pncp_id: string | null
          school_id: string
          signed_at: string
          starts_at: string
          status: string
          total_value_cents: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contract_number: string
          contracting_body: string
          created_at?: string
          edital_url?: string | null
          ends_at: string
          fiscal_responsible?: Json | null
          id?: string
          metadata?: Json | null
          modality: string
          pncp_id?: string | null
          school_id: string
          signed_at: string
          starts_at: string
          status?: string
          total_value_cents: number
          updated_at?: string
        }
        Update: {
          contract_number?: string
          contracting_body?: string
          created_at?: string
          edital_url?: string | null
          ends_at?: string
          fiscal_responsible?: Json | null
          id?: string
          metadata?: Json | null
          modality?: string
          pncp_id?: string | null
          school_id?: string
          signed_at?: string
          starts_at?: string
          status?: string
          total_value_cents?: number
          updated_at?: string
        }
        Relationships: []
      }
      credential_public_views: {
        Row: {
          created_at: string
          credential_id: string
          event_type: string
          id: string
          utm: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credential_id: string
          event_type: string
          id?: string
          utm?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          credential_id?: string
          event_type?: string
          id?: string
          utm?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "credential_public_views_credential_id_fkey"
            columns: ["credential_id"]
            isOneToOne: false
            referencedRelation: "verifiable_credentials"
            referencedColumns: ["id"]
          },
        ]
      }
      credential_revocations: {
        Row: {
          credential_id: string
          id: string
          revocation_reason: string
          revoked_at: string
          revoked_by: string
        }
        ComputedFields: never
        Insert: {
          credential_id: string
          id?: string
          revocation_reason: string
          revoked_at?: string
          revoked_by: string
        }
        Update: {
          credential_id?: string
          id?: string
          revocation_reason?: string
          revoked_at?: string
          revoked_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "credential_revocations_credential_id_fkey"
            columns: ["credential_id"]
            isOneToOne: false
            referencedRelation: "verifiable_credentials"
            referencedColumns: ["id"]
          },
        ]
      }
      credential_shares: {
        Row: {
          credential_id: string
          id: string
          metadata: Json | null
          platform: string
          shared_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          credential_id: string
          id?: string
          metadata?: Json | null
          platform: string
          shared_at?: string
          user_id: string
        }
        Update: {
          credential_id?: string
          id?: string
          metadata?: Json | null
          platform?: string
          shared_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credential_shares_credential_id_fkey"
            columns: ["credential_id"]
            isOneToOne: false
            referencedRelation: "verifiable_credentials"
            referencedColumns: ["id"]
          },
        ]
      }
      csv_import_jobs: {
        Row: {
          completed_at: string | null
          created_at: string
          error_rows: number | null
          errors_json: Json | null
          file_name: string | null
          id: string
          imported_by: string
          school_id: string
          started_at: string | null
          status: string
          success_rows: number | null
          total_rows: number | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          error_rows?: number | null
          errors_json?: Json | null
          file_name?: string | null
          id?: string
          imported_by: string
          school_id: string
          started_at?: string | null
          status?: string
          success_rows?: number | null
          total_rows?: number | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          error_rows?: number | null
          errors_json?: Json | null
          file_name?: string | null
          id?: string
          imported_by?: string
          school_id?: string
          started_at?: string | null
          status?: string
          success_rows?: number | null
          total_rows?: number | null
        }
        Relationships: []
      }
      daily_login_bonus: {
        Row: {
          coins_earned: number
          consecutive_day: number
          created_at: string
          gems_earned: number
          id: string
          login_date: string
          loot_box_type: string | null
          user_id: string
          week_start: string
          xp_earned: number
        }
        ComputedFields: never
        Insert: {
          coins_earned?: number
          consecutive_day?: number
          created_at?: string
          gems_earned?: number
          id?: string
          login_date?: string
          loot_box_type?: string | null
          user_id: string
          week_start: string
          xp_earned?: number
        }
        Update: {
          coins_earned?: number
          consecutive_day?: number
          created_at?: string
          gems_earned?: number
          id?: string
          login_date?: string
          loot_box_type?: string | null
          user_id?: string
          week_start?: string
          xp_earned?: number
        }
        Relationships: []
      }
      demographic_attributes: {
        Row: {
          age_bracket: string | null
          consent_at: string | null
          consent_given: boolean
          gender: string | null
          race_self_declared: string | null
          region: string | null
          socioeconomic_bracket: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          age_bracket?: string | null
          consent_at?: string | null
          consent_given?: boolean
          gender?: string | null
          race_self_declared?: string | null
          region?: string | null
          socioeconomic_bracket?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          age_bracket?: string | null
          consent_at?: string | null
          consent_given?: boolean
          gender?: string | null
          race_self_declared?: string | null
          region?: string | null
          socioeconomic_bracket?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      diagnostic_results: {
        Row: {
          answers: NonNullable<Json>
          completed_at: string
          created_at: string
          id: string
          overall_score: number
          scores: NonNullable<Json>
          survey_id: string
          time_spent: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          completed_at?: string
          created_at?: string
          id?: string
          overall_score: number
          scores?: NonNullable<Json>
          survey_id: string
          time_spent?: number | null
          user_id: string
        }
        Update: {
          answers?: NonNullable<Json>
          completed_at?: string
          created_at?: string
          id?: string
          overall_score?: number
          scores?: NonNullable<Json>
          survey_id?: string
          time_spent?: number | null
          user_id?: string
        }
        Relationships: []
      }
      domain_provisioning: {
        Row: {
          auto_create_user: boolean
          created_at: string
          default_role: string
          email_domain: string
          id: string
          school_id: string
        }
        ComputedFields: never
        Insert: {
          auto_create_user?: boolean
          created_at?: string
          default_role?: string
          email_domain: string
          id?: string
          school_id: string
        }
        Update: {
          auto_create_user?: boolean
          created_at?: string
          default_role?: string
          email_domain?: string
          id?: string
          school_id?: string
        }
        Relationships: []
      }
      embaixadoria_assignments: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          assigned_at: string | null
          created_at: string | null
          id: string
          modulo_id: number
          school_id: string
          season_id: string | null
          status: string
          token_trade_requested_at: string | null
          token_traded_with: string | null
          token_used: boolean | null
          turma_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          assigned_at?: string | null
          created_at?: string | null
          id?: string
          modulo_id: number
          school_id: string
          season_id?: string | null
          status?: string
          token_trade_requested_at?: string | null
          token_traded_with?: string | null
          token_used?: boolean | null
          turma_id: string
          updated_at?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          assigned_at?: string | null
          created_at?: string | null
          id?: string
          modulo_id?: number
          school_id?: string
          season_id?: string | null
          status?: string
          token_trade_requested_at?: string | null
          token_traded_with?: string | null
          token_used?: boolean | null
          turma_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "embaixadoria_assignments_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      embaixadoria_content: {
        Row: {
          content_body: string | null
          content_type: string
          created_at: string
          created_by: string
          description: string | null
          id: string
          likes_count: number | null
          module_id: string
          published_at: string | null
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          season_id: string | null
          status: string
          team_id: string
          title: string
          updated_at: string
          views_count: number | null
          xp_awarded: number | null
        }
        ComputedFields: never
        Insert: {
          content_body?: string | null
          content_type?: string
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          likes_count?: number | null
          module_id: string
          published_at?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          season_id?: string | null
          status?: string
          team_id: string
          title: string
          updated_at?: string
          views_count?: number | null
          xp_awarded?: number | null
        }
        Update: {
          content_body?: string | null
          content_type?: string
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          likes_count?: number | null
          module_id?: string
          published_at?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          season_id?: string | null
          status?: string
          team_id?: string
          title?: string
          updated_at?: string
          views_count?: number | null
          xp_awarded?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "embaixadoria_content_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "embaixadoria_content_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "class_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      embaixadoria_submissions: {
        Row: {
          arquivo_url: string | null
          assignment_id: string
          created_at: string | null
          created_by: string
          desafio_duracao: number | null
          desafio_titulo: string | null
          descricao: string | null
          evidencias_urls: Json | null
          guia_url: string | null
          id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          tipo_conteudo: string
          titulo: string
          updated_at: string | null
          xp_earned: number | null
        }
        ComputedFields: never
        Insert: {
          arquivo_url?: string | null
          assignment_id: string
          created_at?: string | null
          created_by: string
          desafio_duracao?: number | null
          desafio_titulo?: string | null
          descricao?: string | null
          evidencias_urls?: Json | null
          guia_url?: string | null
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          tipo_conteudo: string
          titulo: string
          updated_at?: string | null
          xp_earned?: number | null
        }
        Update: {
          arquivo_url?: string | null
          assignment_id?: string
          created_at?: string | null
          created_by?: string
          desafio_duracao?: number | null
          desafio_titulo?: string | null
          descricao?: string | null
          evidencias_urls?: Json | null
          guia_url?: string | null
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          tipo_conteudo?: string
          titulo?: string
          updated_at?: string | null
          xp_earned?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "embaixadoria_submissions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "embaixadoria_assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      event_participations: {
        Row: {
          event_id: string | null
          evidence_notes: string | null
          evidence_type: string | null
          evidence_url: string | null
          id: string
          participated_at: string
          team_id: string | null
          user_id: string
          validated: boolean | null
          validated_at: string | null
          validated_by: string | null
          xp_earned: number | null
        }
        ComputedFields: never
        Insert: {
          event_id?: string | null
          evidence_notes?: string | null
          evidence_type?: string | null
          evidence_url?: string | null
          id?: string
          participated_at?: string
          team_id?: string | null
          user_id: string
          validated?: boolean | null
          validated_at?: string | null
          validated_by?: string | null
          xp_earned?: number | null
        }
        Update: {
          event_id?: string | null
          evidence_notes?: string | null
          evidence_type?: string | null
          evidence_url?: string | null
          id?: string
          participated_at?: string
          team_id?: string | null
          user_id?: string
          validated?: boolean | null
          validated_at?: string | null
          validated_by?: string | null
          xp_earned?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "event_participations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "flash_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_participations_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "class_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      evidence_embeddings: {
        Row: {
          content_excerpt: string
          created_at: string
          embedding: string | null
          evidence_id: string
          id: string
          model_version: string
        }
        ComputedFields: never
        Insert: {
          content_excerpt: string
          created_at?: string
          embedding?: string | null
          evidence_id: string
          id?: string
          model_version?: string
        }
        Update: {
          content_excerpt?: string
          created_at?: string
          embedding?: string | null
          evidence_id?: string
          id?: string
          model_version?: string
        }
        Relationships: [
          {
            foreignKeyName: "evidence_embeddings_evidence_id_fkey"
            columns: ["evidence_id"]
            isOneToOne: false
            referencedRelation: "evidence_items"
            referencedColumns: ["id"]
          },
        ]
      }
      evidence_items: {
        Row: {
          checklist_json: Json | null
          created_at: string
          evidence_type: string
          file_name: string | null
          file_size: number | null
          file_url: string | null
          id: string
          mime_type: string | null
          notes: string | null
          school_id: string | null
          scope_id: string | null
          scope_type: string
          season_id: string | null
          status: string
          submitted_at: string | null
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          checklist_json?: Json | null
          created_at?: string
          evidence_type?: string
          file_name?: string | null
          file_size?: number | null
          file_url?: string | null
          id?: string
          mime_type?: string | null
          notes?: string | null
          school_id?: string | null
          scope_id?: string | null
          scope_type?: string
          season_id?: string | null
          status?: string
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          checklist_json?: Json | null
          created_at?: string
          evidence_type?: string
          file_name?: string | null
          file_size?: number | null
          file_url?: string | null
          id?: string
          mime_type?: string | null
          notes?: string | null
          school_id?: string | null
          scope_id?: string | null
          scope_type?: string
          season_id?: string | null
          status?: string
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "evidence_items_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      evidence_reviews: {
        Row: {
          created_at: string
          decided_at: string
          decision: string
          evidence_id: string
          id: string
          notes: string | null
          reviewer_id: string
          rubric_snapshot: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decided_at?: string
          decision?: string
          evidence_id: string
          id?: string
          notes?: string | null
          reviewer_id: string
          rubric_snapshot?: Json | null
        }
        Update: {
          created_at?: string
          decided_at?: string
          decision?: string
          evidence_id?: string
          id?: string
          notes?: string | null
          reviewer_id?: string
          rubric_snapshot?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "evidence_reviews_evidence_id_fkey"
            columns: ["evidence_id"]
            isOneToOne: false
            referencedRelation: "evidence_items"
            referencedColumns: ["id"]
          },
        ]
      }
      fairness_audits: {
        Row: {
          alert_triggered: boolean
          audit_type: string
          comparison_group: string
          comparison_value: number
          computed_at: string
          disparate_impact_ratio: number | null
          id: string
          metadata: Json | null
          metric_name: string
          protected_attribute: string
          reference_group: string
          reference_value: number
          sample_size_cmp: number
          sample_size_ref: number
          scope: string
          scope_id: string | null
          statistical_parity_diff: number | null
          threshold_pct: number
        }
        ComputedFields: never
        Insert: {
          alert_triggered?: boolean
          audit_type: string
          comparison_group: string
          comparison_value: number
          computed_at?: string
          disparate_impact_ratio?: number | null
          id?: string
          metadata?: Json | null
          metric_name: string
          protected_attribute: string
          reference_group: string
          reference_value: number
          sample_size_cmp: number
          sample_size_ref: number
          scope?: string
          scope_id?: string | null
          statistical_parity_diff?: number | null
          threshold_pct?: number
        }
        Update: {
          alert_triggered?: boolean
          audit_type?: string
          comparison_group?: string
          comparison_value?: number
          computed_at?: string
          disparate_impact_ratio?: number | null
          id?: string
          metadata?: Json | null
          metric_name?: string
          protected_attribute?: string
          reference_group?: string
          reference_value?: number
          sample_size_cmp?: number
          sample_size_ref?: number
          scope?: string
          scope_id?: string | null
          statistical_parity_diff?: number | null
          threshold_pct?: number
        }
        Relationships: []
      }
      fairness_findings: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          audit_id: string
          created_at: string
          description: string
          id: string
          recommended_action: string | null
          resolved_at: string | null
          severity: string
          title: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          audit_id: string
          created_at?: string
          description: string
          id?: string
          recommended_action?: string | null
          resolved_at?: string | null
          severity: string
          title: string
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          audit_id?: string
          created_at?: string
          description?: string
          id?: string
          recommended_action?: string | null
          resolved_at?: string | null
          severity?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "fairness_findings_audit_id_fkey"
            columns: ["audit_id"]
            isOneToOne: false
            referencedRelation: "fairness_audits"
            referencedColumns: ["id"]
          },
        ]
      }
      family_mission_participations: {
        Row: {
          completed_at: string | null
          completed_days: number | null
          created_at: string
          evidence_notes: string | null
          evidence_type: string | null
          family_member_name: string | null
          id: string
          mission_id: string | null
          status: string | null
          student_user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          completed_days?: number | null
          created_at?: string
          evidence_notes?: string | null
          evidence_type?: string | null
          family_member_name?: string | null
          id?: string
          mission_id?: string | null
          status?: string | null
          student_user_id: string
        }
        Update: {
          completed_at?: string | null
          completed_days?: number | null
          created_at?: string
          evidence_notes?: string | null
          evidence_type?: string | null
          family_member_name?: string | null
          id?: string
          mission_id?: string | null
          status?: string | null
          student_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_mission_participations_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "family_missions"
            referencedColumns: ["id"]
          },
        ]
      }
      family_missions: {
        Row: {
          challenge_steps: Json | null
          created_at: string
          created_by: string
          description: string | null
          duration_days: number | null
          end_date: string | null
          evidence_instructions: string | null
          id: string
          school_id: string
          season_id: string | null
          start_date: string | null
          status: string
          team_id: string | null
          title: string
          updated_at: string
          xp_reward: number | null
        }
        ComputedFields: never
        Insert: {
          challenge_steps?: Json | null
          created_at?: string
          created_by: string
          description?: string | null
          duration_days?: number | null
          end_date?: string | null
          evidence_instructions?: string | null
          id?: string
          school_id: string
          season_id?: string | null
          start_date?: string | null
          status?: string
          team_id?: string | null
          title: string
          updated_at?: string
          xp_reward?: number | null
        }
        Update: {
          challenge_steps?: Json | null
          created_at?: string
          created_by?: string
          description?: string | null
          duration_days?: number | null
          end_date?: string | null
          evidence_instructions?: string | null
          id?: string
          school_id?: string
          season_id?: string | null
          start_date?: string | null
          status?: string
          team_id?: string | null
          title?: string
          updated_at?: string
          xp_reward?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "family_missions_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "family_missions_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "class_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      fiscal_documents: {
        Row: {
          contract_id: string | null
          document_number: string
          document_type: string
          id: string
          issued_at: string
          issuer_cnpj: string
          metadata: Json | null
          pdf_url: string | null
          receiver_cnpj: string
          school_id: string
          status: string
          total_value_cents: number
          xml_url: string | null
        }
        ComputedFields: never
        Insert: {
          contract_id?: string | null
          document_number: string
          document_type: string
          id?: string
          issued_at?: string
          issuer_cnpj: string
          metadata?: Json | null
          pdf_url?: string | null
          receiver_cnpj: string
          school_id: string
          status?: string
          total_value_cents: number
          xml_url?: string | null
        }
        Update: {
          contract_id?: string | null
          document_number?: string
          document_type?: string
          id?: string
          issued_at?: string
          issuer_cnpj?: string
          metadata?: Json | null
          pdf_url?: string | null
          receiver_cnpj?: string
          school_id?: string
          status?: string
          total_value_cents?: number
          xml_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fiscal_documents_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts_b2g"
            referencedColumns: ["id"]
          },
        ]
      }
      flash_events: {
        Row: {
          announced_at: string | null
          challenge_description: string | null
          created_at: string
          created_by: string
          description: string | null
          end_at: string
          event_type: string
          evidence_required: string | null
          id: string
          participation_count: number | null
          school_id: string | null
          season_id: string | null
          start_at: string
          status: string
          target_audience: string[] | null
          title: string
          updated_at: string
          xp_reward: number | null
        }
        ComputedFields: never
        Insert: {
          announced_at?: string | null
          challenge_description?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          end_at: string
          event_type: string
          evidence_required?: string | null
          id?: string
          participation_count?: number | null
          school_id?: string | null
          season_id?: string | null
          start_at: string
          status?: string
          target_audience?: string[] | null
          title: string
          updated_at?: string
          xp_reward?: number | null
        }
        Update: {
          announced_at?: string | null
          challenge_description?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          end_at?: string
          event_type?: string
          evidence_required?: string | null
          id?: string
          participation_count?: number | null
          school_id?: string | null
          season_id?: string | null
          start_at?: string
          status?: string
          target_audience?: string[] | null
          title?: string
          updated_at?: string
          xp_reward?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "flash_events_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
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
        ComputedFields: never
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
      guardian_consents: {
        Row: {
          consented_at: string | null
          created_at: string
          guardian_cpf_hash: string
          guardian_email: string
          guardian_name: string
          id: string
          minor_user_id: string
          relationship: string
          token: string
          token_expires_at: string
        }
        ComputedFields: never
        Insert: {
          consented_at?: string | null
          created_at?: string
          guardian_cpf_hash?: string
          guardian_email: string
          guardian_name: string
          id?: string
          minor_user_id: string
          relationship?: string
          token?: string
          token_expires_at?: string
        }
        Update: {
          consented_at?: string | null
          created_at?: string
          guardian_cpf_hash?: string
          guardian_email?: string
          guardian_name?: string
          id?: string
          minor_user_id?: string
          relationship?: string
          token?: string
          token_expires_at?: string
        }
        Relationships: []
      }
      invite_tokens: {
        Row: {
          created_at: string
          email: string | null
          expires_at: string
          id: string
          invited_by: string
          last_sent_at: string | null
          note: string | null
          resend_count: number
          revoked_at: string | null
          revoked_by: string | null
          role: string
          school_id: string
          token: string
          used_at: string | null
          used_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          expires_at?: string
          id?: string
          invited_by: string
          last_sent_at?: string | null
          note?: string | null
          resend_count?: number
          revoked_at?: string | null
          revoked_by?: string | null
          role?: string
          school_id: string
          token?: string
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          expires_at?: string
          id?: string
          invited_by?: string
          last_sent_at?: string | null
          note?: string | null
          resend_count?: number
          revoked_at?: string | null
          revoked_by?: string | null
          role?: string
          school_id?: string
          token?: string
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: []
      }
      invoices: {
        Row: {
          amount_cents: number
          asaas_payment_id: string | null
          created_at: string
          currency: string
          description: string | null
          due_date: string
          id: string
          paid_at: string | null
          school_id: string
          status: string
          subscription_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          asaas_payment_id?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          due_date: string
          id?: string
          paid_at?: string | null
          school_id: string
          status?: string
          subscription_id: string
        }
        Update: {
          amount_cents?: number
          asaas_payment_id?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          due_date?: string
          id?: string
          paid_at?: string | null
          school_id?: string
          status?: string
          subscription_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      landing_events: {
        Row: {
          anon_id: string
          created_at: string
          event_type: string
          id: string
          metadata: NonNullable<Json>
          page: string
        }
        ComputedFields: never
        Insert: {
          anon_id: string
          created_at?: string
          event_type: string
          id?: string
          metadata?: NonNullable<Json>
          page: string
        }
        Update: {
          anon_id?: string
          created_at?: string
          event_type?: string
          id?: string
          metadata?: NonNullable<Json>
          page?: string
        }
        Relationships: []
      }
      league_transitions: {
        Row: {
          class_team_id: string
          computed_at: string
          direction: string
          final_rank: number | null
          final_xp: number
          from_league: Database["public"]["Enums"]["league_type"]
          id: string
          notified: boolean
          school_id: string
          season_id: string
          to_league: Database["public"]["Enums"]["league_type"]
        }
        ComputedFields: never
        Insert: {
          class_team_id: string
          computed_at?: string
          direction: string
          final_rank?: number | null
          final_xp?: number
          from_league: Database["public"]["Enums"]["league_type"]
          id?: string
          notified?: boolean
          school_id: string
          season_id: string
          to_league: Database["public"]["Enums"]["league_type"]
        }
        Update: {
          class_team_id?: string
          computed_at?: string
          direction?: string
          final_rank?: number | null
          final_xp?: number
          from_league?: Database["public"]["Enums"]["league_type"]
          id?: string
          notified?: boolean
          school_id?: string
          season_id?: string
          to_league?: Database["public"]["Enums"]["league_type"]
        }
        Relationships: [
          {
            foreignKeyName: "league_transitions_class_team_id_fkey"
            columns: ["class_team_id"]
            isOneToOne: false
            referencedRelation: "class_teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "league_transitions_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      learning_path_arms: {
        Row: {
          alpha: number
          beta: number
          content_id: string
          content_type: string
          created_at: string
          id: string
          last_pulled_at: string | null
          pulls: number
          rewards: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alpha?: number
          beta?: number
          content_id: string
          content_type: string
          created_at?: string
          id?: string
          last_pulled_at?: string | null
          pulls?: number
          rewards?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          alpha?: number
          beta?: number
          content_id?: string
          content_type?: string
          created_at?: string
          id?: string
          last_pulled_at?: string | null
          pulls?: number
          rewards?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      learning_path_pulls: {
        Row: {
          arm_id: string
          id: string
          pulled_at: string
          reward: number | null
          reward_observed_at: string | null
          sampled_value: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          arm_id: string
          id?: string
          pulled_at?: string
          reward?: number | null
          reward_observed_at?: string | null
          sampled_value: number
          user_id: string
        }
        Update: {
          arm_id?: string
          id?: string
          pulled_at?: string
          reward?: number | null
          reward_observed_at?: string | null
          sampled_value?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "learning_path_pulls_arm_id_fkey"
            columns: ["arm_id"]
            isOneToOne: false
            referencedRelation: "learning_path_arms"
            referencedColumns: ["id"]
          },
        ]
      }
      lgpd_consent_events: {
        Row: {
          consent_type: string
          created_at: string
          granted: boolean
          guardian_id: string | null
          id: string
          ip_hash: string
          is_minor: boolean
          terms_version: string
          user_agent_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          consent_type: string
          created_at?: string
          granted: boolean
          guardian_id?: string | null
          id?: string
          ip_hash?: string
          is_minor?: boolean
          terms_version?: string
          user_agent_hash?: string
          user_id: string
        }
        Update: {
          consent_type?: string
          created_at?: string
          granted?: boolean
          guardian_id?: string | null
          id?: string
          ip_hash?: string
          is_minor?: boolean
          terms_version?: string
          user_agent_hash?: string
          user_id?: string
        }
        Relationships: []
      }
      lgpd_data_requests: {
        Row: {
          completed_at: string | null
          created_at: string
          download_expires_at: string | null
          download_url: string | null
          expires_at: string
          id: string
          metadata: Json | null
          processing_started_at: string | null
          reason: string | null
          rejection_reason: string | null
          request_type: string
          requested_at: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          download_expires_at?: string | null
          download_url?: string | null
          expires_at?: string
          id?: string
          metadata?: Json | null
          processing_started_at?: string | null
          reason?: string | null
          rejection_reason?: string | null
          request_type: string
          requested_at?: string
          status?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          download_expires_at?: string | null
          download_url?: string | null
          expires_at?: string
          id?: string
          metadata?: Json | null
          processing_started_at?: string | null
          reason?: string | null
          rejection_reason?: string | null
          request_type?: string
          requested_at?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      lgpd_export_artifacts: {
        Row: {
          artifact_type: string
          created_at: string
          download_count: number
          file_size_bytes: number
          id: string
          last_downloaded_at: string | null
          request_id: string
          sha256_hash: string | null
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          artifact_type: string
          created_at?: string
          download_count?: number
          file_size_bytes?: number
          id?: string
          last_downloaded_at?: string | null
          request_id: string
          sha256_hash?: string | null
          storage_path: string
        }
        Update: {
          artifact_type?: string
          created_at?: string
          download_count?: number
          file_size_bytes?: number
          id?: string
          last_downloaded_at?: string | null
          request_id?: string
          sha256_hash?: string | null
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "lgpd_export_artifacts_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "lgpd_data_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      mission_presence: {
        Row: {
          created_at: string
          id: string
          last_seen: string
          mission_id: string
          status: string
          team_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_seen?: string
          mission_id: string
          status?: string
          team_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_seen?: string
          mission_id?: string
          status?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mission_presence_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "collective_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_presence_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "class_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      missions_completed: {
        Row: {
          completed_at: string
          id: string
          mission_id: string
          user_id: string
          xp_earned: number
        }
        ComputedFields: never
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
      model_performance_metrics: {
        Row: {
          computed_at: string
          id: string
          metadata: Json | null
          metric_name: string
          metric_value: number
          model_name: string
          model_version: string
          sample_size: number | null
        }
        ComputedFields: never
        Insert: {
          computed_at?: string
          id?: string
          metadata?: Json | null
          metric_name: string
          metric_value: number
          model_name: string
          model_version: string
          sample_size?: number | null
        }
        Update: {
          computed_at?: string
          id?: string
          metadata?: Json | null
          metric_name?: string
          metric_value?: number
          model_name?: string
          model_version?: string
          sample_size?: number | null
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
        ComputedFields: never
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
      nr1_action_evidences: {
        Row: {
          action_id: string
          attached_at: string
          attached_by: string
          description: string
          id: string
          kind: Database["public"]["Enums"]["nr1_evidence_kind"]
          validated_by_role: string | null
        }
        ComputedFields: never
        Insert: {
          action_id: string
          attached_at?: string
          attached_by?: string
          description: string
          id?: string
          kind: Database["public"]["Enums"]["nr1_evidence_kind"]
          validated_by_role?: string | null
        }
        Update: {
          action_id?: string
          attached_at?: string
          attached_by?: string
          description?: string
          id?: string
          kind?: Database["public"]["Enums"]["nr1_evidence_kind"]
          validated_by_role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "nr1_action_evidences_action_id_fkey"
            columns: ["action_id"]
            isOneToOne: false
            referencedRelation: "nr1_action_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      nr1_action_plans: {
        Row: {
          copsoq_subscale: string
          created_at: string
          created_by: string
          description: string
          driver_id: number
          driver_name: string
          due_at: string
          expected_evidence: string
          id: string
          owner_role: string
          owner_scope: string
          priority: Database["public"]["Enums"]["nr1_action_priority"]
          requires_human_validation: boolean
          school_id: string
          source_recommendation_id: string | null
          status: Database["public"]["Enums"]["nr1_action_status"]
          title: string
          updated_at: string
          validation_role: string | null
        }
        ComputedFields: never
        Insert: {
          copsoq_subscale: string
          created_at?: string
          created_by?: string
          description: string
          driver_id: number
          driver_name: string
          due_at: string
          expected_evidence: string
          id?: string
          owner_role: string
          owner_scope: string
          priority?: Database["public"]["Enums"]["nr1_action_priority"]
          requires_human_validation?: boolean
          school_id: string
          source_recommendation_id?: string | null
          status?: Database["public"]["Enums"]["nr1_action_status"]
          title: string
          updated_at?: string
          validation_role?: string | null
        }
        Update: {
          copsoq_subscale?: string
          created_at?: string
          created_by?: string
          description?: string
          driver_id?: number
          driver_name?: string
          due_at?: string
          expected_evidence?: string
          id?: string
          owner_role?: string
          owner_scope?: string
          priority?: Database["public"]["Enums"]["nr1_action_priority"]
          requires_human_validation?: boolean
          school_id?: string
          source_recommendation_id?: string | null
          status?: Database["public"]["Enums"]["nr1_action_status"]
          title?: string
          updated_at?: string
          validation_role?: string | null
        }
        Relationships: []
      }
      nr1_campaigns: {
        Row: {
          created_at: string
          created_by: string | null
          ends_at: string | null
          id: string
          instrument_id: string
          org_id: string
          sectors: string[]
          starts_at: string
          status: string
          target_adherence_pct: number
          title: string
          token: string
          total_headcount: number | null
          updated_at: string
          version: string
          vertical: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          id?: string
          instrument_id?: string
          org_id: string
          sectors?: string[]
          starts_at?: string
          status?: string
          target_adherence_pct?: number
          title: string
          token?: string
          total_headcount?: number | null
          updated_at?: string
          version?: string
          vertical?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          id?: string
          instrument_id?: string
          org_id?: string
          sectors?: string[]
          starts_at?: string
          status?: string
          target_adherence_pct?: number
          title?: string
          token?: string
          total_headcount?: number | null
          updated_at?: string
          version?: string
          vertical?: string
        }
        Relationships: [
          {
            foreignKeyName: "nr1_campaigns_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      nr1_responses: {
        Row: {
          answers: NonNullable<Json>
          campaign_id: string
          completed: boolean
          device_type: string | null
          duration_sec: number | null
          id: string
          sector: string | null
          session_hash: string | null
          submitted_at: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          campaign_id: string
          completed?: boolean
          device_type?: string | null
          duration_sec?: number | null
          id?: string
          sector?: string | null
          session_hash?: string | null
          submitted_at?: string
        }
        Update: {
          answers?: NonNullable<Json>
          campaign_id?: string
          completed?: boolean
          device_type?: string | null
          duration_sec?: number | null
          id?: string
          sector?: string | null
          session_hash?: string | null
          submitted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "nr1_responses_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "nr1_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      ods_projects: {
        Row: {
          actions: Json | null
          affected_audience: string | null
          approved_at: string | null
          approved_by: string | null
          baseline_value: string | null
          completed_at: string | null
          created_at: string
          created_by: string
          duration_weeks: number | null
          end_date: string | null
          estimated_budget: number | null
          evidence_files: string[] | null
          evidence_notes: string | null
          evidence_types: Json | null
          final_value: string | null
          id: string
          objective_smart: string | null
          ods_primary: number
          ods_secondary: number[] | null
          partnerships_needed: string | null
          priority_reason: string | null
          problem_description: string | null
          resources_needed: Json | null
          risks: Json | null
          school_id: string
          season_id: string | null
          start_date: string | null
          status: string
          success_metric: string | null
          target_value: string | null
          team_id: string | null
          title: string
          updated_at: string
          xp_awarded: number | null
        }
        ComputedFields: never
        Insert: {
          actions?: Json | null
          affected_audience?: string | null
          approved_at?: string | null
          approved_by?: string | null
          baseline_value?: string | null
          completed_at?: string | null
          created_at?: string
          created_by: string
          duration_weeks?: number | null
          end_date?: string | null
          estimated_budget?: number | null
          evidence_files?: string[] | null
          evidence_notes?: string | null
          evidence_types?: Json | null
          final_value?: string | null
          id?: string
          objective_smart?: string | null
          ods_primary: number
          ods_secondary?: number[] | null
          partnerships_needed?: string | null
          priority_reason?: string | null
          problem_description?: string | null
          resources_needed?: Json | null
          risks?: Json | null
          school_id: string
          season_id?: string | null
          start_date?: string | null
          status?: string
          success_metric?: string | null
          target_value?: string | null
          team_id?: string | null
          title: string
          updated_at?: string
          xp_awarded?: number | null
        }
        Update: {
          actions?: Json | null
          affected_audience?: string | null
          approved_at?: string | null
          approved_by?: string | null
          baseline_value?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string
          duration_weeks?: number | null
          end_date?: string | null
          estimated_budget?: number | null
          evidence_files?: string[] | null
          evidence_notes?: string | null
          evidence_types?: Json | null
          final_value?: string | null
          id?: string
          objective_smart?: string | null
          ods_primary?: number
          ods_secondary?: number[] | null
          partnerships_needed?: string | null
          priority_reason?: string | null
          problem_description?: string | null
          resources_needed?: Json | null
          risks?: Json | null
          school_id?: string
          season_id?: string | null
          start_date?: string | null
          status?: string
          success_metric?: string | null
          target_value?: string | null
          team_id?: string | null
          title?: string
          updated_at?: string
          xp_awarded?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ods_projects_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ods_projects_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "class_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      org_members: {
        Row: {
          accepted_at: string | null
          created_at: string
          id: string
          invited_by: string | null
          org_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          id?: string
          invited_by?: string | null
          org_id: string
          role?: string
          user_id: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          id?: string
          invited_by?: string | null
          org_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_members_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          accent_color: string | null
          billing_cnpj: string | null
          billing_email: string | null
          contract_type: string | null
          created_at: string
          created_by: string | null
          id: string
          logo_url: string | null
          max_schools: number | null
          name: string
          primary_color: string | null
          slug: string
          subdomain: string | null
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accent_color?: string | null
          billing_cnpj?: string | null
          billing_email?: string | null
          contract_type?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          logo_url?: string | null
          max_schools?: number | null
          name: string
          primary_color?: string | null
          slug: string
          subdomain?: string | null
          type?: string
          updated_at?: string
        }
        Update: {
          accent_color?: string | null
          billing_cnpj?: string | null
          billing_email?: string | null
          contract_type?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          logo_url?: string | null
          max_schools?: number | null
          name?: string
          primary_color?: string | null
          slug?: string
          subdomain?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      plan_features: {
        Row: {
          enabled: boolean
          feature_key: string
          limit_value: number | null
          plan: Database["public"]["Enums"]["subscription_plan"]
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          feature_key: string
          limit_value?: number | null
          plan: Database["public"]["Enums"]["subscription_plan"]
        }
        Update: {
          enabled?: boolean
          feature_key?: string
          limit_value?: number | null
          plan?: Database["public"]["Enums"]["subscription_plan"]
        }
        Relationships: []
      }
      practice_bookmarks: {
        Row: {
          created_at: string
          id: string
          practice_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          practice_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          practice_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "practice_bookmarks_practice_id_fkey"
            columns: ["practice_id"]
            isOneToOne: false
            referencedRelation: "best_practices"
            referencedColumns: ["id"]
          },
        ]
      }
      practice_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          practice_id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          practice_id: string
          status?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          practice_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "practice_comments_practice_id_fkey"
            columns: ["practice_id"]
            isOneToOne: false
            referencedRelation: "best_practices"
            referencedColumns: ["id"]
          },
        ]
      }
      practice_likes: {
        Row: {
          created_at: string
          id: string
          remix_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          remix_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          remix_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "practice_likes_remix_id_fkey"
            columns: ["remix_id"]
            isOneToOne: false
            referencedRelation: "practice_remixes"
            referencedColumns: ["id"]
          },
        ]
      }
      practice_progress: {
        Row: {
          completed_at: string | null
          created_at: string
          evidence_notes: string | null
          evidence_url: string | null
          id: string
          module_id: string
          practice_id: string
          started_at: string
          status: string
          user_id: string
          xp_earned: number
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          evidence_notes?: string | null
          evidence_url?: string | null
          id?: string
          module_id: string
          practice_id: string
          started_at?: string
          status?: string
          user_id: string
          xp_earned?: number
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          evidence_notes?: string | null
          evidence_url?: string | null
          id?: string
          module_id?: string
          practice_id?: string
          started_at?: string
          status?: string
          user_id?: string
          xp_earned?: number
        }
        Relationships: []
      }
      practice_remixes: {
        Row: {
          ai_safety_score: number | null
          author_id: string
          created_at: string
          description: string
          duration_minutes: number | null
          forks_count: number
          id: string
          likes_count: number
          moderated_at: string | null
          moderated_by: string | null
          moderation_notes: string | null
          moderation_status: string
          original_practice_id: string
          parent_remix_id: string | null
          published_at: string | null
          school_id: string | null
          steps: NonNullable<Json>
          tags: string[] | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_safety_score?: number | null
          author_id: string
          created_at?: string
          description: string
          duration_minutes?: number | null
          forks_count?: number
          id?: string
          likes_count?: number
          moderated_at?: string | null
          moderated_by?: string | null
          moderation_notes?: string | null
          moderation_status?: string
          original_practice_id: string
          parent_remix_id?: string | null
          published_at?: string | null
          school_id?: string | null
          steps?: NonNullable<Json>
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          ai_safety_score?: number | null
          author_id?: string
          created_at?: string
          description?: string
          duration_minutes?: number | null
          forks_count?: number
          id?: string
          likes_count?: number
          moderated_at?: string | null
          moderated_by?: string | null
          moderation_notes?: string | null
          moderation_status?: string
          original_practice_id?: string
          parent_remix_id?: string | null
          published_at?: string | null
          school_id?: string | null
          steps?: NonNullable<Json>
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "practice_remixes_parent_remix_id_fkey"
            columns: ["parent_remix_id"]
            isOneToOne: false
            referencedRelation: "practice_remixes"
            referencedColumns: ["id"]
          },
        ]
      }
      practice_replications: {
        Row: {
          created_at: string
          evidence_url: string | null
          id: string
          practice_id: string
          replicated_by: string
          result_notes: string | null
          school_id: string
          season_id: string | null
          status: string
          summary: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          evidence_url?: string | null
          id?: string
          practice_id: string
          replicated_by: string
          result_notes?: string | null
          school_id: string
          season_id?: string | null
          status?: string
          summary?: string | null
        }
        Update: {
          created_at?: string
          evidence_url?: string | null
          id?: string
          practice_id?: string
          replicated_by?: string
          result_notes?: string | null
          school_id?: string
          season_id?: string | null
          status?: string
          summary?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "practice_replications_practice_id_fkey"
            columns: ["practice_id"]
            isOneToOne: false
            referencedRelation: "best_practices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "practice_replications_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_id: string | null
          bio: string | null
          class_id: string | null
          consents: Json | null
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
        ComputedFields: never
        Insert: {
          avatar_id?: string | null
          bio?: string | null
          class_id?: string | null
          consents?: Json | null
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
          consents?: Json | null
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
      prova_rede_progress: {
        Row: {
          assignment_id: string | null
          consumed_at: string | null
          evidencia_notes: string | null
          evidencia_url: string | null
          id: string
          pratica_executada: boolean | null
          turma_id: string
          user_id: string
          xp_earned: number | null
        }
        ComputedFields: never
        Insert: {
          assignment_id?: string | null
          consumed_at?: string | null
          evidencia_notes?: string | null
          evidencia_url?: string | null
          id?: string
          pratica_executada?: boolean | null
          turma_id: string
          user_id: string
          xp_earned?: number | null
        }
        Update: {
          assignment_id?: string | null
          consumed_at?: string | null
          evidencia_notes?: string | null
          evidencia_url?: string | null
          id?: string
          pratica_executada?: boolean | null
          turma_id?: string
          user_id?: string
          xp_earned?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "prova_rede_progress_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "embaixadoria_assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_intents: {
        Row: {
          admin_email: string
          admin_name: string
          amount_brl: number
          city: string | null
          created_at: string
          external_reference: string
          id: string
          inep_code: string | null
          invite_token: string | null
          mp_payment_id: string | null
          mp_preference_id: string | null
          paid_at: string | null
          plan: Database["public"]["Enums"]["subscription_plan"]
          school_id: string | null
          school_name: string
          state: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_email: string
          admin_name: string
          amount_brl: number
          city?: string | null
          created_at?: string
          external_reference?: string
          id?: string
          inep_code?: string | null
          invite_token?: string | null
          mp_payment_id?: string | null
          mp_preference_id?: string | null
          paid_at?: string | null
          plan: Database["public"]["Enums"]["subscription_plan"]
          school_id?: string | null
          school_name: string
          state?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_email?: string
          admin_name?: string
          amount_brl?: number
          city?: string | null
          created_at?: string
          external_reference?: string
          id?: string
          inep_code?: string | null
          invite_token?: string | null
          mp_payment_id?: string | null
          mp_preference_id?: string | null
          paid_at?: string | null
          plan?: Database["public"]["Enums"]["subscription_plan"]
          school_id?: string | null
          school_name?: string
          state?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_intents_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "school_nodes"
            referencedColumns: ["school_id"]
          },
        ]
      }
      push_campaigns: {
        Row: {
          body: string
          created_at: string
          created_by: string
          delivered_count: number | null
          failed_count: number | null
          id: string
          link_to: string | null
          scheduled_at: string | null
          school_id: string | null
          segment_filter: Json | null
          sent_at: string | null
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          created_by: string
          delivered_count?: number | null
          failed_count?: number | null
          id?: string
          link_to?: string | null
          scheduled_at?: string | null
          school_id?: string | null
          segment_filter?: Json | null
          sent_at?: string | null
          status?: string
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string
          delivered_count?: number | null
          failed_count?: number | null
          id?: string
          link_to?: string | null
          scheduled_at?: string | null
          school_id?: string | null
          segment_filter?: Json | null
          sent_at?: string | null
          status?: string
          title?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth_key: string
          created_at: string
          device_label: string | null
          endpoint: string
          id: string
          last_seen_at: string
          p256dh_key: string
          revoked_at: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth_key: string
          created_at?: string
          device_label?: string | null
          endpoint: string
          id?: string
          last_seen_at?: string
          p256dh_key: string
          revoked_at?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth_key?: string
          created_at?: string
          device_label?: string | null
          endpoint?: string
          id?: string
          last_seen_at?: string
          p256dh_key?: string
          revoked_at?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      quest_chains: {
        Row: {
          completion_badge_id: string
          completion_gems: number
          completion_xp_bonus: number
          created_at: string
          description: string
          featured: boolean
          id: string
          perma_factor: string
          title: string
          total_steps: number
          unlock_level: number
        }
        ComputedFields: never
        Insert: {
          completion_badge_id: string
          completion_gems?: number
          completion_xp_bonus?: number
          created_at?: string
          description: string
          featured?: boolean
          id: string
          perma_factor: string
          title: string
          total_steps: number
          unlock_level?: number
        }
        Update: {
          completion_badge_id?: string
          completion_gems?: number
          completion_xp_bonus?: number
          created_at?: string
          description?: string
          featured?: boolean
          id?: string
          perma_factor?: string
          title?: string
          total_steps?: number
          unlock_level?: number
        }
        Relationships: []
      }
      quest_steps: {
        Row: {
          chain_id: string
          completion_condition: NonNullable<Json>
          description: string
          id: string
          narrative_reveal: string
          requires_evidence: boolean
          requires_reflection: boolean
          requires_social: boolean
          step_number: number
          title: string
          xp_reward: number
        }
        ComputedFields: never
        Insert: {
          chain_id: string
          completion_condition?: NonNullable<Json>
          description: string
          id: string
          narrative_reveal?: string
          requires_evidence?: boolean
          requires_reflection?: boolean
          requires_social?: boolean
          step_number: number
          title: string
          xp_reward?: number
        }
        Update: {
          chain_id?: string
          completion_condition?: NonNullable<Json>
          description?: string
          id?: string
          narrative_reveal?: string
          requires_evidence?: boolean
          requires_reflection?: boolean
          requires_social?: boolean
          step_number?: number
          title?: string
          xp_reward?: number
        }
        Relationships: [
          {
            foreignKeyName: "quest_steps_chain_id_fkey"
            columns: ["chain_id"]
            isOneToOne: false
            referencedRelation: "quest_chains"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_item_bank: {
        Row: {
          avg_response_time_ms: number | null
          correct_index: number
          created_at: string
          difficulty_tier: string
          explanation: string
          id: string
          options: NonNullable<Json>
          perma_factor: string
          pseudo_difficulty: number
          question_text: string
          scientific_source: string | null
          times_correct: number
          times_presented: number
        }
        ComputedFields: never
        Insert: {
          avg_response_time_ms?: number | null
          correct_index?: number
          created_at?: string
          difficulty_tier?: string
          explanation?: string
          id: string
          options?: NonNullable<Json>
          perma_factor: string
          pseudo_difficulty?: number
          question_text: string
          scientific_source?: string | null
          times_correct?: number
          times_presented?: number
        }
        Update: {
          avg_response_time_ms?: number | null
          correct_index?: number
          created_at?: string
          difficulty_tier?: string
          explanation?: string
          id?: string
          options?: NonNullable<Json>
          perma_factor?: string
          pseudo_difficulty?: number
          question_text?: string
          scientific_source?: string | null
          times_correct?: number
          times_presented?: number
        }
        Relationships: []
      }
      quiz_responses: {
        Row: {
          correct: boolean
          id: string
          item_id: string
          responded_at: string
          response_time_ms: number | null
          selected_index: number
          session_id: string
          theta_after: number | null
          theta_before: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          correct?: boolean
          id?: string
          item_id: string
          responded_at?: string
          response_time_ms?: number | null
          selected_index: number
          session_id: string
          theta_after?: number | null
          theta_before?: number | null
          user_id: string
        }
        Update: {
          correct?: boolean
          id?: string
          item_id?: string
          responded_at?: string
          response_time_ms?: number | null
          selected_index?: number
          session_id?: string
          theta_after?: number | null
          theta_before?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_responses_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "quiz_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_sessions: {
        Row: {
          completed_at: string | null
          id: string
          items_correct: number
          items_presented: number
          perma_factor: string | null
          session_type: string
          started_at: string
          theta_end: number | null
          theta_start: number
          user_id: string
          xp_earned: number
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          id?: string
          items_correct?: number
          items_presented?: number
          perma_factor?: string | null
          session_type?: string
          started_at?: string
          theta_end?: number | null
          theta_start?: number
          user_id: string
          xp_earned?: number
        }
        Update: {
          completed_at?: string | null
          id?: string
          items_correct?: number
          items_presented?: number
          perma_factor?: string | null
          session_type?: string
          started_at?: string
          theta_end?: number | null
          theta_start?: number
          user_id?: string
          xp_earned?: number
        }
        Relationships: []
      }
      radar_email_queue: {
        Row: {
          created_at: string
          id: string
          lead_id: string
          payload: NonNullable<Json>
          send_at: string
          sent_at: string | null
          status: string
          template: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lead_id: string
          payload?: NonNullable<Json>
          send_at: string
          sent_at?: string | null
          status?: string
          template: string
        }
        Update: {
          created_at?: string
          id?: string
          lead_id?: string
          payload?: NonNullable<Json>
          send_at?: string
          sent_at?: string | null
          status?: string
          template?: string
        }
        Relationships: [
          {
            foreignKeyName: "radar_email_queue_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "radar_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      radar_leads: {
        Row: {
          answers: NonNullable<Json>
          contact_name: string
          converted_at: string | null
          created_at: string
          email: string
          id: string
          ip_hash: string | null
          maturity_level: number
          school_name: string
          score_breakdown: NonNullable<Json>
          staff_count: number
          user_agent: string | null
          utm: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          answers: NonNullable<Json>
          contact_name: string
          converted_at?: string | null
          created_at?: string
          email: string
          id?: string
          ip_hash?: string | null
          maturity_level: number
          school_name: string
          score_breakdown: NonNullable<Json>
          staff_count: number
          user_agent?: string | null
          utm?: NonNullable<Json>
        }
        Update: {
          answers?: NonNullable<Json>
          contact_name?: string
          converted_at?: string | null
          created_at?: string
          email?: string
          id?: string
          ip_hash?: string | null
          maturity_level?: number
          school_name?: string
          score_breakdown?: NonNullable<Json>
          staff_count?: number
          user_agent?: string | null
          utm?: NonNullable<Json>
        }
        Relationships: []
      }
      radar_rate_limits: {
        Row: {
          action: string
          created_at: string
          id: string
          ip_hash: string
        }
        ComputedFields: never
        Insert: {
          action?: string
          created_at?: string
          id?: string
          ip_hash: string
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          ip_hash?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          clicked_at: string
          converted_at: string | null
          id: string
          referred_id: string | null
          referrer_id: string
          share_type: string
          xp_credited: number | null
        }
        ComputedFields: never
        Insert: {
          clicked_at?: string
          converted_at?: string | null
          id?: string
          referred_id?: string | null
          referrer_id: string
          share_type?: string
          xp_credited?: number | null
        }
        Update: {
          clicked_at?: string
          converted_at?: string | null
          id?: string
          referred_id?: string | null
          referrer_id?: string
          share_type?: string
          xp_credited?: number | null
        }
        Relationships: []
      }
      risk_intervention_log: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          id: string
          intervention_payload: Json | null
          intervention_type: string
          prediction_id: string | null
          triggered_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          id?: string
          intervention_payload?: Json | null
          intervention_type: string
          prediction_id?: string | null
          triggered_at?: string
          user_id: string
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          id?: string
          intervention_payload?: Json | null
          intervention_type?: string
          prediction_id?: string | null
          triggered_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "risk_intervention_log_prediction_id_fkey"
            columns: ["prediction_id"]
            isOneToOne: false
            referencedRelation: "risk_predictions"
            referencedColumns: ["id"]
          },
        ]
      }
      risk_predictions: {
        Row: {
          computed_at: string
          expires_at: string
          id: string
          model_version: string
          recommendations: NonNullable<Json>
          risk_score: number
          risk_tier: string
          school_id: string | null
          signals: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          computed_at?: string
          expires_at?: string
          id?: string
          model_version?: string
          recommendations?: NonNullable<Json>
          risk_score: number
          risk_tier: string
          school_id?: string | null
          signals?: NonNullable<Json>
          user_id: string
        }
        Update: {
          computed_at?: string
          expires_at?: string
          id?: string
          model_version?: string
          recommendations?: NonNullable<Json>
          risk_score?: number
          risk_tier?: string
          school_id?: string | null
          signals?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      saml_configurations: {
        Row: {
          attribute_mapping: NonNullable<Json>
          certificate: string
          created_at: string
          created_by: string
          enabled: boolean
          entity_id: string
          id: string
          provider: string
          school_id: string
          sso_url: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attribute_mapping?: NonNullable<Json>
          certificate: string
          created_at?: string
          created_by: string
          enabled?: boolean
          entity_id: string
          id?: string
          provider: string
          school_id: string
          sso_url: string
          updated_at?: string
        }
        Update: {
          attribute_mapping?: NonNullable<Json>
          certificate?: string
          created_at?: string
          created_by?: string
          enabled?: boolean
          entity_id?: string
          id?: string
          provider?: string
          school_id?: string
          sso_url?: string
          updated_at?: string
        }
        Relationships: []
      }
      school_health_scores: {
        Row: {
          activation_pct: number | null
          churn_risk: string | null
          computed_at: string
          dau_7d: number | null
          diagnostics_pct: number | null
          id: string
          mau: number | null
          missions_30d: number | null
          risk_reasons: Json | null
          school_id: string
          score: number
          streak_avg: number | null
          total_users: number | null
        }
        ComputedFields: never
        Insert: {
          activation_pct?: number | null
          churn_risk?: string | null
          computed_at?: string
          dau_7d?: number | null
          diagnostics_pct?: number | null
          id?: string
          mau?: number | null
          missions_30d?: number | null
          risk_reasons?: Json | null
          school_id: string
          score?: number
          streak_avg?: number | null
          total_users?: number | null
        }
        Update: {
          activation_pct?: number | null
          churn_risk?: string | null
          computed_at?: string
          dau_7d?: number | null
          diagnostics_pct?: number | null
          id?: string
          mau?: number | null
          missions_30d?: number | null
          risk_reasons?: Json | null
          school_id?: string
          score?: number
          streak_avg?: number | null
          total_users?: number | null
        }
        Relationships: []
      }
      school_nodes: {
        Row: {
          certification_level: string | null
          city: string | null
          created_at: string
          id: string
          inep_code: string | null
          logo_url: string | null
          node_motto: string | null
          node_name: string
          org_id: string | null
          primary_color: string | null
          ra_code: string | null
          ra_name: string | null
          school_id: string
          state: string | null
          total_xp: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          certification_level?: string | null
          city?: string | null
          created_at?: string
          id?: string
          inep_code?: string | null
          logo_url?: string | null
          node_motto?: string | null
          node_name: string
          org_id?: string | null
          primary_color?: string | null
          ra_code?: string | null
          ra_name?: string | null
          school_id: string
          state?: string | null
          total_xp?: number
          updated_at?: string
        }
        Update: {
          certification_level?: string | null
          city?: string | null
          created_at?: string
          id?: string
          inep_code?: string | null
          logo_url?: string | null
          node_motto?: string | null
          node_name?: string
          org_id?: string | null
          primary_color?: string | null
          ra_code?: string | null
          ra_name?: string | null
          school_id?: string
          state?: string | null
          total_xp?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "school_nodes_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      season_checkpoints: {
        Row: {
          checkpoint_type: string
          created_at: string
          criteria_json: Json | null
          description: string | null
          id: string
          phase: string
          reached: boolean | null
          reached_at: string | null
          reached_by: string | null
          school_id: string
          season_id: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          checkpoint_type?: string
          created_at?: string
          criteria_json?: Json | null
          description?: string | null
          id?: string
          phase: string
          reached?: boolean | null
          reached_at?: string | null
          reached_by?: string | null
          school_id: string
          season_id?: string | null
          title: string
        }
        Update: {
          checkpoint_type?: string
          created_at?: string
          criteria_json?: Json | null
          description?: string | null
          id?: string
          phase?: string
          reached?: boolean | null
          reached_at?: string | null
          reached_by?: string | null
          school_id?: string
          season_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "season_checkpoints_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      season_phase_progress: {
        Row: {
          advanced_at: string | null
          advanced_by: string | null
          can_advance_to_educar: boolean | null
          created_at: string | null
          current_phase: string
          id: string
          school_id: string
          season_id: string | null
          student_completion_rate: number | null
          teacher_completion_rate: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          advanced_at?: string | null
          advanced_by?: string | null
          can_advance_to_educar?: boolean | null
          created_at?: string | null
          current_phase?: string
          id?: string
          school_id: string
          season_id?: string | null
          student_completion_rate?: number | null
          teacher_completion_rate?: number | null
          updated_at?: string | null
        }
        Update: {
          advanced_at?: string | null
          advanced_by?: string | null
          can_advance_to_educar?: boolean | null
          created_at?: string | null
          current_phase?: string
          id?: string
          school_id?: string
          season_id?: string | null
          student_completion_rate?: number | null
          teacher_completion_rate?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "season_phase_progress_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      season_readiness_snapshots: {
        Row: {
          computed_at: string
          computed_by: string | null
          id: string
          phase: string
          readiness_score: number | null
          school_id: string
          season_id: string | null
          snapshot_data: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          computed_at?: string
          computed_by?: string | null
          id?: string
          phase: string
          readiness_score?: number | null
          school_id: string
          season_id?: string | null
          snapshot_data?: NonNullable<Json>
        }
        Update: {
          computed_at?: string
          computed_by?: string | null
          id?: string
          phase?: string
          readiness_score?: number | null
          school_id?: string
          season_id?: string | null
          snapshot_data?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "season_readiness_snapshots_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      season_tasks: {
        Row: {
          assigned_role: string | null
          chapter_number: number | null
          completed_at: string | null
          completed_by: string | null
          created_at: string
          description: string | null
          due_date: string | null
          evidence_required: boolean | null
          id: string
          phase: string
          school_id: string
          season_id: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_role?: string | null
          chapter_number?: number | null
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          evidence_required?: boolean | null
          id?: string
          phase?: string
          school_id: string
          season_id?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          assigned_role?: string | null
          chapter_number?: number | null
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          evidence_required?: boolean | null
          id?: string
          phase?: string
          school_id?: string
          season_id?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "season_tasks_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      seasons: {
        Row: {
          antagonist: string | null
          chapter_number: number
          chapter_title: string | null
          created_at: string
          description: string | null
          end_date: string
          id: string
          is_active: boolean
          name: string
          phase: Database["public"]["Enums"]["season_phase"]
          start_date: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          antagonist?: string | null
          chapter_number?: number
          chapter_title?: string | null
          created_at?: string
          description?: string | null
          end_date: string
          id?: string
          is_active?: boolean
          name: string
          phase?: Database["public"]["Enums"]["season_phase"]
          start_date: string
          updated_at?: string
        }
        Update: {
          antagonist?: string | null
          chapter_number?: number
          chapter_title?: string | null
          created_at?: string
          description?: string | null
          end_date?: string
          id?: string
          is_active?: boolean
          name?: string
          phase?: Database["public"]["Enums"]["season_phase"]
          start_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      sentiment_analysis_log: {
        Row: {
          check_in_id: string
          emotion_distribution: Json | null
          emotion_primary: string | null
          id: string
          model_used: string
          processed_at: string
          raw_text: string | null
          sentiment_score: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          check_in_id: string
          emotion_distribution?: Json | null
          emotion_primary?: string | null
          id?: string
          model_used?: string
          processed_at?: string
          raw_text?: string | null
          sentiment_score?: number | null
          user_id: string
        }
        Update: {
          check_in_id?: string
          emotion_distribution?: Json | null
          emotion_primary?: string | null
          id?: string
          model_used?: string
          processed_at?: string
          raw_text?: string | null
          sentiment_score?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sentiment_analysis_log_check_in_id_fkey"
            columns: ["check_in_id"]
            isOneToOne: false
            referencedRelation: "check_ins"
            referencedColumns: ["id"]
          },
        ]
      }
      sm2_cards: {
        Row: {
          accumulated_off_days: number
          card_id: string
          card_type: string
          created_at: string
          easiness_factor: number
          id: string
          interval_days: number
          last_quality: number | null
          next_review_date: string
          perma_factor: string | null
          repetition_count: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accumulated_off_days?: number
          card_id: string
          card_type?: string
          created_at?: string
          easiness_factor?: number
          id?: string
          interval_days?: number
          last_quality?: number | null
          next_review_date?: string
          perma_factor?: string | null
          repetition_count?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          accumulated_off_days?: number
          card_id?: string
          card_type?: string
          created_at?: string
          easiness_factor?: number
          id?: string
          interval_days?: number
          last_quality?: number | null
          next_review_date?: string
          perma_factor?: string | null
          repetition_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      sm2_reviews: {
        Row: {
          card_id: string
          ef_after: number | null
          ef_before: number | null
          id: string
          interval_assigned: number
          quality: number
          response_time_ms: number | null
          reviewed_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          card_id: string
          ef_after?: number | null
          ef_before?: number | null
          id?: string
          interval_assigned: number
          quality: number
          response_time_ms?: number | null
          reviewed_at?: string
          user_id: string
        }
        Update: {
          card_id?: string
          ef_after?: number | null
          ef_before?: number | null
          id?: string
          interval_assigned?: number
          quality?: number
          response_time_ms?: number | null
          reviewed_at?: string
          user_id?: string
        }
        Relationships: []
      }
      social_gifts: {
        Row: {
          coins_cost: number
          gift_type: string
          id: string
          message: string | null
          read_at: string | null
          recipient_id: string
          sender_id: string
          sent_at: string
          xp_granted: number
        }
        ComputedFields: never
        Insert: {
          coins_cost?: number
          gift_type?: string
          id?: string
          message?: string | null
          read_at?: string | null
          recipient_id: string
          sender_id: string
          sent_at?: string
          xp_granted?: number
        }
        Update: {
          coins_cost?: number
          gift_type?: string
          id?: string
          message?: string | null
          read_at?: string | null
          recipient_id?: string
          sender_id?: string
          sent_at?: string
          xp_granted?: number
        }
        Relationships: []
      }
      store_catalog: {
        Row: {
          item_id: string
          price: number
        }
        ComputedFields: never
        Insert: {
          item_id: string
          price: number
        }
        Update: {
          item_id?: string
          price?: number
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
        ComputedFields: never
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
      stories: {
        Row: {
          background_color: string | null
          caption: string | null
          created_at: string
          duration_ms: number | null
          expires_at: string
          id: string
          is_archived: boolean
          media_type: string
          media_url: string | null
          reactions_count: number
          school_id: string | null
          user_id: string
          views_count: number
        }
        ComputedFields: never
        Insert: {
          background_color?: string | null
          caption?: string | null
          created_at?: string
          duration_ms?: number | null
          expires_at?: string
          id?: string
          is_archived?: boolean
          media_type: string
          media_url?: string | null
          reactions_count?: number
          school_id?: string | null
          user_id: string
          views_count?: number
        }
        Update: {
          background_color?: string | null
          caption?: string | null
          created_at?: string
          duration_ms?: number | null
          expires_at?: string
          id?: string
          is_archived?: boolean
          media_type?: string
          media_url?: string | null
          reactions_count?: number
          school_id?: string | null
          user_id?: string
          views_count?: number
        }
        Relationships: []
      }
      story_reactions: {
        Row: {
          created_at: string
          id: string
          reaction_type: string
          story_id: string
          user_id: string
          xp_awarded: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          reaction_type: string
          story_id: string
          user_id: string
          xp_awarded?: number
        }
        Update: {
          created_at?: string
          id?: string
          reaction_type?: string
          story_id?: string
          user_id?: string
          xp_awarded?: number
        }
        Relationships: [
          {
            foreignKeyName: "story_reactions_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      story_views: {
        Row: {
          id: string
          story_id: string
          viewed_at: string
          viewer_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          story_id: string
          viewed_at?: string
          viewer_id: string
        }
        Update: {
          id?: string
          story_id?: string
          viewed_at?: string
          viewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_views_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      streak_repairs: {
        Row: {
          coins_spent: number
          id: string
          month_year: string
          repaired_at: string
          streak_restored_to: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          coins_spent: number
          id?: string
          month_year?: string
          repaired_at?: string
          streak_restored_to: number
          user_id: string
        }
        Update: {
          coins_spent?: number
          id?: string
          month_year?: string
          repaired_at?: string
          streak_restored_to?: number
          user_id?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          activated_at: string | null
          asaas_customer_id: string | null
          asaas_subscription_id: string | null
          billing_cnpj: string | null
          billing_name: string | null
          cancel_at_period_end: boolean
          contract_ref: string | null
          contract_type: string
          created_at: string
          current_period_end: string
          current_period_start: string
          id: string
          invoice_email: string | null
          mp_payment_id: string | null
          mp_preference_id: string | null
          mp_status: string | null
          org_id: string | null
          plan: Database["public"]["Enums"]["subscription_plan"]
          school_id: string
          seats_included: number
          seats_used: number
          status: string
          trial_ends_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          asaas_customer_id?: string | null
          asaas_subscription_id?: string | null
          billing_cnpj?: string | null
          billing_name?: string | null
          cancel_at_period_end?: boolean
          contract_ref?: string | null
          contract_type?: string
          created_at?: string
          current_period_end?: string
          current_period_start?: string
          id?: string
          invoice_email?: string | null
          mp_payment_id?: string | null
          mp_preference_id?: string | null
          mp_status?: string | null
          org_id?: string | null
          plan?: Database["public"]["Enums"]["subscription_plan"]
          school_id: string
          seats_included?: number
          seats_used?: number
          status?: string
          trial_ends_at?: string | null
          updated_at?: string
        }
        Update: {
          activated_at?: string | null
          asaas_customer_id?: string | null
          asaas_subscription_id?: string | null
          billing_cnpj?: string | null
          billing_name?: string | null
          cancel_at_period_end?: boolean
          contract_ref?: string | null
          contract_type?: string
          created_at?: string
          current_period_end?: string
          current_period_start?: string
          id?: string
          invoice_email?: string | null
          mp_payment_id?: string | null
          mp_preference_id?: string | null
          mp_status?: string | null
          org_id?: string | null
          plan?: Database["public"]["Enums"]["subscription_plan"]
          school_id?: string
          seats_included?: number
          seats_used?: number
          status?: string
          trial_ends_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: true
            referencedRelation: "school_nodes"
            referencedColumns: ["school_id"]
          },
        ]
      }
      tenant_branding: {
        Row: {
          accent_hsl: string
          background_hsl: string
          created_at: string
          custom_css: string | null
          custom_domain: string | null
          display_name: string
          email_from: string | null
          favicon_url: string | null
          font_body: string | null
          font_display: string | null
          foreground_hsl: string
          id: string
          is_active: boolean
          logo_url: string | null
          primary_hsl: string
          school_id: string
          secondary_hsl: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accent_hsl?: string
          background_hsl?: string
          created_at?: string
          custom_css?: string | null
          custom_domain?: string | null
          display_name: string
          email_from?: string | null
          favicon_url?: string | null
          font_body?: string | null
          font_display?: string | null
          foreground_hsl?: string
          id?: string
          is_active?: boolean
          logo_url?: string | null
          primary_hsl?: string
          school_id: string
          secondary_hsl?: string
          updated_at?: string
        }
        Update: {
          accent_hsl?: string
          background_hsl?: string
          created_at?: string
          custom_css?: string | null
          custom_domain?: string | null
          display_name?: string
          email_from?: string | null
          favicon_url?: string | null
          font_body?: string | null
          font_display?: string | null
          foreground_hsl?: string
          id?: string
          is_active?: boolean
          logo_url?: string | null
          primary_hsl?: string
          school_id?: string
          secondary_hsl?: string
          updated_at?: string
        }
        Relationships: []
      }
      territory_partners: {
        Row: {
          address: string | null
          collaboration_types: string[] | null
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          created_by: string
          description: string | null
          events_participated: number | null
          expertise_areas: string[] | null
          id: string
          name: string
          partner_type: string | null
          partnership_date: string | null
          ra_code: string | null
          ra_name: string | null
          school_id: string
          status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          collaboration_types?: string[] | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          events_participated?: number | null
          expertise_areas?: string[] | null
          id?: string
          name: string
          partner_type?: string | null
          partnership_date?: string | null
          ra_code?: string | null
          ra_name?: string | null
          school_id: string
          status?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          collaboration_types?: string[] | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          events_participated?: number | null
          expertise_areas?: string[] | null
          id?: string
          name?: string
          partner_type?: string | null
          partnership_date?: string | null
          ra_code?: string | null
          ra_name?: string | null
          school_id?: string
          status?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      tournament_brackets: {
        Row: {
          completed_at: string | null
          id: string
          match_number: number
          participant_a: string | null
          participant_b: string | null
          round: number
          scheduled_at: string | null
          score_a: number | null
          score_b: number | null
          tournament_id: string
          winner_id: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          id?: string
          match_number: number
          participant_a?: string | null
          participant_b?: string | null
          round: number
          scheduled_at?: string | null
          score_a?: number | null
          score_b?: number | null
          tournament_id: string
          winner_id?: string | null
        }
        Update: {
          completed_at?: string | null
          id?: string
          match_number?: number
          participant_a?: string | null
          participant_b?: string | null
          round?: number
          scheduled_at?: string | null
          score_a?: number | null
          score_b?: number | null
          tournament_id?: string
          winner_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tournament_brackets_participant_a_fkey"
            columns: ["participant_a"]
            isOneToOne: false
            referencedRelation: "tournament_participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_brackets_participant_b_fkey"
            columns: ["participant_b"]
            isOneToOne: false
            referencedRelation: "tournament_participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_brackets_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_brackets_winner_id_fkey"
            columns: ["winner_id"]
            isOneToOne: false
            referencedRelation: "tournament_participants"
            referencedColumns: ["id"]
          },
        ]
      }
      tournament_participants: {
        Row: {
          id: string
          registered_at: string
          school_id: string
          seed: number | null
          team_id: string | null
          tournament_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          registered_at?: string
          school_id: string
          seed?: number | null
          team_id?: string | null
          tournament_id: string
        }
        Update: {
          id?: string
          registered_at?: string
          school_id?: string
          seed?: number | null
          team_id?: string | null
          tournament_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tournament_participants_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "class_teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_participants_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      tournament_results: {
        Row: {
          awarded_at: string
          badges_earned: string[] | null
          final_rank: number
          id: string
          participant_id: string
          total_xp_earned: number
          tournament_id: string
        }
        ComputedFields: never
        Insert: {
          awarded_at?: string
          badges_earned?: string[] | null
          final_rank: number
          id?: string
          participant_id: string
          total_xp_earned?: number
          tournament_id: string
        }
        Update: {
          awarded_at?: string
          badges_earned?: string[] | null
          final_rank?: number
          id?: string
          participant_id?: string
          total_xp_earned?: number
          tournament_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tournament_results_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "tournament_participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_results_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      tournaments: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          ends_at: string
          format: string
          id: string
          max_participants: number
          name: string
          prize_pool: NonNullable<Json>
          registration_closes_at: string
          starts_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          ends_at: string
          format?: string
          id?: string
          max_participants?: number
          name: string
          prize_pool?: NonNullable<Json>
          registration_closes_at: string
          starts_at: string
          status?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          ends_at?: string
          format?: string
          id?: string
          max_participants?: number
          name?: string
          prize_pool?: NonNullable<Json>
          registration_closes_at?: string
          starts_at?: string
          status?: string
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          color_blind_mode: string | null
          created_at: string
          high_contrast: boolean
          id: string
          large_text: boolean
          notification_enabled: boolean
          preferred_check_in_time: string | null
          privacy_mode: boolean
          reading_mode: boolean
          reduced_motion: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color_blind_mode?: string | null
          created_at?: string
          high_contrast?: boolean
          id?: string
          large_text?: boolean
          notification_enabled?: boolean
          preferred_check_in_time?: string | null
          privacy_mode?: boolean
          reading_mode?: boolean
          reduced_motion?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          color_blind_mode?: string | null
          created_at?: string
          high_contrast?: boolean
          id?: string
          large_text?: boolean
          notification_enabled?: boolean
          preferred_check_in_time?: string | null
          privacy_mode?: boolean
          reading_mode?: boolean
          reduced_motion?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_quest_progress: {
        Row: {
          chain_id: string
          completed_at: string | null
          completed_steps: NonNullable<Json>
          current_step: number
          id: string
          started_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chain_id: string
          completed_at?: string | null
          completed_steps?: NonNullable<Json>
          current_step?: number
          id?: string
          started_at?: string
          user_id: string
        }
        Update: {
          chain_id?: string
          completed_at?: string | null
          completed_steps?: NonNullable<Json>
          current_step?: number
          id?: string
          started_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_quest_progress_chain_id_fkey"
            columns: ["chain_id"]
            isOneToOne: false
            referencedRelation: "quest_chains"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          granted_at: string
          granted_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
      verifiable_credentials: {
        Row: {
          achievement_criteria: string | null
          achievement_description: string | null
          achievement_id: string
          achievement_name: string
          created_at: string
          credential_subject: NonNullable<Json>
          credential_type: string
          evidence_refs: Json | null
          expires_at: string | null
          id: string
          issued_at: string
          issuer_id: string
          issuer_name: string
          open_badge_v3_json: Json | null
          proof_jwt: string
          proof_type: string
          public_consent: boolean
          public_share_id: string | null
          school_id: string | null
          status: string
          subject_user_id: string
          vc_json: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          achievement_criteria?: string | null
          achievement_description?: string | null
          achievement_id: string
          achievement_name: string
          created_at?: string
          credential_subject: NonNullable<Json>
          credential_type: string
          evidence_refs?: Json | null
          expires_at?: string | null
          id?: string
          issued_at?: string
          issuer_id?: string
          issuer_name?: string
          open_badge_v3_json?: Json | null
          proof_jwt: string
          proof_type?: string
          public_consent?: boolean
          public_share_id?: string | null
          school_id?: string | null
          status?: string
          subject_user_id: string
          vc_json: NonNullable<Json>
        }
        Update: {
          achievement_criteria?: string | null
          achievement_description?: string | null
          achievement_id?: string
          achievement_name?: string
          created_at?: string
          credential_subject?: NonNullable<Json>
          credential_type?: string
          evidence_refs?: Json | null
          expires_at?: string | null
          id?: string
          issued_at?: string
          issuer_id?: string
          issuer_name?: string
          open_badge_v3_json?: Json | null
          proof_jwt?: string
          proof_type?: string
          public_consent?: boolean
          public_share_id?: string | null
          school_id?: string | null
          status?: string
          subject_user_id?: string
          vc_json?: NonNullable<Json>
        }
        Relationships: []
      }
      weekly_rewards: {
        Row: {
          coins_awarded: number
          created_at: string
          id: string
          rank: number
          user_id: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          coins_awarded?: number
          created_at?: string
          id?: string
          rank: number
          user_id: string
          week_start: string
        }
        Update: {
          coins_awarded?: number
          created_at?: string
          id?: string
          rank?: number
          user_id?: string
          week_start?: string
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
        ComputedFields: never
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
      wwp_action_log: {
        Row: {
          action_text: string
          created_at: string
          driver_slug: string
          evidence_url: string | null
          id: string
          reflection: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_text: string
          created_at?: string
          driver_slug: string
          evidence_url?: string | null
          id?: string
          reflection?: string | null
          user_id: string
        }
        Update: {
          action_text?: string
          created_at?: string
          driver_slug?: string
          evidence_url?: string | null
          id?: string
          reflection?: string | null
          user_id?: string
        }
        Relationships: []
      }
      wwp_badges_earned: {
        Row: {
          badge_id: string
          earned_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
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
      wwp_chatbot_sessions: {
        Row: {
          created_at: string
          driver_slug: string
          id: string
          messages: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          driver_slug?: string
          id?: string
          messages?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          driver_slug?: string
          id?: string
          messages?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wwp_dynamic_progress: {
        Row: {
          attempts: number
          completed_at: string | null
          driver_slug: string
          dynamic_id: string
          id: string
          metadata: Json | null
          score: number | null
          started_at: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          completed_at?: string | null
          driver_slug: string
          dynamic_id: string
          id?: string
          metadata?: Json | null
          score?: number | null
          started_at?: string
          status?: string
          user_id: string
        }
        Update: {
          attempts?: number
          completed_at?: string | null
          driver_slug?: string
          dynamic_id?: string
          id?: string
          metadata?: Json | null
          score?: number | null
          started_at?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      wwp_explain_why_views: {
        Row: {
          concept_id: string
          driver_slug: string | null
          id: string
          user_id: string
          viewed_at: string
        }
        ComputedFields: never
        Insert: {
          concept_id: string
          driver_slug?: string | null
          id?: string
          user_id: string
          viewed_at?: string
        }
        Update: {
          concept_id?: string
          driver_slug?: string | null
          id?: string
          user_id?: string
          viewed_at?: string
        }
        Relationships: []
      }
      wwp_ift_transactions: {
        Row: {
          action_id: string
          created_at: string
          driver_slug: string | null
          id: string
          ift_delta: number
          metadata: Json | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_id: string
          created_at?: string
          driver_slug?: string | null
          id?: string
          ift_delta: number
          metadata?: Json | null
          user_id: string
        }
        Update: {
          action_id?: string
          created_at?: string
          driver_slug?: string | null
          id?: string
          ift_delta?: number
          metadata?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      wwp_ift_wallet: {
        Row: {
          ift_balance: number
          level: number
          total_xp: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ift_balance?: number
          level?: number
          total_xp?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          ift_balance?: number
          level?: number
          total_xp?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wwp_pdf_history: {
        Row: {
          created_at: string
          driver_slug: string
          id: string
          payload: NonNullable<Json>
          pdf_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          driver_slug: string
          id?: string
          payload?: NonNullable<Json>
          pdf_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          driver_slug?: string
          id?: string
          payload?: NonNullable<Json>
          pdf_type?: string
          user_id?: string
        }
        Relationships: []
      }
      wwp_streaks: {
        Row: {
          current_streak: number
          grace_days_left: number
          last_action_date: string | null
          longest_streak: number
          opt_in: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          current_streak?: number
          grace_days_left?: number
          last_action_date?: string | null
          longest_streak?: number
          opt_in?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          current_streak?: number
          grace_days_left?: number
          last_action_date?: string | null
          longest_streak?: number
          opt_in?: boolean
          updated_at?: string
          user_id?: string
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
        ComputedFields: never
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
      guardian_consents_safe: {
        Row: {
          consented_at: string | null
          created_at: string | null
          guardian_cpf_hash: string | null
          guardian_email: string | null
          guardian_name: string | null
          id: string | null
          minor_user_id: string | null
          relationship: string | null
          token_expires_at: string | null
        }
        ComputedFields: never
        Insert: {
          consented_at?: string | null
          created_at?: string | null
          guardian_cpf_hash?: string | null
          guardian_email?: string | null
          guardian_name?: string | null
          id?: string | null
          minor_user_id?: string | null
          relationship?: string | null
          token_expires_at?: string | null
        }
        Update: {
          consented_at?: string | null
          created_at?: string | null
          guardian_cpf_hash?: string | null
          guardian_email?: string | null
          guardian_name?: string | null
          id?: string | null
          minor_user_id?: string | null
          relationship?: string | null
          token_expires_at?: string | null
        }
        Relationships: []
      }
      turma_perma_aggregated: {
        Row: {
          avg_a: number | null
          avg_e: number | null
          avg_m: number | null
          avg_overall: number | null
          avg_p: number | null
          avg_r: number | null
          avg_v: number | null
          class_id: string | null
          respondentes: number | null
          school_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      _apply_client_xp: {
        Args: { _amount: number; _uid: string }
        Returns: undefined
      }
      _copsoq_aggregate_school: {
        Args: { p_school_id: string }
        Returns: string
      }
      _is_end_user_write: { Args: Record<PropertyKey, never>; Returns: boolean }
      _rpc_assert: { Args: { _ok: boolean }; Returns: boolean }
      _rpc_can_access_school: { Args: { _school: string }; Returns: boolean }
      _rpc_can_access_user: { Args: { _target: string }; Returns: boolean }
      _rpc_is_service: { Args: Record<PropertyKey, never>; Returns: boolean }
      activate_subscription_from_mp: {
        Args: {
          p_external_reference: string
          p_mp_payment_id: string
          p_mp_status: string
        }
        Returns: Json
      }
      award_badge_if_not_exists: {
        Args: { p_badge_id: string; p_user_id: string }
        Returns: undefined
      }
      award_wwp_ift: {
        Args: {
          p_action_id: string
          p_daily_cap: number
          p_driver_slug: string
          p_ift_delta: number
          p_metadata?: Json
        }
        Returns: Json
      }
      bulk_create_invites: {
        Args: {
          p_emails: string[]
          p_note?: string
          p_role?: string
          p_school_id: string
        }
        Returns: Json
      }
      calculate_completion_rates: {
        Args: { p_school_id: string; p_season_id: string }
        Returns: undefined
      }
      check_ai_rate_limit: {
        Args: { p_plan_id?: string; p_user_id: string }
        Returns: Json
      }
      check_feature_access: {
        Args: { p_feature_key: string; p_school_id: string }
        Returns: Json
      }
      claim_daily_login_bonus: { Args: { p_user_id: string }; Returns: Json }
      cleanup_expired_stories: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      cleanup_old_public_rate_limits: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      compute_league_season_results: {
        Args: { p_season_id: string }
        Returns: Json
      }
      compute_school_cert_snapshot: {
        Args: { p_school_id: string; p_season_id: string }
        Returns: Json
      }
      compute_school_health_score: {
        Args: { p_school_id: string }
        Returns: Json
      }
      compute_student_risk_score: { Args: { p_user_id: string }; Returns: Json }
      consume_invite_token: {
        Args: { p_token: string; p_user_id: string }
        Returns: Json
      }
      create_school_with_admin: {
        Args: {
          p_admin_user_id?: string
          p_city?: string
          p_inep_code?: string
          p_school_motto?: string
          p_school_name: string
          p_state?: string
        }
        Returns: Json
      }
      credit_referral: { Args: { p_referred_id: string }; Returns: undefined }
      deal_boss_damage: {
        Args: { p_action_type: string; p_battle_id: string; p_user_id: string }
        Returns: Json
      }
      distribute_weekly_rewards: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_ai_dynamics_breakdown: {
        Args: { p_days?: number }
        Returns: {
          avg_rating: number
          avg_response_ms: number
          dynamic_type: string
          flag_rate_pct: number
          safety_flags: number
          total: number
          validation_pass_pct: number
        }[]
      }
      get_ai_observatory_summary: { Args: { p_days?: number }; Returns: Json }
      get_ai_safety_timeline: {
        Args: { p_days?: number }
        Returns: {
          day_label: string
          flag_rate: number
          flags: number
          total: number
        }[]
      }
      get_audit_log_filtered: {
        Args: {
          p_action?: string
          p_from?: string
          p_limit?: number
          p_offset?: number
          p_to?: string
          p_user_id?: string
        }
        Returns: {
          action: string
          created_at: string
          id: string
          metadata: Json
          resource: string
          total_count: number
          user_id: string
          user_name: string
        }[]
      }
      get_class_dashboard_stats: {
        Args: { p_class_id: string }
        Returns: {
          avg_energy: number
          avg_mood: number
          avg_xp: number
          total_checkins: number
          total_members: number
          total_missions: number
          total_practices: number
        }[]
      }
      get_class_leaderboard: {
        Args: { p_class_id: string; p_limit?: number }
        Returns: {
          avatar_id: string
          name: string
          rank: number
          user_id: string
          xp_earned: number
        }[]
      }
      get_copsoq_aggregated_scores: {
        Args: { p_class_id?: string; p_min_n?: number; p_school_id: string }
        Returns: {
          avg_score: number
          factor: string
          max_score: number
          meets_min_n: boolean
          min_score: number
          respondents: number
          risk_level: string
          std_dev: number
        }[]
      }
      get_copsoq_participation: {
        Args: Record<PropertyKey, never>
        Returns: {
          responses_90d: number
          total_responses: number
          unique_respondents: number
        }[]
      }
      get_copsoq_risk_by_class: {
        Args: { p_min_n?: number; p_school_id?: string }
        Returns: {
          avg_risk: number
          class_id: string
          meets_min_n: boolean
          respondents: number
        }[]
      }
      get_copsoq_risk_by_school: {
        Args: { p_min_n?: number }
        Returns: {
          avg_risk: number
          meets_min_n: boolean
          respondents: number
          school_id: string
        }[]
      }
      get_copsoq_risk_distribution: {
        Args: { p_class_id?: string; p_min_n?: number; p_school_id?: string }
        Returns: {
          critical_count: number
          high_count: number
          last_updated: string
          low_count: number
          meets_min_n: boolean
          moderate_count: number
          total_responses: number
        }[]
      }
      get_copsoq_school_scores: {
        Args: { p_school_id: string }
        Returns: {
          avg_score: number
          factor: string
          max_score: number
          min_score: number
          respondents: number
          risk_level: string
          std_dev: number
        }[]
      }
      get_copsoq_staff_waves: {
        Args: { p_school_id?: string }
        Returns: {
          last_at: string
          respondents: number
          semester: string
          survey_id: string
        }[]
      }
      get_invite_for_intent: { Args: { p_reference: string }; Returns: Json }
      get_invite_school_name: { Args: { p_token: string }; Returns: string }
      get_network_dashboard_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          avg_mood: number
          total_missions: number
          total_practices: number
          total_schools: number
          total_teams: number
          total_users: number
          total_xp: number
        }[]
      }
      get_network_health_scores: {
        Args: Record<PropertyKey, never>
        Returns: {
          churn_risk: string
          dau_7d: number
          last_computed: string
          mau: number
          node_name: string
          school_id: string
          score: number
          total_users: number
        }[]
      }
      get_nr1_campaign_by_token: { Args: { p_token: string }; Returns: Json }
      get_nr1_campaign_raw_responses: {
        Args: { p_campaign_id: string }
        Returns: Json
      }
      get_nr1_campaign_results: {
        Args: { p_campaign_id: string }
        Returns: Json
      }
      get_nr1_summary_v1: { Args: { p_school_id: string }; Returns: Json }
      get_org_dashboard: { Args: { p_org_id: string }; Returns: Json }
      get_platform_diagnostic_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_public_credential: {
        Args: { p_credential_id: string }
        Returns: Json
      }
      get_school_dashboard_stats: {
        Args: { p_school_id: string }
        Returns: {
          avg_energy: number
          avg_mood: number
          certification_level: string
          total_members: number
          total_missions: number
          total_practices: number
          total_teams: number
          total_xp: number
        }[]
      }
      get_school_engagement_timeseries: {
        Args: { p_school_id: string; p_weeks?: number }
        Returns: {
          checkins: number
          missions: number
          week_label: string
          week_start: string
        }[]
      }
      get_school_leaderboard: {
        Args: { p_limit?: number; p_school_id: string }
        Returns: {
          avatar_id: string
          class_id: string
          name: string
          rank: number
          user_id: string
          xp_earned: number
        }[]
      }
      get_school_perma_averages: {
        Args: { p_school_id: string }
        Returns: {
          avg_score: number
          factor: string
          respondents: number
        }[]
      }
      get_school_role_distribution: {
        Args: { p_school_id: string }
        Returns: {
          count: number
          role: string
        }[]
      }
      get_school_seat_usage: { Args: { p_school_id: string }; Returns: Json }
      get_subscription_summary: { Args: { p_school_id: string }; Returns: Json }
      get_user_rank_details: { Args: { p_user_id: string }; Returns: Json }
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
      get_wellbeing_index_v1: {
        Args: {
          p_period_end?: string
          p_period_start?: string
          p_school_id: string
        }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      heartbeat_mission_presence: {
        Args: { p_mission_id: string; p_status?: string }
        Returns: undefined
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      lgpd_anonymize_user: { Args: { p_user_id: string }; Returns: Json }
      list_signup_schools: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          node_name: string
          school_id: string
        }[]
      }
      map_app_role_to_team_member_role: {
        Args: { _role: Database["public"]["Enums"]["app_role"] }
        Returns: string
      }
      next_best_content: {
        Args: { p_content_type: string; p_top_k?: number; p_user_id: string }
        Returns: {
          content_id: string
          expected_value: number
          pulls: number
          sampled_value: number
        }[]
      }
      nr1_benchmark_anonymous: {
        Args: { _school_id: string }
        Returns: {
          anonymized: boolean
          computed_at: string
          n_schools: number
          network_avg: number
          network_max: number
          network_min: number
          network_p25: number
          network_p50: number
          network_p75: number
          own_score: number
          percentile_rank: number
        }[]
      }
      predict_user_risk: { Args: { p_user_id: string }; Returns: Json }
      purchase_store_item: {
        Args: { p_item_category: string; p_item_id: string; p_price: number }
        Returns: Json
      }
      redeem_invite_token: { Args: { p_token: string }; Returns: Json }
      repair_streak: { Args: { p_user_id: string }; Returns: Json }
      request_lgpd_export: {
        Args: { p_reason?: string; p_request_type: string }
        Returns: Json
      }
      revoke_invite_token: { Args: { p_token_id: string }; Returns: Json }
      search_evidence_semantic: {
        Args: {
          match_count?: number
          match_threshold?: number
          query_embedding: string
        }
        Returns: {
          evidence_id: string
          excerpt: string
          similarity: number
        }[]
      }
      season_guide_reserve_attempt: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      season_guide_visit: {
        Args: { p_action: string; p_digest: string }
        Returns: boolean
      }
      send_social_gift: {
        Args: {
          p_gift_type?: string
          p_message?: string
          p_recipient_id: string
          p_sender_id: string
        }
        Returns: Json
      }
      sm2_review_card: {
        Args: {
          p_card_id: string
          p_quality: number
          p_response_time_ms?: number
          p_user_id: string
        }
        Returns: Json
      }
      submit_nr1_response: {
        Args: {
          p_answers: Json
          p_device_type?: string
          p_duration_sec?: number
          p_sector: string
          p_session_hash: string
          p_token: string
        }
        Returns: Json
      }
      sync_team_members_for_team: {
        Args: { _team_id: string }
        Returns: number
      }
      sync_user_team_membership: { Args: { _user_id: string }; Returns: string }
      trigger_health_check_manual: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      trigger_risk_intervention: {
        Args: { p_prediction_id: string }
        Returns: Json
      }
      update_mab_reward: {
        Args: {
          p_content_id: string
          p_content_type: string
          p_reward: number
          p_user_id: string
        }
        Returns: Json
      }
      update_quiz_theta: {
        Args: {
          p_item_id: string
          p_selected_index: number
          p_session_id: string
        }
        Returns: Json
      }
      user_belongs_to_school: { Args: { _school_id: string }; Returns: boolean }
      user_is_school_manager: { Args: { _school_id: string }; Returns: boolean }
      validate_api_key: {
        Args: { p_endpoint: string; p_key_hash: string }
        Returns: {
          api_key_id: string
          rate_limit_ok: boolean
          school_id: string
          scopes: Json
        }[]
      }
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
      nr1_action_priority: "P1" | "P2" | "P3"
      nr1_action_status:
        | "backlog"
        | "planejada"
        | "em_andamento"
        | "evidenciada"
        | "concluida"
      nr1_evidence_kind:
        | "documento"
        | "foto"
        | "ata"
        | "metrica"
        | "observacao_humana"
      perma_factor: "P" | "E" | "R" | "M" | "A" | "V"
      season_phase: "mensurar" | "educar" | "transformar" | "evoluir"
      subscription_plan: "free" | "starter" | "pro" | "rede" | "enterprise"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      nr1_action_priority: ["P1", "P2", "P3"],
      nr1_action_status: [
        "backlog",
        "planejada",
        "em_andamento",
        "evidenciada",
        "concluida",
      ],
      nr1_evidence_kind: [
        "documento",
        "foto",
        "ata",
        "metrica",
        "observacao_humana",
      ],
      perma_factor: ["P", "E", "R", "M", "A", "V"],
      season_phase: ["mensurar", "educar", "transformar", "evoluir"],
      subscription_plan: ["free", "starter", "pro", "rede", "enterprise"],
    },
  },
} as const
