import axios, {
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import Cookies from "js-cookie";
import {
  User,
  AuthResponse,
  Booking,
  Payment,
  Trip,
  CreateBookingRequest,
  SeatMap,
  PassengerDetail,
  Station,
  Route,
  Bus,
  CreateTripRequest,
  UpdateTripRequest,
  SearchTripsParams,
  DashboardStats,
  RevenueAnalytics,
  OperatorTrip,
  OperatorBooking,
  Seat,
  formatCurrency,
  toNumber,
  isValidAmount,
  parsePassengerDetails,
  getPassengerDisplayInfo,
} from "../types";

const NEXT_PUBLIC_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

class ApiClient {
  public client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: NEXT_PUBLIC_API_URL,
      headers: { "Content-Type": "application/json" },
      withCredentials: true,
    });

    this.setupInterceptors();
  }

  // ==========================================================
  //  INTERCEPTORS
  // ==========================================================
  private setupInterceptors() {
    // REQUEST
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = Cookies.get("auth_token");
        console.log("🔑 Axios sending token:", token, "for URL:", config.url);

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
          console.log("✅ Authorization header set");
        } else {
          console.warn("⚠️ No auth token found in cookies");
        }
        return config;
      },
      (error) => {
        console.error("❌ Request interceptor error:", error);
        return Promise.reject(error);
      }
    );

    // RESPONSE
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        console.log(
          "✅ Response received:",
          response.status,
          response.config.url
        );
        return response;
      },
      (error) => {
        const status = error.response?.status;
        console.error("❌ Response error:", {
          status,
          url: error.config?.url,
          message: error.response?.data?.message,
          headers: error.config?.headers,
        });

        if (status === 401 || status === 403) {
          console.error("🚫 Unauthorized/Forbidden — clearing token");
          Cookies.remove("auth_token", { path: "/" });
          if (typeof window !== "undefined") {
            window.location.href = "/auth/signin";
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // ==========================================================
  //  DATA TRANSFORMATION METHODS
  // ==========================================================
  private transformBookingData(booking: any): Booking {
    // Handle totalAmount with null safety
    let totalAmount: number | string | null = booking.totalAmount;

    if (totalAmount === null || totalAmount === undefined) {
      totalAmount = 0;
    }

    if (typeof totalAmount === "string" && !isNaN(parseFloat(totalAmount))) {
      totalAmount = totalAmount.trim();
    }

    // Transform passenger data
    let passengerDetails = booking.passengerDetails;

    // Parse passenger details if it's a string
    if (typeof passengerDetails === "string") {
      try {
        passengerDetails = JSON.parse(passengerDetails);
      } catch (e) {
        console.error("Error parsing passengerDetails:", e);
        passengerDetails = [];
      }
    }

    // Ensure trip data has proper relationships
    let trip = booking.trip;
    if (trip) {
      // Ensure route exists
      if (!trip.route) {
        trip.route = {
          id: trip.routeId || "unknown",
          originId: "unknown",
          destinationId: "unknown",
          distance: 0,
          estimatedDuration: 0,
          origin: {
            id: "unknown",
            city: "Unknown City",
            name: "Unknown Station",
            address: "",
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          destination: {
            id: "unknown",
            city: "Unknown City",
            name: "Unknown Station",
            address: "",
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      }

      // Ensure bus exists
      if (!trip.bus) {
        trip.bus = {
          id: trip.busId || "unknown",
          name: "Standard Bus",
          licensePlate: "N/A",
          capacity: trip.capacity || 40,
          amenities: ["AC", "Reclining Seats"],
          isActive: true,
          createdAt: new Date().toISOString(),
        };
      }
    }

    const transformedBooking: Booking = {
      ...booking,
      totalAmount,
      passengerDetails,
      trip,
      seatCount:
        typeof booking.seatCount === "string"
          ? parseInt(booking.seatCount, 10)
          : booking.seatCount || 0,
    };

    // Generate passenger display info
    transformedBooking.passengers = getPassengerDisplayInfo(transformedBooking);

    return transformedBooking;
  }

  // ==========================================================
  //  AUTH
  // ==========================================================
  async signUp(data: {
    email: string;
    password: string;
    role: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    nationality?: string;
    licensePlate?: string;
    busType?: string;
    driverPhone?: string;
  }): Promise<AuthResponse> {
    const res = await this.client.post("/auth/signup", data);
    return res.data;
  }

  async signIn(data: { email: string; password: string }): Promise<any> {
    try {
      console.log("🚀 Sending login request:", data);
      const res = await this.client.post("/auth/signin", data);

      console.log("📥 Login response:", res.data);

      if (res.data?.access_token) {
        Cookies.set("auth_token", res.data.access_token, {
          expires: 7,
          path: "/",
          sameSite: "lax",
        });
      }

      return res.data;
    } catch (error: any) {
      console.error("❌ Response error:", error.response?.data || error);
      throw error;
    }
  }

  async verifyOtp(data: { email: string; otp: string }): Promise<AuthResponse> {
    const res = await this.client.post("/auth/verify-otp", data);
    return res.data;
  }

  async getProfile(): Promise<User> {
    const res = await this.client.get("/auth/profile");
    return res.data;
  }

  async updateProfile(data: Partial<User>): Promise<User> {
    const res = await this.client.patch("/auth/profile", data);
    return res.data;
  }

  // ==========================================================
  //  BOOKINGS
  // ==========================================================
  async getMyBookings(): Promise<Booking[]> {
    console.log("📡 GET /bookings");
    const res = await this.client.get("/bookings");
    console.log("📥 Bookings:", res.data);

    const bookings = Array.isArray(res.data) ? res.data : [];
    return bookings.map((booking) => this.transformBookingData(booking));
  }

  async getBookingDetails(id: string): Promise<Booking> {
    const res = await this.client.get(`/bookings/${id}`);
    return this.transformBookingData(res.data);
  }

  async createBooking(data: CreateBookingRequest): Promise<Booking> {
    try {
      console.log("📤 Creating booking with data:", data);

      // Validate seat selection before sending
      if (!data.passengers || data.passengers.length === 0) {
        throw new Error("No passengers selected");
      }

      // Helper function to validate UUID
      const isValidUUID = (uuid: string): boolean => {
        const uuidRegex =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        return uuidRegex.test(uuid);
      };

      // Get user ID from localStorage or auth token
      const getCurrentUserId = async (): Promise<string> => {
        if (typeof window !== "undefined") {
          const userData = localStorage.getItem("user");
          if (userData) {
            try {
              const user = JSON.parse(userData);
              if (user.id && isValidUUID(user.id)) {
                return user.id;
              }
            } catch (error) {
              console.error("Error parsing user data:", error);
            }
          }

          const token = Cookies.get("auth_token");
          if (token) {
            try {
              const payload = JSON.parse(atob(token.split(".")[1]));
              if (payload.sub && isValidUUID(payload.sub)) {
                return payload.sub;
              }
              if (payload.userId && isValidUUID(payload.userId)) {
                return payload.userId;
              }
              if (payload.id && isValidUUID(payload.id)) {
                return payload.id;
              }
            } catch (error) {
              console.error("Error decoding token:", error);
            }
          }

          console.log("🔄 Fetching user profile to get ID...");
          try {
            const profile = await this.getProfile();
            if (profile.id && isValidUUID(profile.id)) {
              localStorage.setItem("user", JSON.stringify(profile));
              return profile.id;
            }
          } catch (profileError) {
            console.error("Error fetching profile:", profileError);
          }
        }

        throw new Error("Unable to get user ID. Please sign in again.");
      };

      const currentUserId = await getCurrentUserId();
      console.log("🔑 Using user ID:", currentUserId);

      // Ensure each passenger has required fields including nationality
      const passengersWithSeats = data.passengers.map((passenger, index) => ({
        ...passenger,
        seatNumber: data.seatNumbers?.[index] || `SEAT-${index + 1}`,
        nationality: passenger.nationality || "Unknown",
      }));

      const bookingData = {
        ...data,
        passengers: passengersWithSeats,
        userId: currentUserId,
      };

      console.log("📤 Final booking data:", bookingData);

      // Real-time seat validation before creating booking
      const seatValidation = await this.validateSeatAvailability(
        data.tripId,
        data.seatNumbers
      );

      if (!seatValidation.available) {
        throw new Error(
          seatValidation.message || "Selected seats are no longer available"
        );
      }

      const res = await this.client.post("/bookings", bookingData);
      console.log("✅ Booking created successfully:", res.data);
      return this.transformBookingData(res.data);
    } catch (error: any) {
      console.error("❌ Booking creation failed:", error);

      if (error.response?.status === 400) {
        const errorMessage = error.response?.data?.message || "Booking failed";
        console.error("❌ Backend validation errors:", error.response?.data);

        if (
          errorMessage.includes("already booked") ||
          errorMessage.includes("no longer available")
        ) {
          throw new Error(
            "Some seats are no longer available. Please refresh and select different seats."
          );
        } else if (errorMessage.includes("not scheduled")) {
          throw new Error("This trip is no longer available for booking.");
        } else if (
          errorMessage.includes("UUID") ||
          errorMessage.includes("user")
        ) {
          throw new Error("Authentication error. Please sign in again.");
        } else {
          throw new Error(errorMessage);
        }
      }

      if (error.message.includes("Unable to get user ID")) {
        throw new Error("Authentication error. Please sign in again.");
      }

      throw new Error(
        error.response?.data?.message || "Booking failed. Please try again."
      );
    }
  }

  async cancelBooking(id: string): Promise<Booking> {
    const res = await this.client.delete(`/bookings/${id}/cancel`);
    return this.transformBookingData(res.data);
  }

  async validateSeatAvailability(
    tripId: string,
    seatNumbers: string[]
  ): Promise<{
    available: boolean;
    bookedSeats: string[];
    message?: string;
  }> {
    try {
      const res = await this.client.post(`/trips/${tripId}/validate-seats`, {
        seatNumbers,
      });
      return res.data;
    } catch (error: any) {
      console.error("Seat validation failed:", error);
      throw new Error(
        error.response?.data?.message || "Seat validation failed"
      );
    }
  }

  async validateBookingForPayment(bookingId: string): Promise<{
    valid: boolean;
    message?: string;
    booking?: Booking;
  }> {
    try {
      const res = await this.client.get(
        `/bookings/${bookingId}/validate-payment`
      );
      return res.data;
    } catch (error: any) {
      console.error("Booking validation failed:", error);
      throw new Error(
        error.response?.data?.message || "Booking validation failed"
      );
    }
  }

  // ==========================================================
  //  TRIPS
  // ==========================================================
  async searchTrips(params: SearchTripsParams): Promise<Trip[]> {
    try {
      console.log("🔍 Searching trips:", params);

      if (
        !params.originCity ||
        !params.destinationCity ||
        !params.departureDate
      ) {
        console.warn("⚠ Missing required search parameters");
        return [];
      }

      const allTrips = await this.getAllTrips();

      const filtered = allTrips.filter((trip) => {
        const o = trip.route?.origin?.city?.toLowerCase();
        const d = trip.route?.destination?.city?.toLowerCase();

        return (
          o?.includes(params.originCity.toLowerCase()) &&
          d?.includes(params.destinationCity.toLowerCase()) &&
          trip.departureDate === params.departureDate
        );
      });

      return filtered;
    } catch (e: any) {
      console.error("❌ searchTrips failed:", e);
      return [];
    }
  }

  async getAvailableSeats(tripId: string): Promise<number> {
    try {
      const res = await this.client.get(`/trips/${tripId}/available-seats`);
      return res.data;
    } catch {
      const trip = await this.getTripById(tripId);
      return trip.capacity || 0;
    }
  }

  async getSeatMap(tripId: string): Promise<SeatMap> {
    try {
      console.log("🔍 Fetching seat map for trip:", tripId);

      const res = await this.client.get(`/trips/${tripId}/seat-map`);
      console.log("✅ Raw seat map API response:", res);
      console.log("✅ Seat map data structure:", res.data);

      if (
        res.data &&
        Array.isArray(res.data.seatMap) &&
        res.data.seatMap.length > 0
      ) {
        console.log(`✅ Found ${res.data.seatMap.length} seats in response`);
        return res.data;
      } else if (
        res.data &&
        Array.isArray(res.data.seats) &&
        res.data.seats.length > 0
      ) {
        console.log(
          `✅ Found ${res.data.seats.length} seats in 'seats' property`
        );
        return {
          ...res.data,
          seatMap: res.data.seats,
        };
      } else if (Array.isArray(res.data) && res.data.length > 0) {
        console.log(
          `✅ Response is direct seat array with ${res.data.length} seats`
        );
        return {
          tripId,
          bus: {} as any,
          totalSeats: res.data.length,
          availableSeats: res.data.filter((s: any) => s.available).length,
          seatMap: res.data,
        };
      } else {
        console.warn("⚠️ Seat map response has no seats, creating fallback");
        return this.createFallbackSeatMap(tripId);
      }
    } catch (error: any) {
      console.error("❌ Failed to get seat map:", error);
      console.error("❌ Error details:", error.response?.data);

      try {
        const trip = await this.getTripById(tripId);
        console.log(
          "✅ Got trip for fallback seat map, capacity:",
          trip.capacity
        );
        return this.createFallbackSeatMap(tripId, trip);
      } catch (tripError) {
        console.error("❌ Could not get trip for fallback:", tripError);
        return this.createFallbackSeatMap(tripId);
      }
    }
  }

  private createFallbackSeatMap(tripId: string, trip?: any): SeatMap {
    const capacity = trip?.bus?.capacity || trip?.capacity || 40;
    const availableSeats = trip?.capacity || capacity;

    console.log(`🔄 Creating fallback seat map with ${capacity} seats`);

    const seatMap: SeatMap = {
      tripId,
      bus: trip?.bus || {
        id: "unknown",
        name: trip?.bus?.name || "Standard Bus",
        licensePlate: trip?.bus?.licensePlate || "N/A",
        capacity: capacity,
        amenities: trip?.bus?.amenities || [
          "AC",
          "Reclining Seats",
          "USB Charging",
        ],
        isActive: true,
        createdAt: new Date().toISOString(),
      },
      totalSeats: capacity,
      availableSeats: availableSeats,
      seatMap: this.generateDefaultSeats(capacity, availableSeats),
    };

    console.log("✅ Created fallback seat map with seats:", seatMap.seatMap);
    return seatMap;
  }

  private generateDefaultSeats(
    capacity: number,
    availableSeats: number = capacity
  ): Seat[] {
    const seats: Seat[] = [];

    console.log(`🔄 Generating ${capacity} default seats`);

    for (let i = 1; i <= capacity; i++) {
      const row = Math.ceil(i / 4);
      const positionInRow = (i - 1) % 4;

      let type: "WINDOW" | "AISLE" | "MIDDLE";
      if (positionInRow === 0 || positionInRow === 3) {
        type = "WINDOW";
      } else {
        type = "AISLE";
      }

      const available = i <= availableSeats;
      const seatNumber = `${row}${String.fromCharCode(65 + positionInRow)}`;

      seats.push({
        seatNumber: seatNumber,
        available: available,
        type: type,
      });

      console.log(
        `   Seat ${seatNumber}: ${available ? "available" : "booked"} (${type})`
      );
    }

    console.log(`✅ Generated ${seats.length} default seats`);
    return seats;
  }

  // ==========================================================
  //  PAYMENTS
  // ==========================================================
  async createPayment(data: {
    bookingId: string;
    amount: number;
    method: "CARD" | "STRIPE" | "MOCK";
    token?: string;
  }): Promise<Payment> {
    try {
      console.log("💰 Creating payment with data:", data);

      // Always include a token to satisfy backend validation
      const payload = {
        bookingId: data.bookingId,
        amount: data.amount,
        method: data.method,
        token: data.token || "mock_token_" + Date.now(), // Always provide a token
      };

      console.log("💰 Sending payment payload:", payload);

      const res = await this.client.post("/payments", payload);
      console.log("✅ Payment created successfully:", res.data);
      return res.data;
    } catch (error: any) {
      console.error("❌ Payment creation failed:", error);
      console.error("❌ Error response:", error.response?.data);
      throw error;
    }
  }

  async confirmPayment(paymentId: string): Promise<Payment> {
    try {
      console.log("✅ Confirming payment:", paymentId);
      const res = await this.client.patch(`/payments/${paymentId}/confirm`);
      console.log("✅ Payment confirmed:", res.data);
      return res.data;
    } catch (error: any) {
      console.error("❌ Payment confirmation failed:", error);
      throw error;
    }
  }

  // In lib/api.ts
  async completeBooking(
    bookingId: string,
    paymentId: string
  ): Promise<Booking> {
    try {
      console.log("✅ Completing booking:", bookingId);
      const res = await this.client.patch(`/bookings/${bookingId}/complete`, {
        paymentId,
      });
      console.log("✅ Booking completed:", res.data);
      return this.transformBookingData(res.data);
    } catch (error: any) {
      console.error("❌ Booking completion failed:", error);
      throw error;
    }
  }

  // ==========================================================
  //  STATIONS
  // ==========================================================

  async getStations(): Promise<Station[]> {
    const res = await this.client.get("/stations");
    return Array.isArray(res.data) ? res.data : [];
  }

  async createStation(data: {
    city: string;
    name: string;
    address: string;
  }): Promise<Station> {
    try {
      const testCases = [
        { city: data.city, name: data.name, address: data.address },
        {
          city: data.city,
          name: data.name,
          address: data.address,
          isActive: true,
        },
        {
          city_name: data.city,
          station_name: data.name,
          station_address: data.address,
        },
        {
          cityName: data.city,
          stationName: data.name,
          location: data.address,
        },
        { city: data.city, name: data.name },
      ];

      for (const test of testCases) {
        try {
          const res = await this.client.post("/stations", test);
          return res.data;
        } catch {}
      }

      throw new Error("All station field formats failed.");
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message || "Station creation error"
      );
    }
  }

  async updateStation(id: string, data: Partial<Station>) {
    const res = await this.client.patch(`/stations/${id}`, data);
    return res.data;
  }

  async deleteStation(id: string) {
    await this.client.delete(`/stations/${id}`);
  }

  // ==========================================================
  //  ROUTES
  // ==========================================================
  async getRoutes(): Promise<Route[]> {
    const res = await this.client.get("/routes");
    return Array.isArray(res.data) ? res.data : [];
  }

  async createRoute(data: {
    originId: string;
    destinationId: string;
    distance: number;
    estimatedDuration: number;
  }) {
    const res = await this.client.post("/routes", data);
    return res.data;
  }

  async updateRoute(id: string, data: Partial<Route>) {
    const res = await this.client.patch(`/routes/${id}`, data);
    return res.data;
  }

  async deleteRoute(id: string) {
    await this.client.delete(`/routes/${id}`);
  }

  // ==========================================================
  //  BUSES
  // ==========================================================
  async getBuses(): Promise<Bus[]> {
    const res = await this.client.get("/buses");
    return Array.isArray(res.data) ? res.data : [];
  }

  async createBus(data: {
    name: string;
    licensePlate: string;
    capacity: number;
    amenities: string[];
  }) {
    const backendData = {
      name: data.name,
      licensePlate: data.licensePlate,
      capacity: data.capacity,
      amenities: data.amenities,
      isActive: true,
    };

    const res = await this.client.post("/buses", backendData);
    return res.data;
  }

  async updateBus(id: string, data: Partial<Bus>) {
    const res = await this.client.patch(`/buses/${id}`, data);
    return res.data;
  }

  async deleteBus(id: string) {
    await this.client.delete(`/buses/${id}`);
  }

  // ==========================================================
  //  TRIPS MANAGEMENT
  // ==========================================================
  async createTrip(data: {
    routeId: string;
    busId: string;
    departureDate: string;
    departureTime: string;
    arrivalTime: string;
    price: number;
    capacity: number;
  }): Promise<Trip> {
    try {
      console.log("📤 Creating trip with data:", data);

      const payload = {
        routeId: data.routeId,
        busId: data.busId,
        departureDate: data.departureDate,
        departureTime: data.departureTime,
        arrivalTime: data.arrivalTime,
        price: Number(data.price),
        capacity: Number(data.capacity),
        status: "SCHEDULED",
      };

      console.log("🔄 Sending payload:", payload);
      const res = await this.client.post("/trips", payload);
      console.log("✅ Trip created successfully");
      return res.data;
    } catch (error: any) {
      console.error("❌ Failed to create trip:", error);
      console.error("❌ Error details:", error.response?.data);
      throw error;
    }
  }

  async getAllTrips(): Promise<Trip[]> {
    try {
      const res = await this.client.get("/trips");
      return Array.isArray(res.data) ? res.data : [];
    } catch (error: any) {
      console.error("❌ Failed to load trips:", error);
      return [];
    }
  }

  async getTripById(id: string): Promise<Trip> {
    const res = await this.client.get(`/trips/${id}`);
    return res.data;
  }

  async updateTrip(id: string, data: any): Promise<Trip> {
    const res = await this.client.patch(`/trips/${id}`, data);
    return res.data;
  }

  async deleteTrip(id: string): Promise<void> {
    await this.client.delete(`/trips/${id}`);
  }

  // ==========================================================
  //  OPERATOR
  // ==========================================================
  async getOperatorTrips(): Promise<OperatorTrip[]> {
    const res = await this.client.get("/trips/operator/my-trips");
    return res.data;
  }

  async getOperatorBookings(tripId?: string): Promise<OperatorBooking[]> {
    const params = tripId ? { tripId } : {};
    const res = await this.client.get("/bookings/operator", {
      params,
    });
    return res.data;
  }

  // ==========================================================
  //  DASHBOARD
  // ==========================================================
  async getDashboardStats(): Promise<DashboardStats> {
    const res = await this.client.get("/dashboard/stats");
    return res.data;
  }

  async getRevenueAnalytics(timeframe: string): Promise<RevenueAnalytics> {
    const res = await this.client.get(
      `/dashboard/revenue?timeframe=${timeframe}`
    );
    return res.data;
  }

  // ==========================================================
  //  UTILITY
  // ==========================================================
  async testEndpoint(endpoint: string, method: string = "GET", data?: any) {
    let res;
    switch (method.toUpperCase()) {
      case "GET":
        res = await this.client.get(endpoint);
        break;
      case "POST":
        res = await this.client.post(endpoint, data);
        break;
      case "PUT":
        res = await this.client.put(endpoint, data);
        break;
      case "DELETE":
        res = await this.client.delete(endpoint);
        break;
    }
    return res!.data;
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.client.get("/");
      return true;
    } catch {
      return false;
    }
  }
}

// EXPORT CLIENT with utility functions
export const api = new ApiClient();
export const apiClient = new ApiClient();
export {
  formatCurrency,
  toNumber,
  isValidAmount,
  parsePassengerDetails,
  getPassengerDisplayInfo,
};
export default api;
