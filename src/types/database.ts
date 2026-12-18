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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      appearances: {
        Row: {
          created_at: string
          match_id: string
          player_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          match_id: string
          player_id: string
        }
        Update: {
          created_at?: string
          match_id?: string
          player_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "appearances_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appearances_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "voting_mvp"
            referencedColumns: ["match_id"]
          },
          {
            foreignKeyName: "appearances_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      availabilities: {
        Row: {
          created_at: string
          match_id: string
          player_id: string
          response: Database["public"]["Enums"]["availability_response"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          match_id: string
          player_id: string
          response: Database["public"]["Enums"]["availability_response"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          match_id?: string
          player_id?: string
          response?: Database["public"]["Enums"]["availability_response"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "availabilities_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "availabilities_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "voting_mvp"
            referencedColumns: ["match_id"]
          },
          {
            foreignKeyName: "availabilities_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          assistant_id: string | null
          created_at: string
          id: string
          match_id: string
          own_goal: boolean
          player_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assistant_id?: string | null
          created_at?: string
          id?: string
          match_id: string
          own_goal?: boolean
          player_id?: string | null
          updated_at?: string
        }
        Update: {
          assistant_id?: string | null
          created_at?: string
          id?: string
          match_id?: string
          own_goal?: boolean
          player_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "goals_assistant_fkey"
            columns: ["match_id", "assistant_id"]
            isOneToOne: false
            referencedRelation: "appearances"
            referencedColumns: ["match_id", "player_id"]
          },
          {
            foreignKeyName: "goals_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goals_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "voting_mvp"
            referencedColumns: ["match_id"]
          },
          {
            foreignKeyName: "goals_player_fkey"
            columns: ["match_id", "player_id"]
            isOneToOne: false
            referencedRelation: "appearances"
            referencedColumns: ["match_id", "player_id"]
          },
        ]
      }
      matches: {
        Row: {
          away_id: string
          created_at: string
          date: string | null
          goals_away: number | null
          goals_home: number | null
          home_id: string
          id: string
          pitch: string | null
          round: number
          season_id: string
          squad_selection_closed_at: string | null
          squad_selection_open_at: string | null
          status: Database["public"]["Enums"]["match_status"]
          updated_at: string
          voting_closed_at: string | null
        }
        ComputedFields: never
        Insert: {
          away_id: string
          created_at?: string
          date?: string | null
          goals_away?: number | null
          goals_home?: number | null
          home_id: string
          id?: string
          pitch?: string | null
          round: number
          season_id: string
          squad_selection_closed_at?: string | null
          squad_selection_open_at?: string | null
          status?: Database["public"]["Enums"]["match_status"]
          updated_at?: string
          voting_closed_at?: string | null
        }
        Update: {
          away_id?: string
          created_at?: string
          date?: string | null
          goals_away?: number | null
          goals_home?: number | null
          home_id?: string
          id?: string
          pitch?: string | null
          round?: number
          season_id?: string
          squad_selection_closed_at?: string | null
          squad_selection_open_at?: string | null
          status?: Database["public"]["Enums"]["match_status"]
          updated_at?: string
          voting_closed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "matches_away_fkey"
            columns: ["season_id", "away_id"]
            isOneToOne: false
            referencedRelation: "season_teams"
            referencedColumns: ["season_id", "team_id"]
          },
          {
            foreignKeyName: "matches_away_fkey"
            columns: ["season_id", "away_id"]
            isOneToOne: false
            referencedRelation: "standings"
            referencedColumns: ["season_id", "team_id"]
          },
          {
            foreignKeyName: "matches_home_fkey"
            columns: ["season_id", "home_id"]
            isOneToOne: false
            referencedRelation: "season_teams"
            referencedColumns: ["season_id", "team_id"]
          },
          {
            foreignKeyName: "matches_home_fkey"
            columns: ["season_id", "home_id"]
            isOneToOne: false
            referencedRelation: "standings"
            referencedColumns: ["season_id", "team_id"]
          },
        ]
      }
      members: {
        Row: {
          active: boolean
          created_at: string
          email: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          email: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          email?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      mvp_tiebreakers: {
        Row: {
          created_at: string
          match_id: string
          player_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          match_id: string
          player_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          match_id?: string
          player_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mvp_tiebreakers_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: true
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mvp_tiebreakers_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: true
            referencedRelation: "voting_mvp"
            referencedColumns: ["match_id"]
          },
          {
            foreignKeyName: "mvp_tiebreakers_player_fkey"
            columns: ["match_id", "player_id"]
            isOneToOne: false
            referencedRelation: "appearances"
            referencedColumns: ["match_id", "player_id"]
          },
        ]
      }
      players: {
        Row: {
          active: boolean
          created_at: string
          fullname: string
          id: string
          jersey_number: number | null
          member_id: string | null
          nickname: string | null
          position: Database["public"]["Enums"]["player_position"]
          reason_status: string | null
          status: Database["public"]["Enums"]["player_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          fullname: string
          id?: string
          jersey_number?: number | null
          member_id?: string | null
          nickname?: string | null
          position: Database["public"]["Enums"]["player_position"]
          reason_status?: string | null
          status?: Database["public"]["Enums"]["player_status"]
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          fullname?: string
          id?: string
          jersey_number?: number | null
          member_id?: string | null
          nickname?: string | null
          position?: Database["public"]["Enums"]["player_position"]
          reason_status?: string | null
          status?: Database["public"]["Enums"]["player_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "players_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      season_teams: {
        Row: {
          season_id: string
          team_id: string
        }
        ComputedFields: never
        Insert: {
          season_id: string
          team_id: string
        }
        Update: {
          season_id?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "season_teams_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_teams_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      seasons: {
        Row: {
          created_at: string
          current: boolean
          defeat_points: number
          draw_points: number
          end_date: string | null
          id: string
          name: string
          start_date: string
          updated_at: string
          victory_points: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current?: boolean
          defeat_points?: number
          draw_points?: number
          end_date?: string | null
          id?: string
          name: string
          start_date: string
          updated_at?: string
          victory_points?: number
        }
        Update: {
          created_at?: string
          current?: boolean
          defeat_points?: number
          draw_points?: number
          end_date?: string | null
          id?: string
          name?: string
          start_date?: string
          updated_at?: string
          victory_points?: number
        }
        Relationships: []
      }
      teams: {
        Row: {
          created_at: string
          id: string
          name: string
          our_own: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          our_own?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          our_own?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      votes_mvp: {
        Row: {
          candidate_id: string
          created_at: string
          match_id: string
          updated_at: string
          voter_id: string
        }
        ComputedFields: never
        Insert: {
          candidate_id: string
          created_at?: string
          match_id: string
          updated_at?: string
          voter_id: string
        }
        Update: {
          candidate_id?: string
          created_at?: string
          match_id?: string
          updated_at?: string
          voter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "votes_mvp_candidate_fkey"
            columns: ["match_id", "candidate_id"]
            isOneToOne: false
            referencedRelation: "appearances"
            referencedColumns: ["match_id", "player_id"]
          },
          {
            foreignKeyName: "votes_mvp_voter_fkey"
            columns: ["match_id", "voter_id"]
            isOneToOne: true
            referencedRelation: "appearances"
            referencedColumns: ["match_id", "player_id"]
          },
        ]
      }
    }
    Views: {
      players_stats: {
        Row: {
          assists: number | null
          goals: number | null
          matches: number | null
          mvps: number | null
          own_goals: number | null
          player_id: string | null
          season_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "appearances_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      standings: {
        Row: {
          d: number | null
          dg: number | null
          e: number | null
          g: number | null
          gc: number | null
          gf: number | null
          pj: number | null
          pts: number | null
          season_id: string | null
          team_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "season_teams_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_teams_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      voting_mvp: {
        Row: {
          closed_by_hand: boolean | null
          match_id: string | null
          open: boolean | null
          season_id: string | null
          voters: number | null
          votes: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      create_season: {
        Args: {
          p_copy_from?: string
          p_defeat_points: number
          p_draw_points: number
          p_end_date?: string
          p_name: string
          p_start_date: string
          p_victory_points: number
        }
        Returns: string
      }
      results_mvp: {
        Args: { p_match?: string }
        Returns: {
          is_mvp: boolean
          match_id: string
          pending_tie: boolean
          player_id: string
          votes: number
        }[]
      }
      set_current_season: { Args: { p_season: string }; Returns: undefined }
    }
    Enums: {
      app_role: "admin" | "capitan" | "jugador"
      availability_response: "si" | "no" | "duda"
      match_status: "programado" | "jugado" | "aplazado"
      player_position: "arquero" | "defensa" | "mediocampista" | "delantero"
      player_status: "disponible" | "lesionado" | "ausente" | "otro"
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
      app_role: ["admin", "capitan", "jugador"],
      availability_response: ["si", "no", "duda"],
      match_status: ["programado", "jugado", "aplazado"],
      player_position: ["arquero", "defensa", "mediocampista", "delantero"],
      player_status: ["disponible", "lesionado", "ausente", "otro"],
    },
  },
} as const
