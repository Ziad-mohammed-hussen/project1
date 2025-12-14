import { LucideIcon } from 'lucide-react';

export type Language = 'ar' | 'en';
export type Role = 'student' | 'admin' | null;
export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'picked_up' | 'cancelled' | 'unclaimed';
export type PaymentMethod = 'cash' | 'online';
export type DiningMode = 'dine_in' | 'takeaway';

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  isDiscounted?: boolean;
  popularity: number; // For trending items logic
}

export interface CartItem extends MenuItem {
  quantity: number;
  notes?: string;
}

export interface Order {
  id: string;
  studentId: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  timestamp: number;
  estimatedTime?: number; // in minutes
  isDelayed?: boolean;
  notes?: string;
  rating?: number; // 1-5 stars
  feedback?: string;
  diningMode?: DiningMode; // New: Dine in or Takeaway
  guests?: number;         // New: Number of people if dining in
  isSeated?: boolean;      // New: Is the student currently occupying seats?
}

export interface StudentProfile {
  id: string;
  name: string;
  email?: string;     // Added for auth
  password?: string;  // Added for auth
  universityId: string;
  violations: number;
  isLocked: boolean;
  favorites: string[]; // array of item IDs
}

export interface Feature {
  title: string;
  description: string;
  icon: LucideIcon;
}

export interface Step {
  number: string;
  title: string;
  description: string;
}

export interface Benefit {
  title: string;
  description: string;
}

export interface LogEntry {
  time: string;
  user: string;
  action: string;
  details: string;
}

export interface AdminNotification {
  id: string;
  message: string;
  timestamp: number;
  isRead: boolean;
  type: 'stock' | 'system';
}
