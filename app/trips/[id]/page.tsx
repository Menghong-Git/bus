"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/app/contexts/AuthContext";
import api from "@/app/lib/api";
import { Trip, SeatMap, PassengerDetail } from "@/app/types";
import NavbarLayout from "@/app/components/Layout/Layout";
import Link from "next/link";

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
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-6">
            <Link
              href="/trips"
              className="inline-flex items-center text-sm text-blue-600 hover:text-blue-500 mb-4"
            >
              <svg
                className="w-4 h-4 mr-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back to All Trips
            </Link>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Trip Details
                </h1>
                <p className="text-gray-600 mt-1">
                  {route.origin?.city} → {route.destination?.city}
                </p>
              </div>
              <div className="mt-2 sm:mt-0 flex items-center space-x-4">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                    trip.status
                  )}`}
                >
                  {trip.status}
                </span>
                {!seatMapAvailable && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-2">
                    <p className="text-yellow-800 text-sm">
                      💡 Seat selection is simplified for this trip
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Trip Info & Booking */}
            <div className="lg:col-span-2 space-y-6">
              {/* Trip Summary Card */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Trip Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Route Details
                      </h3>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">From:</span>
                          <span className="font-semibold">
                            {route.origin?.city}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">To:</span>
                          <span className="font-semibold">
                            {route.destination?.city}
                          </span>
                        </div>
                        {route.distance && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Distance:</span>
                            <span className="font-semibold">
                              {route.distance} km
                            </span>
                          </div>
                        )}
                        {route.estimatedDuration && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Duration:</span>
                            <span className="font-semibold">
                              {Math.floor(route.estimatedDuration / 60)}h{" "}
                              {route.estimatedDuration % 60}m
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Schedule
                      </h3>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Date:</span>
                          <span className="font-semibold">
                            {new Date(trip.departureDate).toLocaleDateString(
                              "en-US",
                              {
                                weekday: "long",
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              }
                            )}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Departure:</span>
                          <span className="font-semibold text-green-600">
                            {formatTime(trip.departureTime)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Arrival:</span>
                          <span className="font-semibold text-red-600">
                            {formatTime(trip.arrivalTime)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bus Information */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Bus Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <div className="flex justify-between mb-3">
                      <span className="text-gray-600">Bus Name:</span>
                      <span className="font-semibold">{bus.name}</span>
                    </div>
                    <div className="flex justify-between mb-3">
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
                    <h4 className="text-gray-600 mb-2">Amenities:</h4>
                    <div className="flex flex-wrap gap-2">
                      {bus.amenities && bus.amenities.length > 0 ? (
                        bus.amenities.map((amenity, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                          >
                            {amenity}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-500">
                          Standard amenities
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Seat Selection Section */}
              {trip?.status === "SCHEDULED" && (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-gray-900">
                      Select Seats ({selectedSeats.length} selected)
                    </h2>
                    <button
                      onClick={loadTripData}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm"
                    >
                      🔄 Refresh Seats
                    </button>
                  </div>

                  {seatMap ? (
                    <div>
                      <div className="mb-4">
                        <p className="text-sm text-gray-600">
                          Available seats: {seatMap.availableSeats} /{" "}
                          {seatMap.totalSeats}
                        </p>
                        {seatMap.availableSeats === 0 && (
                          <p className="text-red-600 text-sm mt-1">
                            No seats available for booking
                          </p>
                        )}
                      </div>

                      {/* Debug Info */}
                      <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <p className="text-sm text-yellow-800">
                          <strong>Debug Info:</strong> {seatMap.seatMap.length}{" "}
                          seats loaded ·
                          {seatMap.seatMap.filter((s) => s.available).length}{" "}
                          available ·
                          {seatMap.seatMap.filter((s) => !s.available).length}{" "}
                          booked
                        </p>
                        <p className="text-xs text-yellow-600 mt-1">
                          Trip Capacity: {trip.capacity} · Bus: {trip.bus?.name}
                        </p>
                      </div>

                      {/* Show message if no seats are loaded */}
                      {seatMap.seatMap.length === 0 && (
                        <div className="text-center py-8 bg-red-50 rounded-lg border border-red-200">
                          <div className="text-red-600 text-4xl mb-4">🚫</div>
                          <h3 className="text-lg font-semibold text-red-800 mb-2">
                            No Seats Available
                          </h3>
                          <p className="text-red-600 mb-4">
                            The seat map could not be loaded. This might be
                            because:
                          </p>
                          <ul className="text-sm text-red-600 text-left max-w-md mx-auto space-y-1">
                            <li>• No seats are configured for this bus</li>
                            <li>• The seat map endpoint is not working</li>
                            <li>• All seats are already booked</li>
                          </ul>
                          <button
                            onClick={() => {
                              // Create a temporary seat map for testing
                              const tempSeatMap: SeatMap = {
                                tripId,
                                bus: trip.bus,
                                totalSeats: trip.capacity,
                                availableSeats: trip.capacity,
                                seatMap: Array.from(
                                  { length: trip.capacity },
                                  (_, i) => {
                                    const row = Math.floor(i / 4) + 1;
                                    const seatLetter = String.fromCharCode(
                                      65 + (i % 4)
                                    );
                                    const seatNumber = `${row}${seatLetter}`;

                                    return {
                                      seatNumber: seatNumber,
                                      available: true,
                                      type: i % 2 === 0 ? "WINDOW" : "AISLE",
                                    };
                                  }
                                ),
                              };
                              setSeatMap(tempSeatMap);
                            }}
                            className="mt-4 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
                          >
                            🛠️ Create Test Seats
                          </button>
                        </div>
                      )}

                      {/* Bus Layout - Only show if we have seats */}
                      {seatMap.seatMap.length > 0 && (
                        <div className="mb-6">
                          <div className="bg-gray-100 rounded-lg p-4 mb-4">
                            <div className="text-center text-sm text-gray-600 mb-2">
                              🚌 Driver's Seat (Front of Bus)
                            </div>

                            {/* Seat Grid */}
                            <div className="grid grid-cols-4 md:grid-cols-4 gap-3 max-w-md mx-auto">
                              {seatMap.seatMap.map((seat) => (
                                <button
                                  key={seat.seatNumber}
                                  onClick={() => {
                                    console.log("🪑 Seat clicked:", seat);
                                    handleSeatSelect(seat.seatNumber);
                                  }}
                                  disabled={!seat.available}
                                  className={`
                      relative p-4 rounded-lg border-2 text-center transition-all duration-200
                      ${
                        selectedSeats.includes(seat.seatNumber)
                          ? "bg-blue-600 text-white border-blue-600 shadow-lg scale-105"
                          : seat.available
                          ? "bg-white text-gray-900 border-gray-300 hover:border-blue-500 hover:bg-blue-50 hover:shadow-md cursor-pointer"
                          : "bg-gray-200 text-gray-500 border-gray-300 cursor-not-allowed opacity-60"
                      }
                      ${seat.type === "WINDOW" ? "border-blue-200" : ""}
                      ${seat.type === "AISLE" ? "border-green-200" : ""}
                      focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50
                    `}
                                  title={
                                    seat.available
                                      ? `Select seat ${seat.seatNumber}`
                                      : `Seat ${seat.seatNumber} is booked`
                                  }
                                >
                                  <div className="font-semibold text-sm">
                                    {seat.seatNumber}
                                  </div>
                                  <div className="text-xs mt-1 capitalize flex items-center justify-center">
                                    {seat.type === "WINDOW" && "🪟"}
                                    {seat.type === "AISLE" && "🚶"}
                                    {seat.type === "MIDDLE" && "🔘"}
                                  </div>
                                  {!seat.available && (
                                    <div className="text-xs text-red-500 mt-1">
                                      ❌
                                    </div>
                                  )}
                                  {selectedSeats.includes(seat.seatNumber) && (
                                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                                      <span className="text-white text-xs">
                                        ✓
                                      </span>
                                    </div>
                                  )}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Seat Legend */}
                          <div className="flex flex-wrap items-center justify-center gap-4 text-sm mb-4">
                            <div className="flex items-center">
                              <div className="w-4 h-4 bg-white border-2 border-blue-200 rounded mr-2"></div>
                              <span>Window</span>
                            </div>
                            <div className="flex items-center">
                              <div className="w-4 h-4 bg-white border-2 border-green-200 rounded mr-2"></div>
                              <span>Aisle</span>
                            </div>
                            <div className="flex items-center">
                              <div className="w-4 h-4 bg-blue-600 border-2 border-blue-600 rounded mr-2"></div>
                              <span>Selected</span>
                            </div>
                            <div className="flex items-center">
                              <div className="w-4 h-4 bg-gray-200 border-2 border-gray-300 rounded mr-2"></div>
                              <span>Booked</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Selected Seats Summary */}
                      {selectedSeats.length > 0 ? (
                        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                          <h3 className="font-semibold text-blue-900 mb-2">
                            ✅ Selected Seats ({selectedSeats.length})
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {selectedSeats.map((seatNumber, index) => (
                              <span
                                key={seatNumber}
                                className="inline-flex items-center px-3 py-1 bg-blue-600 text-white rounded-full text-sm font-medium"
                              >
                                🪑 {seatNumber}
                                <button
                                  onClick={() => handleSeatSelect(seatNumber)}
                                  className="ml-2 text-white hover:text-red-200 text-xs"
                                  title="Remove seat"
                                >
                                  ✕
                                </button>
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : (
                        seatMap.seatMap.length > 0 && (
                          <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                            <p className="text-yellow-800 text-sm text-center">
                              💡 <strong>Click on available seats</strong>{" "}
                              (white seats) to select them for booking. Gray
                              seats are already booked.
                            </p>
                          </div>
                        )
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading seat map...</p>
                      <button
                        onClick={loadTripData}
                        className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm"
                      >
                        Retry Loading
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Passenger Details */}
              {/* Passenger Details */}
              {selectedSeats.length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    Passenger Details
                  </h2>
                  <div className="space-y-6">
                    {selectedSeats.map((seatNumber, index) => (
                      <div
                        key={index}
                        className="border-2 border-blue-200 rounded-lg p-6 bg-blue-50"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-gray-900 text-lg">
                            Passenger {index + 1}
                          </h3>
                          <span className="inline-flex items-center px-3 py-1 bg-blue-600 text-white rounded-full text-sm font-medium">
                            🪑 Seat {seatNumber}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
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
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              placeholder="Enter first name"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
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
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              placeholder="Enter last name"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Email Address *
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
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              placeholder="Enter email address"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Phone Number
                            </label>
                            <input
                              type="tel"
                              value={passengerDetails[index]?.phone || ""}
                              onChange={(e) =>
                                handlePassengerDetailChange(
                                  index,
                                  "phone",
                                  e.target.value
                                )
                              }
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              placeholder="Enter phone number"
                            />
                          </div>
                        </div>

                        {/* ID Number Field */}
                        <div className="mt-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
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
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter ID/passport number"
                          />
                        </div>

                        {/* FIXED: Add Nationality Field */}
                        <div className="mt-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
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
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            required
                          >
                            <option value="">Select Nationality</option>
                            <option value="Cambodian">Cambodian</option>
                            <option value="American">American</option>
                            <option value="British">British</option>
                            <option value="Chinese">Chinese</option>
                            <option value="French">French</option>
                            <option value="German">German</option>
                            <option value="Japanese">Japanese</option>
                            <option value="Korean">Korean</option>
                            <option value="Thai">Thai</option>
                            <option value="Vietnamese">Vietnamese</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Booking Summary */}
            <div className="space-y-6">
              {/* Booking Summary Card */}
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Booking Summary
                </h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Trip:</span>
                    <span className="font-semibold text-right">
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
                    <span className="text-gray-600">Seats Selected:</span>
                    <span className="font-semibold">
                      {selectedSeats.length} seat
                      {selectedSeats.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  {selectedSeats.length > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Selected Seats:</span>
                      <span className="font-semibold text-right">
                        {selectedSeats.join(", ")}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Price per seat:</span>
                    <span className="font-semibold">${price.toFixed(2)}</span>
                  </div>

                  <div className="border-t pt-3">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total Amount:</span>
                      <span className="text-green-600">
                        ${(selectedSeats.length * price).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                {trip.status === "SCHEDULED" ? (
                  <button
                    onClick={handleBooking}
                    disabled={selectedSeats.length === 0 || bookingLoading}
                    className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition disabled:bg-blue-300 disabled:cursor-not-allowed shadow-md"
                  >
                    {bookingLoading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Processing Booking...
                      </div>
                    ) : !isAuthenticated ? (
                      "Sign In to Book"
                    ) : selectedSeats.length === 0 ? (
                      "Select Seats to Book"
                    ) : (
                      `Book ${selectedSeats.length} Seat${
                        selectedSeats.length !== 1 ? "s" : ""
                      } - $${(selectedSeats.length * price).toFixed(2)}`
                    )}
                  </button>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-gray-600 font-medium">
                      {trip.status === "CANCELLED"
                        ? "This trip has been cancelled"
                        : trip.status === "COMPLETED"
                        ? "This trip has been completed"
                        : "Booking not available"}
                    </p>
                  </div>
                )}

                {!isAuthenticated && (
                  <p className="text-sm text-gray-600 mt-3 text-center">
                    Please sign in to complete your booking
                  </p>
                )}

                {/* Quick Tips */}
                {selectedSeats.length === 0 && (
                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800 text-center">
                      💡 Click on available seats to select them for booking
                    </p>
                  </div>
                )}
              </div>

              {/* Quick Info Card */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Need Help?</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <p>• Select available seats to book</p>
                  <p>• Fill in passenger details for each seat</p>
                  <p>• Complete payment to confirm booking</p>
                  <p>• Contact support for assistance</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </NavbarLayout>
  );
}
