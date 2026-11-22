export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ProductCategory =
  | "canvas-bag"
  | "non-woven-bag"
  | "paper-bag"
  | "food-packaging"
  | "fabric-bag";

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
  use_cases: Json;
  industries: Json;
  business_models: Json;
  product_categories: Json;
  /**
   * The single main category of the product on the two-level product axis.
   * "product_categories" stays an auxiliary cross-link list only.
   *
   * Optional on the row: the seed catalogue stores the axis in the override
   * layer and the assembly step fills the two columns in.
   */
  main_category?: string | null;
  /** The single subcategory of the product on the two-level product axis. */
  subcategory?: string | null;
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

export type BankAccount = {
  id: number;
  currency: string;
  label: string;
  symbol: string;
  beneficiary: string;
  company_address: string;
  bank_name: string;
  account: string;
  swift: string;
  bank_address: string;
  iban: string | null;
  bank_country: string | null;
  routing_number: string | null;
  cnaps: string | null;
  intermediary_bank: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type ProformaStatus =
  | "draft"
  | "sent"
  | "viewed"
  | "partially_paid"
  | "paid"
  | "cancelled"
  | "expired";

export type ProformaItem = {
  description: string;
  material: string;
  quantity: number;
  unit: string;
  unit_price: number;
  image_url: string | null;
  sizes: { label: string; quantity: number }[];
};

export type ProformaInvoice = {
  id: string;
  pi_number: string;
  access_token: string;
  inquiry_id: string | null;
  customer_name: string;
  customer_company: string | null;
  customer_address: string | null;
  customer_phone: string | null;
  customer_email: string | null;
  currency: string;
  items: ProformaItem[];
  subtotal: number;
  shipping_amount: number;
  total_amount: number;
  deposit_rate: number;
  deposit_amount: number;
  paid_amount: number;
  balance_amount: number;
  shipping_method: string;
  payment_terms: string | null;
  lead_time_days: number;
  valid_until: string | null;
  status: ProformaStatus;
  notes: string | null;
  stripe_session_id: string | null;
  stripe_payment_url: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ProformaPaymentStatus = "pending" | "paid" | "failed" | "refunded";

export type ProformaPayment = {
  id: string;
  pi_id: string;
  amount: number;
  currency: string;
  method: "stripe" | "wire" | "other";
  status: ProformaPaymentStatus;
  stripe_session_id: string | null;
  stripe_payment_intent: string | null;
  paid_at: string | null;
  created_at: string;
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
      bank_accounts: {
        Row: BankAccount;
        Insert: Omit<
          BankAccount,
          "id" | "created_at" | "updated_at" | "iban" | "bank_country" | "routing_number" | "cnaps" | "intermediary_bank" | "notes"
        > & {
          id?: number;
          created_at?: string;
          updated_at?: string;
          iban?: string | null;
          bank_country?: string | null;
          routing_number?: string | null;
          cnaps?: string | null;
          intermediary_bank?: string | null;
          notes?: string | null;
        };
        Update: Partial<BankAccount>;
        Relationships: [];
      };
      proforma_invoices: {
        Row: ProformaInvoice;
        Insert: Omit<
          ProformaInvoice,
          "id" | "pi_number" | "access_token" | "created_at" | "updated_at" | "inquiry_id" | "stripe_session_id" | "stripe_payment_url" | "paid_at" | "status"
        > & {
          id?: string;
          pi_number?: string;
          access_token?: string;
          created_at?: string;
          updated_at?: string;
          inquiry_id?: string | null;
          stripe_session_id?: string | null;
          stripe_payment_url?: string | null;
          paid_at?: string | null;
          status?: ProformaStatus;
        };
        Update: Partial<ProformaInvoice>;
        Relationships: [];
      };
      proforma_payments: {
        Row: ProformaPayment;
        Insert: Omit<
          ProformaPayment,
          "id" | "created_at" | "paid_at" | "stripe_session_id" | "stripe_payment_intent" | "status" | "method"
        > & {
          id?: string;
          created_at?: string;
          paid_at?: string | null;
          stripe_session_id?: string | null;
          stripe_payment_intent?: string | null;
          status?: ProformaPaymentStatus;
          method?: ProformaPayment["method"];
        };
        Update: Partial<ProformaPayment>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      next_inquiry_reference: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      next_pi_number: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
    };
    Enums: {
      product_category: ProductCategory;
      inquiry_status: InquiryStatus;
      proforma_status: ProformaStatus;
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
