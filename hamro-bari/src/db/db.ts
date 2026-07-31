import fs from 'fs';
import path from 'path';
import bcryptjs from 'bcryptjs';
import { Customer, Admin, Product, Order, OrderDetail, AuditLog, ContactSettings, CustomerInquiry, Story } from '../types.js';

const DB_PATH = path.join(process.cwd(), 'db.json');

const DEFAULT_CONTACT_SETTINGS: ContactSettings = {
  phone: "+977 9841234567",
  email: "support@hamrobari.com",
  address: "Kalimati Fruit & Vegetable Market, Kathmandu, Nepal",
  hours: "Sun - Fri: 6:00 AM - 8:00 PM (NPT)",
  whatsapp: "+977 9841234567",
  updated_at: new Date().toISOString(),
  updated_by: "system"
};

const DEFAULT_STORIES: Story[] = [];

interface DbSchema {
  customers: Customer[];
  admins: Admin[];
  products: Product[];
  orders: Order[];
  order_details: OrderDetail[];
  inquiries: CustomerInquiry[];
  stories?: Story[];
  audit_logs: AuditLog[];
  contact_settings?: ContactSettings;
}

// Initial products array starts empty until listed by administrator in Inventory CRUD
const SEED_PRODUCTS: Omit<Product, 'product_id' | 'created_at'>[] = [];

class Database {
  private data: DbSchema = {
    customers: [],
    admins: [],
    products: [],
    orders: [],
    order_details: [],
    inquiries: [],
    audit_logs: []
  };

  constructor() {
    this.init();
  }

  private init() {
    if (fs.existsSync(DB_PATH)) {
      try {
        const raw = fs.readFileSync(DB_PATH, 'utf8');
        this.data = JSON.parse(raw);
        if (!this.data.contact_settings) {
          this.data.contact_settings = { ...DEFAULT_CONTACT_SETTINGS };
          this.save();
        }
        if (!this.data.inquiries) {
          this.data.inquiries = [];
          this.save();
        }
        if (!this.data.stories) {
          this.data.stories = [];
          this.save();
        } else {
          // Purge legacy mock default stories if present
          const mockTitles = [
            "Harvesting Wild Cliff Honey in Lamjung",
            "High-Altitude First Flush Tea Handpicking",
            "Artisanal Smoked Churpi from Langtang High Pastures"
          ];
          const initialCount = this.data.stories.length;
          this.data.stories = this.data.stories.filter(s => !mockTitles.includes(s.title));
          if (this.data.stories.length !== initialCount) {
            this.save();
          }
        }
      } catch (err) {
        console.error("Error reading database file, resetting to defaults", err);
        this.resetToDefaults();
      }
    } else {
      this.resetToDefaults();
    }
  }

  private resetToDefaults() {
    // Hash default admin password: 'admin123'
    const adminPasswordHash = bcryptjs.hashSync('admin123', 10);
    
    const admins: Admin[] = [
      {
        admin_id: 1,
        username: "adminUser", // admin account
        password_hash: adminPasswordHash,
        role: "admin",
        created_at: new Date().toISOString()
      },
      {
        admin_id: 2,
        username: "staffMember", // staff account
        password_hash: adminPasswordHash,
        role: "staff",
        created_at: new Date().toISOString()
      }
    ];

    // Zero-based customers array - no pre-seeded mock customers
    const customers: Customer[] = [];

    const products: Product[] = SEED_PRODUCTS.map((prod, i) => ({
      ...prod,
      product_id: i + 1,
      created_at: new Date().toISOString()
    }));

    // First audit log
    const audit_logs: AuditLog[] = [
      {
        log_id: 1,
        user_type: "system",
        user_id: null,
        username: "System Initialization",
        action: "Database Seeding",
        details: "Database successfully initialized in clean zero-based state with default administrator 'adminUser' and staff member 'staffMember'.",
        timestamp: new Date().toISOString()
      }
    ];

    this.data = {
      customers,
      admins,
      products,
      orders: [],
      order_details: [],
      inquiries: [],
      stories: [...DEFAULT_STORIES],
      audit_logs,
      contact_settings: { ...DEFAULT_CONTACT_SETTINGS }
    };

    this.save();
  }

  public save() {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (err) {
      console.error("Failed to commit database writes down to disk:", err);
    }
  }

  // AUDIT LOGGING HELPER
  public log(log: Omit<AuditLog, 'log_id' | 'timestamp'>) {
    const nextId = this.data.audit_logs.length > 0 
      ? Math.max(...this.data.audit_logs.map(l => l.log_id)) + 1 
      : 1;
    const newLog: AuditLog = {
      ...log,
      log_id: nextId,
      timestamp: new Date().toISOString()
    };
    this.data.audit_logs.unshift(newLog); // Put news at the very top
    this.save();
    return newLog;
  }

  // GETTERS
  public getCustomers(): Customer[] { return this.data.customers; }
  public getAdmins(): Admin[] { return this.data.admins; }
  public getProducts(): Product[] { return this.data.products; }
  public getOrders(): Order[] { return this.data.orders; }
  public getOrderDetails(): OrderDetail[] { return this.data.order_details; }
  public getAuditLogs(): AuditLog[] { return this.data.audit_logs; }

  // SETTERS / CREATORS
  public createCustomer(c: Omit<Customer, 'customer_id' | 'created_at' | 'role'>): Customer {
    const nextId = this.data.customers.length > 0 
      ? Math.max(...this.data.customers.map(item => item.customer_id)) + 1 
      : 1;
    const newCustomer: Customer = {
      ...c,
      customer_id: nextId,
      role: 'customer',
      is_verified: c.is_verified ?? false,
      created_at: new Date().toISOString()
    };
    this.data.customers.push(newCustomer);
    this.save();
    return newCustomer;
  }

  public updateCustomerVerification(id: number, isVerified?: boolean): Customer | null {
    const index = this.data.customers.findIndex(c => c.customer_id === id);
    if (index === -1) return null;
    const currentStatus = this.data.customers[index].is_verified ?? false;
    const nextStatus = typeof isVerified === 'boolean' ? isVerified : !currentStatus;
    this.data.customers[index].is_verified = nextStatus;
    this.save();
    return this.data.customers[index];
  }

  public updateCustomerProfile(id: number, data: Partial<Pick<Customer, 'name' | 'phone' | 'address' | 'email'>>): Customer | null {
    const index = this.data.customers.findIndex(c => c.customer_id === id);
    if (index === -1) return null;
    if (data.name !== undefined) this.data.customers[index].name = data.name.trim();
    if (data.phone !== undefined) this.data.customers[index].phone = data.phone.trim();
    if (data.address !== undefined) this.data.customers[index].address = data.address.trim();
    if (data.email !== undefined) this.data.customers[index].email = data.email.trim();
    this.save();
    return this.data.customers[index];
  }

  public createAdmin(a: Omit<Admin, 'admin_id' | 'created_at'>): Admin {
    const nextId = this.data.admins.length > 0 
      ? Math.max(...this.data.admins.map(item => item.admin_id)) + 1 
      : 1;
    const newAdmin: Admin = {
      ...a,
      admin_id: nextId,
      created_at: new Date().toISOString()
    };
    this.data.admins.push(newAdmin);
    this.save();
    return newAdmin;
  }

  public createProduct(p: Omit<Product, 'product_id' | 'created_at'>): Product {
    const nextId = this.data.products.length > 0 
      ? Math.max(...this.data.products.map(item => item.product_id)) + 1 
      : 1;
    const newProduct: Product = {
      ...p,
      product_id: nextId,
      created_at: new Date().toISOString()
    };
    this.data.products.push(newProduct);
    this.save();
    return newProduct;
  }

  public updateProduct(id: number, updates: Partial<Omit<Product, 'product_id' | 'created_at'>>): Product | null {
    const index = this.data.products.findIndex(p => p.product_id === id);
    if (index === -1) return null;
    this.data.products[index] = {
      ...this.data.products[index],
      ...updates
    };
    this.save();
    return this.data.products[index];
  }

  public deleteProduct(id: number): boolean {
    const initialLen = this.data.products.length;
    this.data.products = this.data.products.filter(p => p.product_id !== id);
    const success = this.data.products.length < initialLen;
    if (success) this.save();
    return success;
  }

  // ORDERS & DETAILS
  public createOrder(
    customerId: number, 
    totalAmount: number, 
    paymentMethod?: string, 
    deliveryAddress?: string,
    customerName?: string,
    customerPhone?: string,
    customerEmail?: string
  ): Order {
    const nextId = this.data.orders.length > 0
      ? Math.max(...this.data.orders.map(o => o.order_id)) + 1
      : 1;
    const newOrder: Order = {
      order_id: nextId,
      customer_id: customerId,
      order_date: new Date().toISOString(),
      total_amount: totalAmount,
      status: 'pending',
      payment_method: paymentMethod || 'Cash on Delivery',
      delivery_address: deliveryAddress || '',
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_email: customerEmail
    };
    this.data.orders.push(newOrder);
    this.save();
    return newOrder;
  }

  public createOrderDetail(detail: Omit<OrderDetail, 'detail_id'>): OrderDetail {
    const nextId = this.data.order_details.length > 0
      ? Math.max(...this.data.order_details.map(d => d.detail_id)) + 1
      : 1;
    const newDetail: OrderDetail = {
      ...detail,
      detail_id: nextId
    };
    this.data.order_details.push(newDetail);
    this.save();
    return newDetail;
  }

  public updateOrderStatus(id: number, status: Order['status'], cancelledBy?: string, cancellationReason?: string): Order | null {
    const orderIndex = this.data.orders.findIndex(o => o.order_id === id);
    if (orderIndex === -1) return null;
    this.data.orders[orderIndex].status = status;
    if (cancelledBy !== undefined) {
      this.data.orders[orderIndex].cancelled_by = cancelledBy;
    }
    if (cancellationReason !== undefined) {
      this.data.orders[orderIndex].cancellation_reason = cancellationReason;
    }
    this.save();
    return this.data.orders[orderIndex];
  }

  // CONTACT SETTINGS
  public getContactSettings(): ContactSettings {
    if (!this.data.contact_settings) {
      this.data.contact_settings = { ...DEFAULT_CONTACT_SETTINGS };
      this.save();
    }
    return this.data.contact_settings;
  }

  public updateContactSettings(updates: Partial<ContactSettings>, updatedBy: string = 'admin'): ContactSettings {
    const current = this.getContactSettings();
    this.data.contact_settings = {
      ...current,
      ...updates,
      updated_at: new Date().toISOString(),
      updated_by: updatedBy
    };
    this.save();
    return this.data.contact_settings;
  }

  // CUSTOMER INQUIRIES
  public getInquiries(): CustomerInquiry[] {
    if (!this.data.inquiries) {
      this.data.inquiries = [];
      this.save();
    }
    return this.data.inquiries;
  }

  public createInquiry(inquiry: Omit<CustomerInquiry, 'inquiry_id' | 'created_at' | 'status'> & { created_at?: string }): CustomerInquiry {
    if (!this.data.inquiries) this.data.inquiries = [];
    const nextId = this.data.inquiries.length > 0
      ? Math.max(...this.data.inquiries.map(i => i.inquiry_id)) + 1
      : 1;
    const newInquiry: CustomerInquiry = {
      name: inquiry.name,
      email_or_phone: inquiry.email_or_phone,
      message: inquiry.message,
      inquiry_id: nextId,
      status: 'unread',
      created_at: inquiry.created_at || new Date().toISOString()
    };
    this.data.inquiries.unshift(newInquiry); // Newest at top
    this.save();
    return newInquiry;
  }

  public updateInquiryStatus(id: number, status: 'unread' | 'read'): CustomerInquiry | null {
    if (!this.data.inquiries) return null;
    const index = this.data.inquiries.findIndex(i => i.inquiry_id === id);
    if (index === -1) return null;
    this.data.inquiries[index].status = status;
    this.save();
    return this.data.inquiries[index];
  }

  public deleteInquiry(id: number): boolean {
    if (!this.data.inquiries) return false;
    const initialLen = this.data.inquiries.length;
    this.data.inquiries = this.data.inquiries.filter(i => i.inquiry_id !== id);
    const success = this.data.inquiries.length < initialLen;
    if (success) this.save();
    return success;
  }

  // HAMRO KATHA (STORIES)
  public getStories(): Story[] {
    if (!this.data.stories) {
      this.data.stories = [];
      this.save();
    }
    return this.data.stories;
  }

  public createStory(s: Omit<Story, 'story_id' | 'created_at'>): Story {
    if (!this.data.stories) this.data.stories = [];
    const nextId = this.data.stories.length > 0
      ? Math.max(...this.data.stories.map(item => item.story_id)) + 1
      : 1;
    const newStory: Story = {
      ...s,
      story_id: nextId,
      created_at: new Date().toISOString()
    };
    this.data.stories.unshift(newStory); // Newest first
    this.save();
    return newStory;
  }

  public deleteStory(id: number): boolean {
    if (!this.data.stories) return false;
    const initialLen = this.data.stories.length;
    this.data.stories = this.data.stories.filter(s => s.story_id !== id);
    const success = this.data.stories.length < initialLen;
    if (success) this.save();
    return success;
  }

  // AUDIT LOG MANAGEMENT
  public deleteAuditLog(id: number): boolean {
    if (!this.data.audit_logs) return false;
    const initialLen = this.data.audit_logs.length;
    this.data.audit_logs = this.data.audit_logs.filter(l => l.log_id !== id);
    const success = this.data.audit_logs.length < initialLen;
    if (success) this.save();
    return success;
  }

  public clearAuditLogs(): void {
    this.data.audit_logs = [];
    this.save();
  }

  // RESET APP DATA / ZERO-BASED RESET
  public resetData(): void {
    this.data.customers = [];
    this.data.products = [];
    this.data.orders = [];
    this.data.order_details = [];
    this.data.inquiries = [];
    const nextLogId = this.data.audit_logs.length > 0 
      ? Math.max(...this.data.audit_logs.map(l => l.log_id)) + 1 
      : 1;
    this.data.audit_logs = [
      {
        log_id: nextLogId,
        user_type: "system",
        user_id: null,
        username: "System Governance",
        action: "APP_DATA_RESET",
        details: "Local application cache and registered accounts cleared. Database zeroed.",
        timestamp: new Date().toISOString()
      }
    ];
    this.save();
  }

  // DATABASE METRICS & BACKUP
  public getStorageSizeBytes(): number {
    try {
      if (fs.existsSync(DB_PATH)) {
        return fs.statSync(DB_PATH).size;
      }
    } catch {
      // fallback
    }
    return JSON.stringify(this.data).length;
  }

  public getFullExportData(): DbSchema {
    return this.data;
  }
}

export const db = new Database();
export default db;
