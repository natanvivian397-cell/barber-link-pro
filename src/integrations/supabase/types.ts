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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      barber_recess_days: {
        Row: {
          barber_id: string
          recess_date: string
        }
        ComputedFields: never
        Insert: {
          barber_id: string
          recess_date: string
        }
        Update: {
          barber_id?: string
          recess_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "barber_recess_days_barber_id_fkey"
            columns: ["barber_id"]
            isOneToOne: false
            referencedRelation: "barbers"
            referencedColumns: ["id"]
          },
        ]
      }
      barbers: {
        Row: {
          active: boolean
          created_at: string
          id: string
          name: string
          photo_path: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          name: string
          photo_path?: string | null
          sort_order?: number
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          name?: string
          photo_path?: string | null
          sort_order?: number
        }
        Relationships: []
      }
      booking_device_access: {
        Row: {
          booking_id: string
          created_at: string
          device_token: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          created_at?: string
          device_token: string
        }
        Update: {
          booking_id?: string
          created_at?: string
          device_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_device_access_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_rate_limits: {
        Row: {
          updated_at: string
          user_id: string
          window_count: number
          window_started_at: string
        }
        ComputedFields: never
        Insert: {
          updated_at?: string
          user_id: string
          window_count?: number
          window_started_at?: string
        }
        Update: {
          updated_at?: string
          user_id?: string
          window_count?: number
          window_started_at?: string
        }
        Relationships: []
      }
      bookings: {
        Row: {
          barber_id: string | null
          booking_date: string
          booking_time: string
          created_at: string
          customer_name: string
          customer_phone: string
          duration_min: number
          id: string
          notes: string | null
          price: number
          service_id: string | null
          service_name: string
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          barber_id?: string | null
          booking_date: string
          booking_time: string
          created_at?: string
          customer_name: string
          customer_phone: string
          duration_min?: number
          id?: string
          notes?: string | null
          price?: number
          service_id?: string | null
          service_name: string
          status?: string
          user_id?: string | null
        }
        Update: {
          barber_id?: string | null
          booking_date?: string
          booking_time?: string
          created_at?: string
          customer_name?: string
          customer_phone?: string
          duration_min?: number
          id?: string
          notes?: string | null
          price?: number
          service_id?: string | null
          service_name?: string
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_barber_id_fkey"
            columns: ["barber_id"]
            isOneToOne: false
            referencedRelation: "barbers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      push_tokens: {
        Row: {
          created_at: string
          email: string
          token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          token: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          token?: string
          user_id?: string
        }
        Relationships: []
      }
      schedule_blocks: {
        Row: {
          barber_id: string
          booking_date: string
          booking_time: string
          duration_min: number
          id: string
        }
        ComputedFields: never
        Insert: {
          barber_id: string
          booking_date: string
          booking_time: string
          duration_min?: number
          id?: string
        }
        Update: {
          barber_id?: string
          booking_date?: string
          booking_time?: string
          duration_min?: number
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "schedule_blocks_barber_id_fkey"
            columns: ["barber_id"]
            isOneToOne: false
            referencedRelation: "barbers"
            referencedColumns: ["id"]
          },
        ]
      }
      schedule_settings: {
        Row: {
          afternoon_end: string
          afternoon_start: string
          barber_id: string
          created_at: string
          is_open: boolean
          morning_end: string
          morning_start: string
          slot_min: number
          updated_at: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          afternoon_end?: string
          afternoon_start?: string
          barber_id: string
          created_at?: string
          is_open?: boolean
          morning_end?: string
          morning_start?: string
          slot_min?: number
          updated_at?: string
          weekday: number
        }
        Update: {
          afternoon_end?: string
          afternoon_start?: string
          barber_id?: string
          created_at?: string
          is_open?: boolean
          morning_end?: string
          morning_start?: string
          slot_min?: number
          updated_at?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "schedule_settings_barber_id_fkey"
            columns: ["barber_id"]
            isOneToOne: false
            referencedRelation: "barbers"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          active: boolean
          created_at: string
          description: string | null
          duration_min: number
          id: string
          name: string
          photo_path: string | null
          price: number
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          description?: string | null
          duration_min?: number
          id?: string
          name: string
          photo_path?: string | null
          price: number
          sort_order?: number
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string | null
          duration_min?: number
          id?: string
          name?: string
          photo_path?: string | null
          price?: number
          sort_order?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      book_fixed_client: {
        Args: {
          _barber: string
          _end: string
          _name: string
          _phone: string
          _service: string
          _start: string
          _time: string
          _weekday: number
        }
        Returns: number
      }
      can_manage_barber_recess: {
        Args: { _barber_id: string }
        Returns: boolean
      }
      cancel_my_booking: {
        Args: { _id: string; _name: string; _phone: string }
        Returns: boolean
      }
      cancel_my_booking_by_device: {
        Args: { _booking_id: string; _device_token: string }
        Returns: boolean
      }
      claim_my_bookings_for_device: {
        Args: { _device_token: string; _name: string; _phone: string }
        Returns: number
      }
      create_booking_authenticated: {
        Args: {
          _barber_id: string
          _booking_date: string
          _booking_time: string
          _customer_name: string
          _customer_phone: string
          _notes?: string
          _service_id: string
        }
        Returns: string
      }
      create_booking_for_device: {
        Args: {
          _barber_id: string
          _booking_date: string
          _booking_time: string
          _customer_name: string
          _customer_phone: string
          _device_token: string
          _notes: string
          _price: number
          _service_id: string
          _service_name: string
        }
        Returns: string
      }
      find_my_bookings: {
        Args: { _name: string; _phone: string }
        Returns: {
          booking_date: string
          booking_time: string
          id: string
          service_name: string
        }[]
      }
      find_my_bookings_by_device: {
        Args: { _device_token: string }
        Returns: {
          booking_date: string
          booking_time: string
          id: string
          service_name: string
        }[]
      }
      get_public_booking_slots: {
        Args: { _barber_id: string; _booking_date: string }
        Returns: {
          booking_time: string
          duration_min: number
        }[]
      }
      is_barber_link_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      register_push_device: { Args: { _token: string }; Returns: boolean }
      transfer_booking_admin: {
        Args: { _barber_id: string; _booking_id: string }
        Returns: boolean
      }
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
    Enums: {},
  },
} as const
