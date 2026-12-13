// Generated from the Supabase schema (supabase/migrations). Re-generate after schema changes.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Enums = {
  customer_status: "ACTIVE" | "STOPPED";
  food_type: "VEG" | "NON_VEG";
  meal_plan: "BREAKFAST" | "LUNCH" | "DINNER" | "BREAKFAST_LUNCH" | "LUNCH_DINNER" | "BREAKFAST_LUNCH_DINNER";
  pause_meal: "BREAKFAST" | "LUNCH" | "DINNER" | "ALL";
  payment_method: "CASH" | "BANK_TRANSFER" | "CARD" | "OTHER";
};

export type Database = {
  __InternalSupabase: { PostgrestVersion: "17.1" };
  public: {
    Tables: {
      customers: {
        Row: {
          area: string;
          building_or_address: string | null;
          created_at: string;
          end_date: string | null;
          food_type: Enums["food_type"];
          id: string;
          meal_plan: Enums["meal_plan"];
          monthly_price: number;
          name: string;
          notes: string | null;
          owner_id: string;
          phone: string;
          start_date: string;
          status: Enums["customer_status"];
        };
        Insert: {
          area: string;
          building_or_address?: string | null;
          created_at?: string;
          end_date?: string | null;
          food_type: Enums["food_type"];
          id?: string;
          meal_plan: Enums["meal_plan"];
          monthly_price: number;
          name: string;
          notes?: string | null;
          owner_id?: string;
          phone: string;
          start_date: string;
          status?: Enums["customer_status"];
        };
        Update: Partial<Database["public"]["Tables"]["customers"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "customers_owner_id_fkey"; columns: ["owner_id"]; isOneToOne: false; referencedRelation: "owners"; referencedColumns: ["id"] },
        ];
      };
      owners: {
        Row: {
          created_at: string;
          id: string;
          mess_name: string;
          owner_name: string;
          pause_cutoff_time: string;
          phone: string | null;
          reminder_template: string;
        };
        Insert: {
          created_at?: string;
          id: string;
          mess_name: string;
          owner_name: string;
          pause_cutoff_time?: string;
          phone?: string | null;
          reminder_template?: string;
        };
        Update: Partial<Database["public"]["Tables"]["owners"]["Insert"]>;
        Relationships: [];
      };
      pauses: {
        Row: {
          created_at: string;
          customer_id: string;
          date: string;
          id: string;
          meal: Enums["pause_meal"];
          owner_id: string;
        };
        Insert: {
          created_at?: string;
          customer_id: string;
          date: string;
          id?: string;
          meal: Enums["pause_meal"];
          owner_id?: string;
        };
        Update: Partial<Database["public"]["Tables"]["pauses"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "pauses_customer_fk"; columns: ["customer_id", "owner_id"]; isOneToOne: false; referencedRelation: "customers"; referencedColumns: ["id", "owner_id"] },
        ];
      };
      payments: {
        Row: {
          amount: number;
          created_at: string;
          customer_id: string;
          for_month: string;
          id: string;
          method: Enums["payment_method"];
          notes: string | null;
          owner_id: string;
          paid_on: string;
        };
        Insert: {
          amount: number;
          created_at?: string;
          customer_id: string;
          for_month: string;
          id?: string;
          method?: Enums["payment_method"];
          notes?: string | null;
          owner_id?: string;
          paid_on?: string;
        };
        Update: Partial<Database["public"]["Tables"]["payments"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "payments_customer_fk"; columns: ["customer_id", "owner_id"]; isOneToOne: false; referencedRelation: "customers"; referencedColumns: ["id", "owner_id"] },
        ];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: Enums;
    CompositeTypes: { [_ in never]: never };
  };
};

type T = Database["public"]["Tables"];
export type Owner = T["owners"]["Row"];
export type Customer = T["customers"]["Row"];
export type Pause = T["pauses"]["Row"];
export type Payment = T["payments"]["Row"];
export type FoodType = Enums["food_type"];
export type MealPlan = Enums["meal_plan"];
export type PauseMeal = Enums["pause_meal"];
export type PaymentMethod = Enums["payment_method"];
export type CustomerStatus = Enums["customer_status"];

export const Constants = {
  public: {
    Enums: {
      customer_status: ["ACTIVE", "STOPPED"],
      food_type: ["VEG", "NON_VEG"],
      meal_plan: ["BREAKFAST", "LUNCH", "DINNER", "BREAKFAST_LUNCH", "LUNCH_DINNER", "BREAKFAST_LUNCH_DINNER"],
      pause_meal: ["BREAKFAST", "LUNCH", "DINNER", "ALL"],
      payment_method: ["CASH", "BANK_TRANSFER", "CARD", "OTHER"],
    },
  },
} as const;
