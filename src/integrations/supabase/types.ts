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
      buses: {
        Row: {
          bus_index: number
          capacity: number
          id: string
          plan_id: string
        }
        Insert: {
          bus_index: number
          capacity?: number
          id?: string
          plan_id: string
        }
        Update: {
          bus_index?: number
          capacity?: number
          id?: string
          plan_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "buses_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          bus_capacity: number
          created_at: string
          id: string
          metrics_json: Json | null
          plan_type: Database["public"]["Enums"]["plan_type"]
          run_type: Database["public"]["Enums"]["run_type"]
          scenario_id: string
          tier: Database["public"]["Enums"]["tier_type"]
        }
        Insert: {
          bus_capacity?: number
          created_at?: string
          id?: string
          metrics_json?: Json | null
          plan_type: Database["public"]["Enums"]["plan_type"]
          run_type: Database["public"]["Enums"]["run_type"]
          scenario_id: string
          tier: Database["public"]["Enums"]["tier_type"]
        }
        Update: {
          bus_capacity?: number
          created_at?: string
          id?: string
          metrics_json?: Json | null
          plan_type?: Database["public"]["Enums"]["plan_type"]
          run_type?: Database["public"]["Enums"]["run_type"]
          scenario_id?: string
          tier?: Database["public"]["Enums"]["tier_type"]
        }
        Relationships: [
          {
            foreignKeyName: "plans_scenario_id_fkey"
            columns: ["scenario_id"]
            isOneToOne: false
            referencedRelation: "scenarios"
            referencedColumns: ["id"]
          },
        ]
      }
      route_cache: {
        Row: {
          cache_key: string
          coordinates: Json
          created_at: string
          id: string
        }
        Insert: {
          cache_key: string
          coordinates: Json
          created_at?: string
          id?: string
        }
        Update: {
          cache_key?: string
          coordinates?: Json
          created_at?: string
          id?: string
        }
        Relationships: []
      }
      route_lines: {
        Row: {
          bus_id: string
          geojson_linestring_json: Json
          id: string
        }
        Insert: {
          bus_id: string
          geojson_linestring_json: Json
          id?: string
        }
        Update: {
          bus_id?: string
          geojson_linestring_json?: Json
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "route_lines_bus_id_fkey"
            columns: ["bus_id"]
            isOneToOne: false
            referencedRelation: "buses"
            referencedColumns: ["id"]
          },
        ]
      }
      route_nodes: {
        Row: {
          bus_id: string
          eta_min: number | null
          id: string
          node_type: Database["public"]["Enums"]["node_type"]
          ref_id: string | null
          sequence_index: number
        }
        Insert: {
          bus_id: string
          eta_min?: number | null
          id?: string
          node_type: Database["public"]["Enums"]["node_type"]
          ref_id?: string | null
          sequence_index: number
        }
        Update: {
          bus_id?: string
          eta_min?: number | null
          id?: string
          node_type?: Database["public"]["Enums"]["node_type"]
          ref_id?: string | null
          sequence_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "route_nodes_bus_id_fkey"
            columns: ["bus_id"]
            isOneToOne: false
            referencedRelation: "buses"
            referencedColumns: ["id"]
          },
        ]
      }
      scenarios: {
        Row: {
          bbox_json: Json
          created_at: string
          depot_lat: number
          depot_lng: number
          id: string
          num_schools: number
          num_students: number
          region: string
          seed: number
        }
        Insert: {
          bbox_json: Json
          created_at?: string
          depot_lat: number
          depot_lng: number
          id?: string
          num_schools: number
          num_students: number
          region?: string
          seed: number
        }
        Update: {
          bbox_json?: Json
          created_at?: string
          depot_lat?: number
          depot_lng?: number
          id?: string
          num_schools?: number
          num_students?: number
          region?: string
          seed?: number
        }
        Relationships: []
      }
      schools: {
        Row: {
          end_time: string
          id: string
          lat: number
          lng: number
          name: string
          scenario_id: string
          start_time: string
        }
        Insert: {
          end_time?: string
          id?: string
          lat: number
          lng: number
          name: string
          scenario_id: string
          start_time?: string
        }
        Update: {
          end_time?: string
          id?: string
          lat?: number
          lng?: number
          name?: string
          scenario_id?: string
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "schools_scenario_id_fkey"
            columns: ["scenario_id"]
            isOneToOne: false
            referencedRelation: "scenarios"
            referencedColumns: ["id"]
          },
        ]
      }
      stop_students: {
        Row: {
          id: string
          stop_id: string
          student_id: string
        }
        Insert: {
          id?: string
          stop_id: string
          student_id: string
        }
        Update: {
          id?: string
          stop_id?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stop_students_stop_id_fkey"
            columns: ["stop_id"]
            isOneToOne: false
            referencedRelation: "stops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stop_students_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      stops: {
        Row: {
          id: string
          lat: number
          lng: number
          scenario_id: string
          student_count: number
          tier: Database["public"]["Enums"]["tier_type"]
        }
        Insert: {
          id?: string
          lat: number
          lng: number
          scenario_id: string
          student_count?: number
          tier: Database["public"]["Enums"]["tier_type"]
        }
        Update: {
          id?: string
          lat?: number
          lng?: number
          scenario_id?: string
          student_count?: number
          tier?: Database["public"]["Enums"]["tier_type"]
        }
        Relationships: [
          {
            foreignKeyName: "stops_scenario_id_fkey"
            columns: ["scenario_id"]
            isOneToOne: false
            referencedRelation: "scenarios"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          active_today: boolean
          home_lat: number
          home_lng: number
          id: string
          scenario_id: string
          school_id: string
          tier: Database["public"]["Enums"]["tier_type"]
        }
        Insert: {
          active_today?: boolean
          home_lat: number
          home_lng: number
          id?: string
          scenario_id: string
          school_id: string
          tier?: Database["public"]["Enums"]["tier_type"]
        }
        Update: {
          active_today?: boolean
          home_lat?: number
          home_lng?: number
          id?: string
          scenario_id?: string
          school_id?: string
          tier?: Database["public"]["Enums"]["tier_type"]
        }
        Relationships: [
          {
            foreignKeyName: "students_scenario_id_fkey"
            columns: ["scenario_id"]
            isOneToOne: false
            referencedRelation: "scenarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cleanup_old_route_cache: { Args: never; Returns: undefined }
    }
    Enums: {
      node_type: "depot" | "stop" | "school"
      plan_type: "baseline" | "spool"
      run_type: "morning" | "afternoon"
      tier_type: "premium" | "standard" | "saver"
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
      node_type: ["depot", "stop", "school"],
      plan_type: ["baseline", "spool"],
      run_type: ["morning", "afternoon"],
      tier_type: ["premium", "standard", "saver"],
    },
  },
} as const
