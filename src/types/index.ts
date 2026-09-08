export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'GUEST';
export type RoomType = 'STANDARD' | 'DELUXE' | 'SUITE' | 'PRESIDENTIAL';
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED';
export type PaymentMethod = 'ONLINE' | 'ON_SITE';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
export type NotificationType =
  | 'BOOKING_CREATED'
  | 'BOOKING_CONFIRMED'
  | 'BOOKING_CANCELLED'
  | 'CHECKED_IN'
  | 'CHECKED_OUT'
  | 'PAYMENT_CONFIRMED'
  | 'REVIEW_SUBMITTED'
  | 'GENERAL';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  role: Role;
  emailVerified: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface Room {
  id: string;
  roomNumber: string;
  name: string;
  type: RoomType;
  description: string;
  pricePerNight: number;
  capacity: number;
  floor: number;
  images: string[];
  amenities: string[];
  isAvailable: boolean;
  createdAt: string;
}

export interface Booking {
  id: string;
  userId: string;
  roomId: string;
  room: Partial<Room>;
  user?: Partial<User>;
  checkIn: string;
  checkOut: string;
  nights: number;
  totalAmount: number;
  status: BookingStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paystackRef?: string;
  specialRequests?: string;
  guestCount: number;
  payment?: Payment;
  review?: Review;
  createdAt: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  status: PaymentStatus;
  paystackRef?: string;
  channel?: string;
  paidAt?: string;
}

export interface Review {
  id: string;
  userId: string;
  bookingId: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
