// ✅ Currency amount type with nullable support
export type CurrencyAmount = number | string | null | undefined;

// ✅ User entity matches your NestJS Auth + Profile structure
export interface User {
  id: string;
  email: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  nationality?: string;
  role: "Passenger" | "Operator" | "Admin";
  isActive?: boolean;
  profileImage?: string | null;
  createdAt?: string;
  updatedAt?: string;
  profile?: any;
  otpCode?: string;
  otpExpiresAt?: string;
  licensePlate?: string;
  busType?: string;
  driverPhone?: string;
}

// ✅ Station entity
export interface Station {
  id: string;
  city: string;
  name: string;
  address?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ✅ Route entity
export interface Route {
  id: string;
  originId: string;
  destinationId: string;
  distance: number;
  estimatedDuration: number;
  origin: Station;
  destination: Station;
  createdAt: string;
  updatedAt: string;
}

// ✅ Bus entity
export interface Bus {
  id: string;
  name: string;
  licensePlate: string;
  capacity: number;
  amenities: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

// ✅ Trip entity - Updated to match backend with proper relationships
export interface Trip {
  id: string;
  routeId: string;
  busId: string;
  route: Route;
  bus: Bus;
  departureDate: string;
  date?: string; // Add optional date property for compatibility
  departureTime: string;
  arrivalTime: string;
  price: number;
  capacity: number;
  status: "SCHEDULED" | "DEPARTED" | "COMPLETED" | "CANCELLED";
  createdAt: string;
  updatedAt?: string;
  availableSeats?: number;
}

// ✅ Passenger detail for booking
export interface PassengerDetail {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  idNumber: string;
  nationality?: string;
  seatNumber?: string;
}

// ✅ Passenger info for display
export interface PassengerInfo {
  name: string;
  email: string;
  phone: string;
  nationality: string;
  seatNumber?: string;
}

// ✅ FIXED: Booking entity with proper relationships and null handling
export interface Booking {
  id: string;
  tripId: string;
  userId: string;
  pnr: string;
  seatCount: number;
  totalAmount: number | string | null;
  status:
    | "PENDING"
    | "CONFIRMED"
    | "CANCELLED"
    | "EXPIRED"
    | "TICKETED"
    | "PAID"
    | "FAILED"
    | "REFUNDED";
  passengerDetails: PassengerDetail[] | string; // Can be string (JSON) or array
  passengers?: PassengerInfo[];
  trip?: Trip;
  user?: User;
  payment?: Payment;
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
  bookingSeats?: any[];
  seats?: string[];
}

// ✅ Payment entity - Updated to match backend
export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  method: "CARD" | "STRIPE" | "MOCK";
  status: "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";
  transactionId?: string;
  createdAt: string;
  updatedAt?: string;
}

// ✅ Auth response
export interface AuthResponse {
  access_token?: string;
  refresh_token?: string;
  user?: User;
  message?: string;
  requiresOtp?: boolean;
  email?: string;
}

export interface LoginOtpResponse {
  message: string;
  requiresOtp: boolean;
  email: string;
}

export interface LoginSuccessResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

// ✅ Search parameters
export interface SearchTripsParams {
  originCity: string;
  destinationCity: string;
  departureDate: string;
  passengerCount?: number | string;
}

// ✅ Create booking request
export interface CreateBookingRequest {
  tripId: string;
  seatNumbers: string[];
  seatCount: number;
  passengers: PassengerDetail[];
  totalAmount?: number;
  userId?: string;
}

// ✅ Seat map
export interface SeatMap {
  tripId: string;
  bus: Bus;
  totalSeats: number;
  availableSeats: number;
  seatMap: Seat[];
}

export interface Seat {
  seatNumber: string;
  available: boolean;
  type: "WINDOW" | "AISLE" | "MIDDLE";
  price?: number;
}

// ✅ Currency formatting utilities
export const formatCurrency = (amount: CurrencyAmount): string => {
  if (amount === null || amount === undefined) {
    return "$0.00";
  }

  if (typeof amount === "number") {
    return `$${amount.toFixed(2)}`;
  }

  if (typeof amount === "string") {
    // Remove any non-numeric characters except decimal point and minus
    const cleaned = amount.replace(/[^\d.-]/g, "");
    const parsed = parseFloat(cleaned);
    return `$${isNaN(parsed) ? "0.00" : parsed.toFixed(2)}`;
  }

  return "$0.00";
};

// ✅ Convert to number for calculations (with null safety)
export const toNumber = (amount: CurrencyAmount): number => {
  if (amount === null || amount === undefined) {
    return 0;
  }

  if (typeof amount === "number") {
    return amount;
  }

  if (typeof amount === "string") {
    const cleaned = amount.replace(/[^\d.-]/g, "");
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  }

  return 0;
};

// ✅ Check if amount is valid
export const isValidAmount = (amount: CurrencyAmount): boolean => {
  if (amount === null || amount === undefined) {
    return false;
  }

  if (typeof amount === "number") {
    return !isNaN(amount) && isFinite(amount);
  }

  if (typeof amount === "string") {
    const cleaned = amount.replace(/[^\d.-]/g, "");
    const parsed = parseFloat(cleaned);
    return !isNaN(parsed) && isFinite(parsed);
  }

  return false;
};

// ✅ Parse passenger details from string or object
export const parsePassengerDetails = (
  passengerDetails: PassengerDetail[] | string
): PassengerDetail[] => {
  if (typeof passengerDetails === "string") {
    try {
      return JSON.parse(passengerDetails);
    } catch (error) {
      console.error("Error parsing passenger details:", error);
      return [];
    }
  }
  return passengerDetails || [];
};

// ✅ Get passenger display info
export const getPassengerDisplayInfo = (booking: Booking): PassengerInfo[] => {
  const details = parsePassengerDetails(booking.passengerDetails);

  return details.map((passenger) => ({
    name: `${passenger.firstName} ${passenger.lastName}`.trim(),
    email: passenger.email,
    phone: passenger.phone,
    nationality: passenger.nationality || "Unknown",
    seatNumber: passenger.seatNumber,
  }));
};

// ✅ Get station names safely
export const getOriginCity = (booking: Booking): string => {
  return booking.trip?.route?.origin?.city || "Unknown City";
};

export const getDestinationCity = (booking: Booking): string => {
  return booking.trip?.route?.destination?.city || "Unknown City";
};

export const getOriginStationName = (booking: Booking): string => {
  return booking.trip?.route?.origin?.name || "Main Station";
};

export const getDestinationStationName = (booking: Booking): string => {
  return booking.trip?.route?.destination?.name || "Main Station";
};

// ✅ Get seat numbers safely
export const getSeatNumbers = (booking: Booking): string => {
  if (booking.seats && booking.seats.length > 0) {
    return booking.seats.join(", ");
  }

  const passengers = getPassengerDisplayInfo(booking);
  const seatNumbers = passengers
    .map((p) => p.seatNumber)
    .filter(Boolean) as string[];

  return seatNumbers.length > 0
    ? seatNumbers.join(", ")
    : `${booking.seatCount} seats`;
};

// ✅ Standard API response wrapper
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

// ✅ Admin/Operator Types
export interface CreateTripRequest {
  routeId: string;
  busId: string;
  departureDate: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  capacity: number;
  status?: "SCHEDULED" | "DEPARTED" | "COMPLETED" | "CANCELLED";
}

export interface UpdateTripRequest {
  price?: number;
  status?: string;
  departureTime?: string;
  arrivalTime?: string;
  capacity?: number;
}

export interface CreateStationRequest {
  city: string;
  name: string;
  address: string;
}

export interface CreateRouteRequest {
  originId: string;
  destinationId: string;
  distance: number;
  estimatedDuration: number;
}

export interface CreateBusRequest {
  name: string;
  licensePlate: string;
  capacity: number;
  amenities: string[];
  type?: string;
  driverPhone?: string;
}

// ✅ Dashboard Stats
export interface DashboardStats {
  totalBookings: number;
  totalRevenue: number;
  activeTrips: number;
  availableBuses: number;
  pendingBookings?: number;
  completedTrips?: number;
}

// ✅ Revenue Analytics
export interface RevenueData {
  date: string;
  revenue: number;
  bookings: number;
}

export interface RevenueAnalytics {
  period: string;
  totalRevenue: number;
  totalBookings: number;
  data: RevenueData[];
}

// ✅ Operator-specific types
export interface OperatorTrip extends Trip {
  bookingsCount: number;
  revenue: number;
  occupancyRate: number;
}

export interface OperatorBooking extends Booking {
  operatorNotes?: string;
  specialRequirements?: string;
}

// ✅ Login Credentials
export interface LoginCredentials {
  email: string;
  password: string;
}

// ✅ Register Payload
export interface RegisterPayload {
  email: string;
  password: string;
  role: "Passenger" | "Operator" | "Admin";
  firstName?: string;
  lastName?: string;
  phone?: string;
  nationality?: string;
  licensePlate?: string;
  busType?: string;
  driverPhone?: string;
}

// ✅ Filter Types
export interface BookingFilter {
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  tripId?: string;
}

export interface TripFilter {
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  routeId?: string;
  busId?: string;
}

// ✅ Pagination Types
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

// ✅ Alias for compatibility
export type SearchParams = SearchTripsParams;
