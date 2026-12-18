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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      audit_events: {
        Row: {
          action: string
          actor_id: string | null
          after_data: Json | null
          before_data: Json | null
          entity_id: string
          entity_type: string
          id: string
          occurred_at: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          after_data?: Json | null
          before_data?: Json | null
          entity_id: string
          entity_type: string
          id?: string
          occurred_at?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          after_data?: Json | null
          before_data?: Json | null
          entity_id?: string
          entity_type?: string
          id?: string
          occurred_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      folio_entries: {
        Row: {
          amount_minor: number
          business_date: string
          category: string
          description: string
          entry_type: string
          folio_id: string
          id: string
          is_demo: boolean
          posted_at: string
          posted_by: string | null
          reversed_entry_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_minor: number
          business_date: string
          category: string
          description: string
          entry_type: string
          folio_id: string
          id?: string
          is_demo?: boolean
          posted_at?: string
          posted_by?: string | null
          reversed_entry_id?: string | null
        }
        Update: {
          amount_minor?: number
          business_date?: string
          category?: string
          description?: string
          entry_type?: string
          folio_id?: string
          id?: string
          is_demo?: boolean
          posted_at?: string
          posted_by?: string | null
          reversed_entry_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "folio_entries_folio_id_fkey"
            columns: ["folio_id"]
            isOneToOne: false
            referencedRelation: "folios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "folio_entries_posted_by_fkey"
            columns: ["posted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "folio_entries_reversed_entry_id_fkey"
            columns: ["reversed_entry_id"]
            isOneToOne: false
            referencedRelation: "folio_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      folios: {
        Row: {
          closed_at: string | null
          currency_code: string
          folio_number: string
          id: string
          opened_at: string
          reservation_id: string
          status: Database["public"]["Enums"]["folio_status"]
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          currency_code?: string
          folio_number: string
          id?: string
          opened_at?: string
          reservation_id: string
          status?: Database["public"]["Enums"]["folio_status"]
        }
        Update: {
          closed_at?: string | null
          currency_code?: string
          folio_number?: string
          id?: string
          opened_at?: string
          reservation_id?: string
          status?: Database["public"]["Enums"]["folio_status"]
        }
        Relationships: [
          {
            foreignKeyName: "folios_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      guests: {
        Row: {
          created_at: string
          display_name: string
          id: string
          is_demo: boolean
          notes: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          id?: string
          is_demo?: boolean
          notes?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          is_demo?: boolean
          notes?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      housekeeping_tasks: {
        Row: {
          assigned_to: string | null
          completed_at: string | null
          created_at: string
          due_at: string | null
          id: string
          is_demo: boolean
          priority: string
          room_id: string
          status: Database["public"]["Enums"]["task_status"]
          title: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string
          due_at?: string | null
          id?: string
          is_demo?: boolean
          priority?: string
          room_id: string
          status?: Database["public"]["Enums"]["task_status"]
          title: string
        }
        Update: {
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string
          due_at?: string | null
          id?: string
          is_demo?: boolean
          priority?: string
          room_id?: string
          status?: Database["public"]["Enums"]["task_status"]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "housekeeping_tasks_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "housekeeping_tasks_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          id: string
          locale: string
          preferences: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string
          id: string
          locale?: string
          preferences?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          locale?: string
          preferences?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      reservation_room_allocations: {
        Row: {
          checked_in_at: string | null
          checked_out_at: string | null
          created_at: string
          id: string
          is_active: boolean
          reservation_id: string
          room_id: string
          stay: unknown
        }
        ComputedFields: never
        Insert: {
          checked_in_at?: string | null
          checked_out_at?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          reservation_id: string
          room_id: string
          stay: unknown
        }
        Update: {
          checked_in_at?: string | null
          checked_out_at?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          reservation_id?: string
          room_id?: string
          stay?: unknown
        }
        Relationships: [
          {
            foreignKeyName: "reservation_room_allocations_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservation_room_allocations_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      reservations: {
        Row: {
          adults: number
          arrival_date: string
          children: number
          confirmation_code: string
          created_at: string
          created_by: string | null
          currency_code: string
          departure_date: string
          id: string
          is_demo: boolean
          notes: string | null
          primary_guest_id: string
          quoted_room_revenue_minor: number
          status: Database["public"]["Enums"]["reservation_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          adults?: number
          arrival_date: string
          children?: number
          confirmation_code: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          departure_date: string
          id?: string
          is_demo?: boolean
          notes?: string | null
          primary_guest_id: string
          quoted_room_revenue_minor?: number
          status?: Database["public"]["Enums"]["reservation_status"]
          updated_at?: string
        }
        Update: {
          adults?: number
          arrival_date?: string
          children?: number
          confirmation_code?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          departure_date?: string
          id?: string
          is_demo?: boolean
          notes?: string | null
          primary_guest_id?: string
          quoted_room_revenue_minor?: number
          status?: Database["public"]["Enums"]["reservation_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reservations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_primary_guest_id_fkey"
            columns: ["primary_guest_id"]
            isOneToOne: false
            referencedRelation: "guests"
            referencedColumns: ["id"]
          },
        ]
      }
      room_moves: {
        Row: {
          allocation_id: string
          from_room_id: string
          id: string
          moved_at: string
          moved_by: string | null
          reason: string
          to_room_id: string
        }
        ComputedFields: never
        Insert: {
          allocation_id: string
          from_room_id: string
          id?: string
          moved_at?: string
          moved_by?: string | null
          reason: string
          to_room_id: string
        }
        Update: {
          allocation_id?: string
          from_room_id?: string
          id?: string
          moved_at?: string
          moved_by?: string | null
          reason?: string
          to_room_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "room_moves_allocation_id_fkey"
            columns: ["allocation_id"]
            isOneToOne: false
            referencedRelation: "reservation_room_allocations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "room_moves_from_room_id_fkey"
            columns: ["from_room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "room_moves_moved_by_fkey"
            columns: ["moved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "room_moves_to_room_id_fkey"
            columns: ["to_room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      room_types: {
        Row: {
          bed_configuration: string
          code: string
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          bed_configuration: string
          code: string
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          bed_configuration?: string
          code?: string
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      rooms: {
        Row: {
          created_at: string
          floor: number
          id: string
          is_active: boolean
          notes: string | null
          operational_status: Database["public"]["Enums"]["room_operational_status"]
          room_number: string
          room_type_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          floor: number
          id?: string
          is_active?: boolean
          notes?: string | null
          operational_status?: Database["public"]["Enums"]["room_operational_status"]
          room_number: string
          room_type_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          floor?: number
          id?: string
          is_active?: boolean
          notes?: string | null
          operational_status?: Database["public"]["Enums"]["room_operational_status"]
          room_number?: string
          room_type_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rooms_room_type_id_fkey"
            columns: ["room_type_id"]
            isOneToOne: false
            referencedRelation: "room_types"
            referencedColumns: ["id"]
          },
        ]
      }
      suite_configuration_rooms: {
        Row: {
          id: string
          room_id: string
          suite_configuration_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          room_id: string
          suite_configuration_id: string
        }
        Update: {
          id?: string
          room_id?: string
          suite_configuration_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "suite_configuration_rooms_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: true
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suite_configuration_rooms_suite_configuration_id_fkey"
            columns: ["suite_configuration_id"]
            isOneToOne: false
            referencedRelation: "suite_configurations"
            referencedColumns: ["id"]
          },
        ]
      }
      suite_configurations: {
        Row: {
          anchor_room_id: string
          created_at: string
          created_by: string | null
          id: string
          name: string
          notes: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anchor_room_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          notes?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          anchor_room_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          notes?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "suite_configurations_anchor_room_id_fkey"
            columns: ["anchor_room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suite_configurations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "front_office"
        | "cashier"
        | "housekeeping"
        | "manager"
        | "viewer"
      folio_status: "open" | "closed" | "transferred" | "voided"
      reservation_status:
        | "tentative"
        | "confirmed"
        | "checked_in"
        | "checked_out"
        | "cancelled"
        | "no_show"
      room_operational_status:
        | "vacant_clean"
        | "vacant_dirty"
        | "occupied_clean"
        | "occupied_dirty"
        | "out_of_order"
        | "out_of_service"
      task_status: "pending" | "in_progress" | "completed" | "cancelled"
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
        "admin",
        "front_office",
        "cashier",
        "housekeeping",
        "manager",
        "viewer",
      ],
      folio_status: ["open", "closed", "transferred", "voided"],
      reservation_status: [
        "tentative",
        "confirmed",
        "checked_in",
        "checked_out",
        "cancelled",
        "no_show",
      ],
      room_operational_status: [
        "vacant_clean",
        "vacant_dirty",
        "occupied_clean",
        "occupied_dirty",
        "out_of_order",
        "out_of_service",
      ],
      task_status: ["pending", "in_progress", "completed", "cancelled"],
    },
  },
} as const
