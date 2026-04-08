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
      checklists: {
        Row: {
          checklist_date: string
          completed_at: string | null
          created_at: string
          id: string
          items: Json | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          checklist_date?: string
          completed_at?: string | null
          created_at?: string
          id?: string
          items?: Json | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          checklist_date?: string
          completed_at?: string | null
          created_at?: string
          id?: string
          items?: Json | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_narratives: {
        Row: {
          confidence: number | null
          created_at: string
          crt_expectations: string | null
          crt_manipulation_dir: string | null
          crt_notes: string | null
          crt_range: string | null
          discount_zone: number | null
          draw_on_liquidity: string | null
          ext_liq_above: number | null
          ext_liq_below: number | null
          external_liquidity: string | null
          htf_bias: string | null
          htf_narrative: string | null
          id: string
          internal_liquidity: string | null
          likely_purge_time: string | null
          london_expectations: string | null
          narrative_date: string
          newyork_expectations: string | null
          pairs_in_focus: string[] | null
          premium_discount_zones: string | null
          premium_zone: number | null
          timeframes_reviewed: string[] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          confidence?: number | null
          created_at?: string
          crt_expectations?: string | null
          crt_manipulation_dir?: string | null
          crt_notes?: string | null
          crt_range?: string | null
          discount_zone?: number | null
          draw_on_liquidity?: string | null
          ext_liq_above?: number | null
          ext_liq_below?: number | null
          external_liquidity?: string | null
          htf_bias?: string | null
          htf_narrative?: string | null
          id?: string
          internal_liquidity?: string | null
          likely_purge_time?: string | null
          london_expectations?: string | null
          narrative_date?: string
          newyork_expectations?: string | null
          pairs_in_focus?: string[] | null
          premium_discount_zones?: string | null
          premium_zone?: number | null
          timeframes_reviewed?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          confidence?: number | null
          created_at?: string
          crt_expectations?: string | null
          crt_manipulation_dir?: string | null
          crt_notes?: string | null
          crt_range?: string | null
          discount_zone?: number | null
          draw_on_liquidity?: string | null
          ext_liq_above?: number | null
          ext_liq_below?: number | null
          external_liquidity?: string | null
          htf_bias?: string | null
          htf_narrative?: string | null
          id?: string
          internal_liquidity?: string | null
          likely_purge_time?: string | null
          london_expectations?: string | null
          narrative_date?: string
          newyork_expectations?: string | null
          pairs_in_focus?: string[] | null
          premium_discount_zones?: string | null
          premium_zone?: number | null
          timeframes_reviewed?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          daily_reminder_enabled: boolean
          daily_reminder_time: string | null
          default_account_size: number
          default_risk_percent: number
          experience_level: string | null
          full_name: string | null
          id: string
          metric_card_order: string[] | null
          onboarding_complete: boolean
          preferred_currency: string | null
          preferred_pairs: string[] | null
          timezone: string | null
          updated_at: string
          user_id: string
          weekly_reminder_day: string | null
          weekly_reminder_enabled: boolean
          weekly_reminder_time: string | null
          welcome_banner_dismissed: boolean
        }
        Insert: {
          created_at?: string
          daily_reminder_enabled?: boolean
          daily_reminder_time?: string | null
          default_account_size?: number
          default_risk_percent?: number
          experience_level?: string | null
          full_name?: string | null
          id?: string
          metric_card_order?: string[] | null
          onboarding_complete?: boolean
          preferred_currency?: string | null
          preferred_pairs?: string[] | null
          timezone?: string | null
          updated_at?: string
          user_id: string
          weekly_reminder_day?: string | null
          weekly_reminder_enabled?: boolean
          weekly_reminder_time?: string | null
          welcome_banner_dismissed?: boolean
        }
        Update: {
          created_at?: string
          daily_reminder_enabled?: boolean
          daily_reminder_time?: string | null
          default_account_size?: number
          default_risk_percent?: number
          experience_level?: string | null
          full_name?: string | null
          id?: string
          metric_card_order?: string[] | null
          onboarding_complete?: boolean
          preferred_currency?: string | null
          preferred_pairs?: string[] | null
          timezone?: string | null
          updated_at?: string
          user_id?: string
          weekly_reminder_day?: string | null
          weekly_reminder_enabled?: boolean
          weekly_reminder_time?: string | null
          welcome_banner_dismissed?: boolean
        }
        Relationships: []
      }
      trades: {
        Row: {
          account_size: number
          created_at: string
          direction: string
          dollar_risk: number | null
          emotion_before: string | null
          emotion_during: string | null
          entry_quality: string | null
          entry_quality_notes: string | null
          entry_type: string | null
          exit_quality: string | null
          exit_quality_notes: string | null
          followed_plan: boolean | null
          htf_bias_respected: boolean | null
          id: string
          is_missed: boolean
          missed_outcome: string | null
          missed_reason: string | null
          narrative_id: string | null
          narrative_strength: string | null
          notes: string | null
          pair: string
          pnl: number | null
          position_size: number | null
          result: string | null
          result_r: number | null
          risk_percent: number
          session: string
          stop_loss_pips: number | null
          strategy: string
          trade_date: string
          trade_time: string | null
          updated_at: string
          user_id: string
          valid_setup: boolean | null
        }
        Insert: {
          account_size?: number
          created_at?: string
          direction: string
          dollar_risk?: number | null
          emotion_before?: string | null
          emotion_during?: string | null
          entry_quality?: string | null
          entry_quality_notes?: string | null
          entry_type?: string | null
          exit_quality?: string | null
          exit_quality_notes?: string | null
          followed_plan?: boolean | null
          htf_bias_respected?: boolean | null
          id?: string
          is_missed?: boolean
          missed_outcome?: string | null
          missed_reason?: string | null
          narrative_id?: string | null
          narrative_strength?: string | null
          notes?: string | null
          pair: string
          pnl?: number | null
          position_size?: number | null
          result?: string | null
          result_r?: number | null
          risk_percent?: number
          session: string
          stop_loss_pips?: number | null
          strategy: string
          trade_date?: string
          trade_time?: string | null
          updated_at?: string
          user_id: string
          valid_setup?: boolean | null
        }
        Update: {
          account_size?: number
          created_at?: string
          direction?: string
          dollar_risk?: number | null
          emotion_before?: string | null
          emotion_during?: string | null
          entry_quality?: string | null
          entry_quality_notes?: string | null
          entry_type?: string | null
          exit_quality?: string | null
          exit_quality_notes?: string | null
          followed_plan?: boolean | null
          htf_bias_respected?: boolean | null
          id?: string
          is_missed?: boolean
          missed_outcome?: string | null
          missed_reason?: string | null
          narrative_id?: string | null
          narrative_strength?: string | null
          notes?: string | null
          pair?: string
          pnl?: number | null
          position_size?: number | null
          result?: string | null
          result_r?: number | null
          risk_percent?: number
          session?: string
          stop_loss_pips?: number | null
          strategy?: string
          trade_date?: string
          trade_time?: string | null
          updated_at?: string
          user_id?: string
          valid_setup?: boolean | null
        }
        Relationships: []
      }
      weekly_narratives: {
        Row: {
          action_plan: string | null
          best_trade_id: string | null
          best_trade_notes: string | null
          best_trades: string | null
          created_at: string
          dominant_emotion: string | null
          emotional_patterns: string | null
          emotions_affected: boolean | null
          emotions_explanation: string | null
          focus_rules: string | null
          htf_story: string | null
          id: string
          improvement_1: string | null
          improvement_2: string | null
          improvement_3: string | null
          psychological_review: string | null
          tilt_count: number | null
          tilt_description: string | null
          updated_at: string
          user_id: string
          week_start: string
          weekly_draw_on_liquidity: string | null
          worst_trade_id: string | null
          worst_trade_notes: string | null
          worst_trades: string | null
        }
        Insert: {
          action_plan?: string | null
          best_trade_id?: string | null
          best_trade_notes?: string | null
          best_trades?: string | null
          created_at?: string
          dominant_emotion?: string | null
          emotional_patterns?: string | null
          emotions_affected?: boolean | null
          emotions_explanation?: string | null
          focus_rules?: string | null
          htf_story?: string | null
          id?: string
          improvement_1?: string | null
          improvement_2?: string | null
          improvement_3?: string | null
          psychological_review?: string | null
          tilt_count?: number | null
          tilt_description?: string | null
          updated_at?: string
          user_id: string
          week_start: string
          weekly_draw_on_liquidity?: string | null
          worst_trade_id?: string | null
          worst_trade_notes?: string | null
          worst_trades?: string | null
        }
        Update: {
          action_plan?: string | null
          best_trade_id?: string | null
          best_trade_notes?: string | null
          best_trades?: string | null
          created_at?: string
          dominant_emotion?: string | null
          emotional_patterns?: string | null
          emotions_affected?: boolean | null
          emotions_explanation?: string | null
          focus_rules?: string | null
          htf_story?: string | null
          id?: string
          improvement_1?: string | null
          improvement_2?: string | null
          improvement_3?: string | null
          psychological_review?: string | null
          tilt_count?: number | null
          tilt_description?: string | null
          updated_at?: string
          user_id?: string
          week_start?: string
          weekly_draw_on_liquidity?: string | null
          worst_trade_id?: string | null
          worst_trade_notes?: string | null
          worst_trades?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
