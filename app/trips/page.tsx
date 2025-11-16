"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/contexts/AuthContext";
import api from "@/app/lib/api";
import { Trip } from "@/app/types";
import NavbarLayout from "@/app/components/Layout/Layout";
import Link from "next/link";

export default function TripsPage() {
  const router = useRouter();
  const { user, isAuthenticated, isPassenger } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all"); // all, upcoming, past

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = async () => {
    try {
      setLoading(true);
      const tripsData = await api.getAllTrips();
      console.log("📋 Loaded trips:", tripsData);
      setTrips(tripsData);
    } catch (err: any) {
      console.error("Failed to load trips:", err);
      setError("Failed to load trips. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Filter trips based on status and date
  const filteredTrips = trips.filter((trip) => {
    const tripDate = new Date(trip.departureDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    switch (filter) {
      case "upcoming":
        return tripDate >= today && trip.status === "SCHEDULED";
      case "past":
        return tripDate < today || trip.status === "COMPLETED";
      default:
        return true;
    }
  });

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

  const getTripDate = (trip: Trip): string => {
    return trip.departureDate || trip.date || "";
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

  return (
    <NavbarLayout>
      <div className="min-h-screen bg-gray-50 ">
        <div className="max-w-7xl mx-auto px-4 py-32 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Available Trips
                </h1>
                <p className="text-gray-600 mt-1">
                  Browse and book from our available bus trips
                </p>
                {user && (
                  <p className="text-sm text-gray-500 mt-1">
                    Welcome, {user.firstName || user.email}!
                  </p>
                )}
              </div>
              <div className="mt-4 sm:mt-0 flex space-x-4">
                <Link
                  href="/search"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center"
                >
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  Search Trips
                </Link>
              </div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="mb-6">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                {[
                  { key: "all", label: "All Trips", count: trips.length },
                  {
                    key: "upcoming",
                    label: "Upcoming",
                    count: trips.filter((t) => {
                      const date = new Date(t.departureDate);
                      const today = new Date();
                      today.setHours(0, 0, 0, 0);
                      return date >= today && t.status === "SCHEDULED";
                    }).length,
                  },
                  {
                    key: "past",
                    label: "Past",
                    count: trips.filter((t) => {
                      const date = new Date(t.departureDate);
                      const today = new Date();
                      today.setHours(0, 0, 0, 0);
                      return date < today || t.status === "COMPLETED";
                    }).length,
                  },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setFilter(tab.key)}
                    className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                      filter === tab.key
                        ? "border-blue-500 text-blue-600"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
          )}

          {/* No Trips Found */}
          {!loading && filteredTrips.length === 0 && (
            <div className="text-center py-12">
              <div className="bg-white rounded-lg shadow-sm p-8 max-w-md mx-auto">
                <div className="text-6xl mb-4">🚌</div>
                <h3 className="text-xl font-semibold mb-2">
                  {filter === "all"
                    ? "No Trips Available"
                    : filter === "upcoming"
                    ? "No Upcoming Trips"
                    : "No Past Trips"}
                </h3>
                <p className="text-gray-600 mb-4">
                  {filter === "all"
                    ? "There are currently no trips available. Please check back later."
                    : filter === "upcoming"
                    ? "There are no upcoming trips scheduled at the moment."
                    : "No past trips found in your history."}
                </p>
                {filter !== "all" && (
                  <button
                    onClick={() => setFilter("all")}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    View All Trips
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Trips Grid */}
          {!loading && filteredTrips.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTrips.map((trip) => {
                const route = getTripRoute(trip);
                const bus = getTripBus(trip);
                const price = getTripPrice(trip);
                const tripDate = getTripDate(trip);

                return (
                  <div
                    key={trip.id}
                    className="bg-white rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow overflow-hidden"
                  >
                    {/* Trip Header */}
                    <div className="p-6 border-b border-gray-200">
                      <div className="flex justify-between items-start mb-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                            trip.status
                          )}`}
                        >
                          {trip.status}
                        </span>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-green-600">
                            ${price}
                          </p>
                          <p className="text-sm text-gray-500">per seat</p>
                        </div>
                      </div>

                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {route.origin?.city} → {route.destination?.city}
                      </h3>

                      <div className="flex items-center text-sm text-gray-600">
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
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                        {tripDate
                          ? new Date(tripDate).toLocaleDateString("en-US", {
                              weekday: "short",
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })
                          : "Date not set"}
                      </div>
                    </div>

                    {/* Trip Details */}
                    <div className="p-6">
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Departure:</span>
                          <span className="font-semibold">
                            {formatTime(trip.departureTime)}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Arrival:</span>
                          <span className="font-semibold">
                            {formatTime(trip.arrivalTime)}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Bus:</span>
                          <span className="font-semibold">{bus.name}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">
                            Seats Available:
                          </span>
                          <span className="font-semibold">{trip.capacity}</span>
                        </div>
                        {route.distance && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Distance:</span>
                            <span className="font-semibold">
                              {route.distance} km
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="mt-6 flex space-x-3">
                        <Link
                          href={`/trips/${trip.id}`}
                          className="flex-1 bg-blue-600 text-white text-center py-2 px-4 rounded-lg hover:bg-blue-700 transition font-medium"
                        >
                          View Details
                        </Link>
                        {isPassenger && trip.status === "SCHEDULED" && (
                          <Link
                            href={`/trips/${trip.id}`}
                            className="flex-1 bg-green-600 text-white text-center py-2 px-4 rounded-lg hover:bg-green-700 transition font-medium"
                          >
                            Book Now
                          </Link>
                        )}
                      </div>

                      {/* Amenities */}
                      {bus.amenities && bus.amenities.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <p className="text-xs text-gray-500 mb-2">
                            Amenities:
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {bus.amenities.slice(0, 3).map((amenity, index) => (
                              <span
                                key={index}
                                className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"
                              >
                                {amenity}
                              </span>
                            ))}
                            {bus.amenities.length > 3 && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-600">
                                +{bus.amenities.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Stats Summary */}
          {!loading && trips.length > 0 && (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg shadow-sm p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {trips.length}
                </div>
                <div className="text-sm text-gray-600">Total Trips</div>
              </div>
              <div className="bg-white rounded-lg shadow-sm p-4 text-center">
                <div className="text-2xl font-bold text-green-600">
                  {trips.filter((t) => t.status === "SCHEDULED").length}
                </div>
                <div className="text-sm text-gray-600">Scheduled</div>
              </div>
              <div className="bg-white rounded-lg shadow-sm p-4 text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {trips.filter((t) => t.status === "DEPARTED").length}
                </div>
                <div className="text-sm text-gray-600">In Progress</div>
              </div>
              <div className="bg-white rounded-lg shadow-sm p-4 text-center">
                <div className="text-2xl font-bold text-gray-600">
                  {trips.filter((t) => t.status === "COMPLETED").length}
                </div>
                <div className="text-sm text-gray-600">Completed</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </NavbarLayout>
  );
}
