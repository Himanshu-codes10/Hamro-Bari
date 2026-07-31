// Shared TypeScript Interfaces for Hamro Bari Agricultural E-Commerce

// Database Tables Match
export interface Customer {
  customer_id: number;
  name: string;
  email: string;
  phone: string;
  address?: string;
  password_hash?: string; // Opted out in Client exposures
  role: 'customer';
  created_at: string;
  is_verified?: boolean;
}

export interface Admin {
  admin_id: number;
  username: string;
  password_hash?: string; // Opted out in Client exposures
  role: 'admin' | 'staff'; // Supported levels of RBAC
  created_at: string;
}

export interface Product {
  product_id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  stock_quantity: number;
  image_url: string;
  created_at: string;
}

export interface Order {
  order_id: number;
  customer_id: number;
  order_date: string;
  total_amount: number;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  customer_name?: string; // Populated on admin joins
  customer_email?: string;
  customer_phone?: string;
  delivery_address?: string;
  payment_method?: 'Cash on Delivery' | 'eSewa' | 'Khalti' | 'Card Payment' | string;
  product_names?: string;
  cancelled_by?: 'customer' | 'admin' | string;
  cancellation_reason?: string;
  rating?: number;
  rating_comment?: string;
  rating_date?: string;
}

export interface OrderDetail {
  detail_id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  product_name?: string; // Join helper
  image_url?: string; // Join helper
}

export interface AuditLog {
  log_id: number;
  user_type: 'customer' | 'admin' | 'staff' | 'system';
  user_id: number | null;
  username: string;
  action: string;
  details: string;
  ip_address?: string | null;
  timestamp: string;
}

export interface ContactSettings {
  phone: string;
  email: string;
  address: string;
  hours: string;
  whatsapp: string;
  updated_at?: string;
  updated_by?: string;
}

export interface CustomerInquiry {
  inquiry_id: number;
  name: string;
  email_or_phone: string;
  message: string;
  status: 'unread' | 'read';
  created_at: string;
}

export interface Story {
  story_id: number;
  title: string;
  author_or_location?: string;
  image_url: string;
  body_text: string;
  linked_product_id?: number | null;
  created_at: string;
}

// Client Side Cart Representation
export interface CartItem {
  product: Product;
  quantity: number;
}

// JWT Token Payload structure
export interface AuthUser {
  id: number;
  username_or_email: string;
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  role: 'customer' | 'staff' | 'admin';
  is_verified?: boolean;
}
