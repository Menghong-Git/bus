"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/app/contexts/AuthContext";
import api from "@/app/lib/api";
import { Trip, SeatMap, PassengerDetail } from "@/app/types";
import NavbarLayout from "@/app/components/Layout/Layout";
import Link from "next/link";
import {
  ArrowLeft,
  Bus,
  Calendar,
  Clock,
  RefreshCw,
} from "lucide-react";


export default function TripDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isAuthenticated, isPassenger } = useAuth();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [seatMap, setSeatMap] = useState<SeatMap | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [passengerDetails, setPassengerDetails] = useState<PassengerDetail[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState("");
  const [seatMapAvailable, setSeatMapAvailable] = useState(true);

  const tripId = params.id as string;

  useEffect(() => {
    if (tripId) {
      loadTripData();
    }
  }, [tripId]);

  const loadTripData = async () => {
    try {
      setLoading(true);
      setError("");

      console.log("🚀 Loading trip data for ID:", tripId);

      // Load trip first
      const tripData = await api.getTripById(tripId);
      console.log("✅ Trip data loaded:", tripData);
      setTrip(tripData);

      // Then try to load seat map
      try {
        console.log("🔍 Attempting to load seat map...");
        const seatMapData = await api.getSeatMap(tripId);
        console.log("✅ Seat map loaded successfully:", {
          totalSeats: seatMapData.totalSeats,
          availableSeats: seatMapData.availableSeats,
          seatCount: seatMapData.seatMap?.length,
          availableSeatCount: seatMapData.seatMap?.filter((s) => s.available)
            .length,
        });
        setSeatMap(seatMapData);
        setSeatMapAvailable(true);
      } catch (seatMapError) {
        console.error("❌ Seat map loading failed:", seatMapError);
        console.warn("Seat map not available, using fallback");
        setSeatMapAvailable(false);

        // Create a basic fallback seat map
        const fallbackSeatMap: SeatMap = {
          tripId,
          bus: tripData.bus,
          totalSeats: tripData.capacity,
          availableSeats: tripData.capacity,
          seatMap: Array.from({ length: tripData.capacity }, (_, i) => ({
            seatNumber: `S${i + 1}`,
            available: true,
            type: i % 2 === 0 ? "WINDOW" : "AISLE",
          })),
        };
        setSeatMap(fallbackSeatMap);
      }
    } catch (err: any) {
      console.error("❌ Failed to load trip data:", err);
      setError("Failed to load trip details. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSeatSelect = (seatNumber: string) => {
    console.log("🪑 Seat selection triggered for:", seatNumber);

    if (!seatMap && !seatMapAvailable) {
      console.log("ℹ️ No seat map available, using basic selection");
      // When no seat map is available, just add/remove seats by number
      if (selectedSeats.includes(seatNumber)) {
        console.log("➖ Removing seat:", seatNumber);
        setSelectedSeats((prev) => prev.filter((seat) => seat !== seatNumber));
        setPassengerDetails((prev) =>
          prev.filter((_, index) => selectedSeats[index] !== seatNumber)
        );
      } else {
        if (selectedSeats.length < (trip?.capacity || 0)) {
          console.log("➕ Adding seat:", seatNumber);
          setSelectedSeats((prev) => [...prev, seatNumber]);
          setPassengerDetails((prev) => [
            ...prev,
            {
              firstName: "",
              lastName: "",
              email: user?.email || "",
              phone: user?.phone || "",
              idNumber: "",
              nationality: user?.nationality || "",
            },
          ]);
        } else {
          console.log("❌ Maximum seats reached");
          alert(`You can only select up to ${trip?.capacity} seats`);
        }
      }
      return;
    }

    // Original seat map logic
    if (!seatMap) {
      console.log("❌ No seat map available");
      return;
    }

    const seat = seatMap.seatMap.find((s) => s.seatNumber === seatNumber);
    console.log("🔍 Found seat:", seat);

    if (!seat) {
      console.log("❌ Seat not found in seat map");
      return;
    }

    if (!seat.available) {
      console.log("❌ Seat is not available");
      alert(
        `Seat ${seatNumber} is already booked. Please select another seat.`
      );
      return;
    }

    if (selectedSeats.includes(seatNumber)) {
      console.log("➖ Removing seat from selection:", seatNumber);
      setSelectedSeats((prev) => prev.filter((seat) => seat !== seatNumber));
      setPassengerDetails((prev) =>
        prev.filter((_, index) => selectedSeats[index] !== seatNumber)
      );
    } else {
      if (selectedSeats.length < (seatMap.availableSeats || 0)) {
        console.log("➕ Adding seat to selection:", seatNumber);
        setSelectedSeats((prev) => [...prev, seatNumber]);
        setPassengerDetails((prev) => [
          ...prev,
          {
            firstName: "",
            lastName: "",
            email: user?.email || "",
            phone: user?.phone || "",
            idNumber: "",
          },
        ]);
      } else {
        console.log("❌ Maximum available seats reached");
        alert(
          `You can only select up to ${seatMap.availableSeats} available seats`
        );
      }
    }
  };

  const handlePassengerDetailChange = (
    index: number,
    field: keyof PassengerDetail,
    value: string
  ) => {
    setPassengerDetails((prev) =>
      prev.map((detail, i) =>
        i === index ? { ...detail, [field]: value } : detail
      )
    );
  };

  // Debug function to check seat numbers
  const debugSeatNumbers = () => {
    console.log("🔍 Debug Seat Numbers:");
    console.log("Selected Seats:", selectedSeats);
    console.log(
      "Seat Map Seat Numbers:",
      seatMap?.seatMap.map((s) => s.seatNumber)
    );
    console.log("Passenger Details:", passengerDetails);
  };

  const handleBooking = async () => {
    if (!isAuthenticated) {
      router.push("/auth/signin");
      return;
    }

    if (selectedSeats.length === 0) {
      alert("Please select at least one seat");
      return;
    }

    // Validate passenger details
    for (let i = 0; i < passengerDetails.length; i++) {
      const passenger = passengerDetails[i];
      if (!passenger.firstName || !passenger.lastName || !passenger.email) {
        alert(`Please fill in all required details for passenger ${i + 1}`);
        return;
      }
    }

    setBookingLoading(true);
    try {
      // Debug: Check what we're sending
      debugSeatNumbers();

      // FIXED: Use the actual seat numbers from seat selection as an array
      const actualSeatNumbers = selectedSeats;

      // FIXED: Add nationality to passenger details
      const passengersWithNationality = passengerDetails.map(
        (passenger, index) => ({
          ...passenger,
          seatNumber: actualSeatNumbers[index],
          nationality: passenger.nationality || "Unknown", // Default nationality
        })
      );

      // FIXED: Create proper booking data
      const bookingData = {
        tripId,
        seatCount: selectedSeats.length,
        seatNumbers: actualSeatNumbers,
        passengers: passengersWithNationality,
      };

      console.log("📤 Creating booking with data:", bookingData);

      // Validate seats before attempting to book
      const seatValidation = await api.validateSeatAvailability(
        tripId,
        actualSeatNumbers
      );

      if (!seatValidation.available) {
        throw new Error(
          seatValidation.message || "Selected seats are no longer available"
        );
      }

      const booking = await api.createBooking(bookingData);

      // Show success message
      alert(`Booking successful! Your PNR is: ${booking.pnr}`);

      // Redirect to payment page
      router.push(`/bookings/${booking.id}/payment`);
    } catch (error: any) {
      console.error("Booking failed:", error);

      // Show user-friendly error messages
      if (
        error.message.includes("no longer available") ||
        error.message.includes("do not exist") ||
        error.message.includes("already booked") ||
        error.message.includes("UUID") ||
        error.message.includes("nationality")
      ) {
        alert(error.message);
        await loadTripData(); // Refresh to get latest seat availability
        setSelectedSeats([]); // Clear selection
        setPassengerDetails([]);
      } else {
        alert(error.message || "Booking failed. Please try again.");
      }
    } finally {
      setBookingLoading(false);
    }
  };

  // Safe data access functions
  const getTripRoute = (trip: Trip) => {
    if (trip.route && typeof trip.route === "object") {
      return trip.route;
    }
    return {
      id: "",
      origin: { city: "Unknown", name: "Unknown Station" },
      destination: { city: "Unknown", name: "Unknown Station" },
      distance: 0,
      estimatedDuration: 0,
    };
  };

  const getTripBus = (trip: Trip) => {
    if (trip.bus && typeof trip.bus === "object") {
      return trip.bus;
    }
    return {
      id: "",
      name: "Unknown Bus",
      licensePlate: "N/A",
      capacity: 0,
      amenities: [],
    };
  };

  const getTripPrice = (trip: Trip): number => {
    const price = trip.price;
    if (typeof price === "number") return price;
    if (typeof price === "string") {
      const parsed = parseFloat(price);
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  };

  const formatTime = (timeString: string): string => {
    if (!timeString) return "N/A";
    try {
      return new Date(`2000-01-01T${timeString}`).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return timeString;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "SCHEDULED":
        return "bg-blue-100 text-blue-800";
      case "DEPARTED":
        return "bg-yellow-100 text-yellow-800";
      case "COMPLETED":
        return "bg-green-100 text-green-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <NavbarLayout>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading trip details...</p>
          </div>
        </div>
      </NavbarLayout>
    );
  }

  if (error || !trip) {
    return (
      <NavbarLayout>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              {error ? "Error Loading Trip" : "Trip Not Found"}
            </h2>
            <p className="text-gray-600 mb-4">
              {error || "The trip you're looking for doesn't exist."}
            </p>
            <Link
              href="/trips"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              Back to All Trips
            </Link>
          </div>
        </div>
      </NavbarLayout>
    );
  }

  const route = getTripRoute(trip);
  const bus = getTripBus(trip);
  const price = getTripPrice(trip);

  return (
    <NavbarLayout>
      <div className="min-h-screen py-10" style={{ background: "#fff0f3" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* HEADER */}
          <div className="mb-6">
            <Link
              href="/trips"
              className="inline-flex items-center text-sm text-[#ff4d6d] hover:text-[#e03157] mb-4 transition"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back to Trips
            </Link>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-3xl font-bold text-[#ff4d6d]">
                  Trip Details
                </h1>
                <p className="text-gray-600 mt-1">
                  {route.origin?.city} → {route.destination?.city}
                </p>
              </div>

              <span
                className={`mt-3 sm:mt-0 px-4 py-1 rounded-full text-sm font-semibold shadow ${
                  trip.status === "SCHEDULED"
                    ? "bg-blue-100 text-blue-700"
                    : trip.status === "DEPARTED"
                    ? "bg-yellow-100 text-yellow-700"
                    : trip.status === "COMPLETED"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {trip.status}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* LEFT SECTION */}
            <div className="lg:col-span-2 space-y-6">
              {/* TRIP INFO CARD */}
              <div className="bg-white rounded-xl shadow p-6 border border-[#ffdee6]">
                <h2 className="text-xl font-semibold text-[#ff4d6d] mb-4 flex items-center">
                  <Bus className="w-5 h-5 mr-2 text-[#ff4d6d]" />
                  Trip Information
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* ROUTE DETAILS */}
                  <div className="space-y-2">
                    <p className="font-semibold text-gray-700">Route Details</p>

                    <div className="flex justify-between text-sm text-gray-600">
                      <span>From:</span>
                      <span className="font-semibold text-[#ff4d6d]">
                        {route.origin?.city}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm text-gray-600">
                      <span>To:</span>
                      <span className="font-semibold text-[#ff4d6d]">
                        {route.destination?.city}
                      </span>
                    </div>

                    {route.distance && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Distance:</span>
                        <span className="font-semibold">
                          {route.distance} km
                        </span>
                      </div>
                    )}
                    {route.estimatedDuration && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Duration:</span>
                        <span className="font-semibold">
                          {Math.floor(route.estimatedDuration / 60)}h{" "}
                          {route.estimatedDuration % 60}m
                        </span>
                      </div>
                    )}
                  </div>

                  {/* SCHEDULE */}
                  <div className="space-y-2">
                    <p className="font-semibold text-gray-700 flex items-center">
                      <Calendar className="w-4 h-4 mr-1" /> Schedule
                    </p>

                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Date:</span>
                      <span className="font-semibold">
                        {new Date(trip.departureDate).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Departure:</span>
                      <span className="font-semibold text-green-600">
                        <Clock className="w-4 h-4 inline mr-1" />
                        {formatTime(trip.departureTime)}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Arrival:</span>
                      <span className="font-semibold text-red-500">
                        <Clock className="w-4 h-4 inline mr-1" />
                        {formatTime(trip.arrivalTime)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* BUS INFORMATION */}
              <div className="bg-white rounded-xl shadow p-6 border border-[#ffdee6]">
                <h2 className="text-xl font-semibold text-[#ff4d6d] mb-4 flex items-center">
                  <Bus className="w-5 h-5 mr-2 text-[#ff4d6d]" />
                  Bus Information
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Bus Name:</span>
                      <span className="font-semibold">{bus.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">License Plate:</span>
                      <span className="font-semibold">{bus.licensePlate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Capacity:</span>
                      <span className="font-semibold">
                        {bus.capacity} seats
                      </span>
                    </div>
                  </div>

                  <div>
                    <span className="text-gray-600 font-medium">
                      Amenities:
                    </span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {bus.amenities?.length > 0 ? (
                        bus.amenities.map((a, i) => (
                          <span
                            key={i}
                            className="px-3 py-1 bg-[#ffe3ea] text-[#ff4d6d] rounded-full text-xs font-semibold"
                          >
                            {a}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-500">
                          Standard Amenities
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* SEAT MAP SECTION */}
              {trip?.status === "SCHEDULED" && (
                <div className="bg-white rounded-xl shadow p-6 border border-[#ffdee6]">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-[#ff4d6d]">
                      Select Seats ({selectedSeats.length})
                    </h2>
                    <button
                      onClick={loadTripData}
                      className="flex items-center bg-[#ff4d6d] text-white px-4 py-2 rounded-lg text-sm hover:bg-[#e03157] transition"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Refresh
                    </button>
                  </div>

                  {/* Seat Map Grid */}
                  {seatMap && seatMap.seatMap && seatMap.seatMap.length > 0 && (
                    <div className="bg-gray-50 p-4 rounded-xl">
                      <p className="text-center text-gray-500 text-xs mb-2">
                        Driver’s side
                      </p>

                      <div className="grid grid-cols-4 gap-3 max-w-md mx-auto">
                        {seatMap.seatMap.map((seat) => (
                          <button
                            key={seat.seatNumber}
                            onClick={() => handleSeatSelect(seat.seatNumber)}
                            disabled={!seat.available}
                            className={`p-4 rounded-lg border text-sm font-semibold transition ${
                              selectedSeats.includes(seat.seatNumber)
                                ? "bg-[#ff4d6d] text-white border-[#ff4d6d]"
                                : seat.available
                                ? "bg-white text-gray-700 border-gray-300 hover:border-[#ff8fa3] hover:bg-[#fff0f3]"
                                : "bg-gray-300 text-gray-500 border-gray-300 cursor-not-allowed"
                            }`}
                          >
                            {seat.seatNumber}
                          </button>
                        ))}
                      </div>

                      {/* Legend */}
                      <div className="flex justify-center gap-4 text-xs mt-4">
                        <div className="flex items-center gap-1">
                          <div className="w-4 h-4 bg-white border border-gray-300" />
                          <span>Available</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-4 h-4 bg-[#ff4d6d]" />
                          <span>Selected</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-4 h-4 bg-gray-300" />
                          <span>Booked</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* PASSENGER DETAILS */}
              {selectedSeats.length > 0 && (
                <div className="bg-white rounded-xl shadow p-6 border border-[#ffdee6]">
                  <h2 className="text-xl font-semibold text-[#ff4d6d] mb-4">
                    Passenger Details
                  </h2>

                  <div className="space-y-6">
                    {selectedSeats.map((seat, index) => (
                      <div
                        key={index}
                        className="p-6 border-2 border-[#ffb3c1] bg-[#fff6f8] rounded-xl"
                      >
                        <div className="flex justify-between mb-3">
                          <h3 className="font-semibold text-[#ff4d6d]">
                            Passenger {index + 1}
                          </h3>
                          <span className="px-3 py-1 bg-[#ff4d6d] text-white rounded-full text-xs">
                            Seat {seat}
                          </span>
                        </div>

                        {/* INPUT FIELDS */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* First Name */}
                          <div>
                            <label className="text-sm text-gray-600">
                              First Name *
                            </label>
                            <input
                              type="text"
                              value={passengerDetails[index]?.firstName || ""}
                              onChange={(e) =>
                                handlePassengerDetailChange(
                                  index,
                                  "firstName",
                                  e.target.value
                                )
                              }
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff8fa3]"
                            />
                          </div>

                          {/* Last Name */}
                          <div>
                            <label className="text-sm text-gray-600">
                              Last Name *
                            </label>
                            <input
                              type="text"
                              value={passengerDetails[index]?.lastName || ""}
                              onChange={(e) =>
                                handlePassengerDetailChange(
                                  index,
                                  "lastName",
                                  e.target.value
                                )
                              }
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff8fa3]"
                            />
                          </div>

                          {/* Email */}
                          <div>
                            <label className="text-sm text-gray-600">
                              Email *
                            </label>
                            <input
                              type="email"
                              value={passengerDetails[index]?.email || ""}
                              onChange={(e) =>
                                handlePassengerDetailChange(
                                  index,
                                  "email",
                                  e.target.value
                                )
                              }
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff8fa3]"
                            />
                          </div>

                          {/* Phone */}
                          <div>
                            <label className="text-sm text-gray-600">
                              Phone Number
                            </label>
                            <input
                              type="text"
                              value={passengerDetails[index]?.phone || ""}
                              onChange={(e) =>
                                handlePassengerDetailChange(
                                  index,
                                  "phone",
                                  e.target.value
                                )
                              }
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff8fa3]"
                            />
                          </div>
                        </div>

                        {/* ID Number */}
                        <div className="mt-3">
                          <label className="text-sm text-gray-600">
                            ID Number (Optional)
                          </label>
                          <input
                            type="text"
                            value={passengerDetails[index]?.idNumber || ""}
                            onChange={(e) =>
                              handlePassengerDetailChange(
                                index,
                                "idNumber",
                                e.target.value
                              )
                            }
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff8fa3]"
                          />
                        </div>

                        {/* Nationality */}
                        <div className="mt-3">
                          <label className="text-sm text-gray-600">
                            Nationality *
                          </label>
                          <select
                            value={passengerDetails[index]?.nationality || ""}
                            onChange={(e) =>
                              handlePassengerDetailChange(
                                index,
                                "nationality",
                                e.target.value
                              )
                            }
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff8fa3]"
                          >
                            <option value="">Select Nationality</option>
                            <option>Cambodian</option>
                            <option>American</option>
                            <option>Chinese</option>
                            <option>Thai</option>
                            <option>Vietnamese</option>
                            <option>Other</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN */}
            <div className="space-y-6">
              {/* BOOKING SUMMARY */}
              <div className="bg-white rounded-xl shadow p-6 border border-[#ffdee6] sticky top-20">
                <h2 className="text-xl font-semibold text-[#ff4d6d] mb-4">
                  Booking Summary
                </h2>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Trip:</span>
                    <span className="font-semibold text-[#ff4d6d]">
                      {route.origin?.city} → {route.destination?.city}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">Date:</span>
                    <span className="font-semibold">
                      {new Date(trip.departureDate).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">Seats:</span>
                    <span className="font-semibold">
                      {selectedSeats.length}
                    </span>
                  </div>

                  {selectedSeats.length > 0 && (
                    <div className="text-gray-800 text-right text-xs">
                      {selectedSeats.join(", ")}
                    </div>
                  )}

                  <div className="border-t pt-2 mt-2 flex justify-between text-lg font-bold">
                    <span>Total:</span>
                    <span className="text-green-600">
                      ${(selectedSeats.length * price).toFixed(2)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleBooking}
                  disabled={selectedSeats.length === 0 || bookingLoading}
                  className="w-full mt-5 bg-[#ff4d6d] text-white py-3 rounded-lg font-semibold hover:bg-[#e03157] disabled:bg-pink-300 transition"
                >
                  {bookingLoading ? "Processing..." : "Continue to Payment"}
                </button>

                {!isAuthenticated && (
                  <p className="text-center text-xs text-gray-500 mt-2">
                    Login required to book
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </NavbarLayout>
  );
}
