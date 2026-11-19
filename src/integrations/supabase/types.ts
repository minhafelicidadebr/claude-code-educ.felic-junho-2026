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
          action_payload: Json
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
        Insert: {
          action_payload?: Json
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
          action_payload?: Json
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
          messages_json: Json
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          dynamic_type?: string
          id?: string
          message_count?: number
          messages_json?: Json
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          dynamic_type?: string
          id?: string
          message_count?: number
          messages_json?: Json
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
          scopes: Json
        }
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
          scopes?: Json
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
          scopes?: Json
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
          criteria_snapshot: Json
          id: string
          level: string
          metrics_snapshot: Json
          school_id: string
          score: number
          season_id: string | null
        }
        Insert: {
          awarded_at?: string
          awarded_by: string
          ceremony_date?: string | null
          criteria_snapshot?: Json
          id?: string
          level: string
          metrics_snapshot?: Json
          school_id: string
          score?: number
          season_id?: string | null
        }
        Update: {
          awarded_at?: string
          awarded_by?: string
          ceremony_date?: string | null
          criteria_snapshot?: Json
          id?: string
          level?: string
          metrics_snapshot?: Json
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
          criteria: Json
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
        Insert: {
          criteria: Json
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
          criteria?: Json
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
          utm: Json
        }
        Insert: {
          created_at?: string
          credential_id: string
          event_type: string
          id?: string
          utm?: Json
        }
        Update: {
          created_at?: string
          credential_id?: string
          event_type?: string
          id?: string
          utm?: Json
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
      domain_provisioning: {
        Row: {
          auto_create_user: boolean
          created_at: string
          default_role: string
          email_domain: string
          id: string
          school_id: string
        }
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
          review…27795 tokens truncated…ring | null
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
          prize_pool: Json
          registration_closes_at: string
          starts_at: string
          status: string
        }
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          ends_at: string
          format?: string
          id?: string
          max_participants?: number
          name: string
          prize_pool?: Json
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
          prize_pool?: Json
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
          completed_steps: Json
          current_step: number
          id: string
          started_at: string
          user_id: string
        }
        Insert: {
          chain_id: string
          completed_at?: string | null
          completed_steps?: Json
          current_step?: number
          id?: string
          started_at?: string
          user_id: string
        }
        Update: {
          chain_id?: string
          completed_at?: string | null
          completed_steps?: Json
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
          credential_subject: Json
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
          vc_json: Json
        }
        Insert: {
          achievement_criteria?: string | null
          achievement_description?: string | null
          achievement_id: string
          achievement_name: string
          created_at?: string
          credential_subject: Json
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
          vc_json: Json
        }
        Update: {
          achievement_criteria?: string | null
          achievement_description?: string | null
          achievement_id?: string
          achievement_name?: string
          created_at?: string
          credential_subject?: Json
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
          vc_json?: Json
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
          messages: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          driver_slug?: string
          id?: string
          messages?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          driver_slug?: string
          id?: string
          messages?: Json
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
          payload: Json
          pdf_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          driver_slug: string
          id?: string
          payload?: Json
          pdf_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          driver_slug?: string
          id?: string
          payload?: Json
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
        Relationships: []
      }
    }
    Functions: {
      _copsoq_aggregate_school: {
        Args: { p_school_id: string }
        Returns: string
      }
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
      cleanup_expired_stories: { Args: never; Returns: Json }
      cleanup_old_public_rate_limits: { Args: never; Returns: undefined }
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
      distribute_weekly_rewards: { Args: never; Returns: Json }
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
        Args: never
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
        Args: never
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
        Args: never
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
      get_nr1_campaign_dimension_aggregates: {
        Args: { p_campaign_id: string }
        Returns: Json
      }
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
      get_platform_diagnostic_count: { Args: never; Returns: number }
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
        Args: never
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
      trigger_health_check_manual: { Args: never; Returns: Json }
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
