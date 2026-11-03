export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ProductCategory =
  | "tote"
  | "backpack"
  | "duffel"
  | "laptop-bag"
  | "cooler-bag"
  | "pouch"
  | "eco-bag";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  summary: string;
  description: string;
  image_url: string;
  gallery: Json;
  materials: Json;
  sizes: Json;
  customizations: Json;
  moq: number;
  lead_time_days: number;
  unit_price: number | null;
  currency: string;
  capacity_per_month: number | null;
  featured: boolean;
  published: boolean;
  sort_order: number;
  created_at: string;
};

export type InquiryStatus = "new" | "quoted" | "won" | "lost";

export type Inquiry = {
  id: string;
  reference: string;
  product_id: string | null;
  product_slug: string | null;
  company_name: string;
  contact_name: string;
  email: string;
  phone: string | null;
  country: string | null;
  quantity: number;
  material: string | null;
  target_price: number | null;
  currency: string;
  customizations: Json;
  message: string | null;
  status: InquiryStatus;
  created_at: string;
};

export type SiteSetting = {
  key: string;
  value: Json;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      products: {
        Row: Product;
        Insert: Omit<Product, "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Product>;
        Relationships: [];
      };
      inquiries: {
        Row: Inquiry;
        Insert: Omit<Inquiry, "id" | "reference" | "created_at" | "status" | "product_id"> & {
          id?: string;
          reference?: string;
          created_at?: string;
          status?: InquiryStatus;
          product_id?: string | null;
        };
        Update: Partial<Inquiry>;
        Relationships: [];
      };
      site_settings: {
        Row: SiteSetting;
        Insert: Omit<SiteSetting, "updated_at"> & { updated_at?: string };
        Update: Partial<SiteSetting>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      next_inquiry_reference: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
    };
    Enums: {
      product_category: ProductCategory;
      inquiry_status: InquiryStatus;
    };
    CompositeTypes: Record<string, never>;
  };
};

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (Database["public"]["Tables"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName]
  : PublicTableNameOrOptions extends keyof Database["public"]["Tables"]
    ? Database["public"]["Tables"][PublicTableNameOrOptions]
    : never;
