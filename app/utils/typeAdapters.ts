import {
  Booking,
  Trip,
  User,
  PassengerInfo,
  Route,
  Bus,
  Station,
} from "../types";

// ---------- Default Object Creators ----------
const createDefaultStation = (): Station => ({
  id: "unknown",
  city: "Unknown",
  name: "Unknown Station",
  address: "",
  createdAt: new Date().toISOString(),
});

const createDefaultRoute = (): Route => ({
  id: "unknown",
  origin: createDefaultStation(),
  destination: createDefaultStation(),
  distance: 0,
  estimatedDuration: 0,
  createdAt: new Date().toISOString(),
});

const createDefaultBus = (): Bus => ({
  id: "unknown",
  licensePlate: "Unknown",
  type: "Express",
  capacity: 0,
  seatLayout: "[]",
  driverPhone: "",
  createdAt: new Date().toISOString(),
  layout: null,
});

const createDefaultUser = (): User => ({
  id: "unknown",
  email: "unknown@example.com",
  role: "Passenger",
  createdAt: new Date().toISOString(),
});

const createDefaultTrip = (backendData: any): Trip => {
  const tripData = backendData.trip || backendData;
  return {
    id: tripData.id || backendData.tripId || "unknown",
    route: tripData.route ? adaptRoute(tripData.route) : createDefaultRoute(),
    bus: tripData.bus ? adaptBus(tripData.bus) : createDefaultBus(),
    date:
      tripData.departureDate ||
      tripData.date ||
      new Date().toISOString().split("T")[0],
    departureTime: tripData.departureTime || "00:00",
    arrivalTime: tripData.arrivalTime || "00:00",
    price: tripData.price || 0,
    availableSeats: tripData.availableSeats || tripData.capacity || 0,
    heldSeats: tripData.heldSeats || [],
    status: tripData.status || "scheduled",
    createdAt:
      tripData.created_at || tripData.createdAt || new Date().toISOString(),
    updatedAt: tripData.updated_at || tripData.updatedAt,
    routeId: tripData.routeId,
    busId: tripData.busId,
    departureDate: tripData.departureDate,
    capacity: tripData.capacity,
  };
};

// ---------- Helper Adapters ----------
export const adaptStation = (backendStation: any): Station => ({
  id: backendStation.id,
  city: backendStation.city,
  name: backendStation.name,
  address: backendStation.address || "",
  createdAt:
    backendStation.created_at ||
    backendStation.createdAt ||
    new Date().toISOString(),
});

export const adaptRoute = (backendRoute: any): Route => ({
  id: backendRoute.id,
  origin: backendRoute.origin
    ? adaptStation(backendRoute.origin)
    : createDefaultStation(),
  destination: backendRoute.destination
    ? adaptStation(backendRoute.destination)
    : createDefaultStation(),
  distance: backendRoute.distance || 0,
  estimatedDuration: backendRoute.estimatedDuration || 0,
  createdAt:
    backendRoute.created_at ||
    backendRoute.createdAt ||
    new Date().toISOString(),
  originId: backendRoute.originId,
  destinationId: backendRoute.destinationId,
});

export const adaptBus = (backendBus: any): Bus => ({
  id: backendBus.id,
  licensePlate: backendBus.licensePlate,
  type: backendBus.type,
  capacity: backendBus.capacity || 0,
  seatLayout: backendBus.seatLayout || "[]",
  driverPhone: backendBus.driverPhone || "",
  createdAt:
    backendBus.created_at || backendBus.createdAt || new Date().toISOString(),
  layout: backendBus.layout,
  operatorId: backendBus.operatorId,
});

export const adaptUser = (backendUser: any): User => ({
  id: backendUser.id,
  email: backendUser.email,
  name: backendUser.name,
  firstName: backendUser.firstName,
  lastName: backendUser.lastName,
  phone: backendUser.phone,
  nationality: backendUser.nationality,
  role: backendUser.role,
  isActive: backendUser.isActive,
  createdAt:
    backendUser.created_at || backendUser.createdAt || new Date().toISOString(),
  updatedAt: backendUser.updated_at || backendUser.updatedAt,
  profileImage: backendUser.profileImage || null,
  profile: backendUser.profile,
  hashedPassword: backendUser.hashedPassword,
});

export const adaptTrip = (backendTrip: any): Trip => ({
  id: backendTrip.id,
  route: backendTrip.route
    ? adaptRoute(backendTrip.route)
    : createDefaultRoute(),
  bus: backendTrip.bus ? adaptBus(backendTrip.bus) : createDefaultBus(),
  date:
    backendTrip.departureDate ||
    backendTrip.date ||
    new Date().toISOString().split("T")[0],
  departureTime: backendTrip.departureTime || "00:00",
  arrivalTime: backendTrip.arrivalTime || "00:00",
  price: backendTrip.price || 0,
  availableSeats: backendTrip.availableSeats || backendTrip.capacity || 0,
  heldSeats: backendTrip.heldSeats || [],
  status: backendTrip.status || "scheduled",
  createdAt:
    backendTrip.created_at || backendTrip.createdAt || new Date().toISOString(),
  updatedAt: backendTrip.updated_at || backendTrip.updatedAt,
  routeId: backendTrip.routeId,
  busId: backendTrip.busId,
  departureDate: backendTrip.departureDate,
  capacity: backendTrip.capacity,
});

// ---------- Main Booking Adapter ----------
export const adaptBooking = (backendBooking: any): Booking => {
  let passengers: PassengerInfo[] = [];
  if (backendBooking.passengerDetails) {
    try {
      passengers =
        typeof backendBooking.passengerDetails === "string"
          ? JSON.parse(backendBooking.passengerDetails)
          : backendBooking.passengerDetails;
    } catch {
      passengers = [];
    }
  }

  const seats =
    backendBooking.bookingSeats?.map((bs: any) => bs.seat?.number) ||
    backendBooking.seats ||
    [];

  const trip = backendBooking.trip
    ? adaptTrip(backendBooking.trip)
    : createDefaultTrip(backendBooking);

  const passenger = backendBooking.passenger
    ? adaptUser(backendBooking.passenger)
    : createDefaultUser();

  return {
    id: backendBooking.id,
    trip: trip,
    passenger: passenger,
    passengers: passengers,
    seats: seats,
    totalAmount: backendBooking.totalAmount || 0,
    status: backendBooking.status,
    pnr: backendBooking.pnr || backendBooking.ticket?.pnr || "N/A",
    createdAt:
      backendBooking.created_at ||
      backendBooking.createdAt ||
      new Date().toISOString(),
    expiresAt: backendBooking.expiresAt || "",
    passengerId: backendBooking.passengerId,
    tripId: backendBooking.tripId,
    seatCount: backendBooking.seatCount,
    passengerDetails: backendBooking.passengerDetails,
    bookingSeats: backendBooking.bookingSeats,
    payment: backendBooking.payment,
    ticket: backendBooking.ticket,
  };
};

// ---------- Bulk Bookings ----------
export const adaptBookings = (backendBookings: any[]): Booking[] =>
  backendBookings.map((b) => adaptBooking(b));
