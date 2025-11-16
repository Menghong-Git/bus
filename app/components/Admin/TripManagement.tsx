"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/app/contexts/AuthContext";
import api from "@/app/lib/api";
import { Trip, Route, Bus } from "@/app/types";

interface CreateTripData {
  routeId: string;
  busId: string;
  departureDate: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  capacity: number;
}

export default function TripManagement() {
  const { isOperator, isAdmin } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [buses, setBuses] = useState<Bus[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [newTrip, setNewTrip] = useState<CreateTripData>({
    routeId: "",
    busId: "",
    departureDate: "",
    departureTime: "",
    arrivalTime: "",
    price: 0,
    capacity: 0,
  });

  useEffect(() => {
    if (isOperator || isAdmin) {
      loadData();
    }
  }, [isOperator, isAdmin]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [tripsData, routesData, busesData] = await Promise.all([
        api.getAllTrips(),
        api.getRoutes(),
        api.getBuses(),
      ]);

      console.log("📋 Trips data:", tripsData);
      console.log("📋 Routes data:", routesData);
      console.log("📋 Buses data:", busesData);

      setTrips(tripsData);
      setRoutes(routesData);
      setBuses(busesData);
    } catch (err: any) {
      console.error("Failed to load data:", err);
      setError("Failed to load trips data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError("");
      setSuccess("");

      // Validate form data
      if (
        !newTrip.routeId ||
        !newTrip.busId ||
        !newTrip.departureDate ||
        !newTrip.departureTime ||
        !newTrip.arrivalTime ||
        newTrip.price <= 0 ||
        newTrip.capacity <= 0
      ) {
        setError("Please fill in all required fields with valid values.");
        return;
      }

      // Validate date and time
      const departureDateTime = new Date(
        `${newTrip.departureDate}T${newTrip.departureTime}`
      );
      const arrivalDateTime = new Date(
        `${newTrip.departureDate}T${newTrip.arrivalTime}`
      );

      if (arrivalDateTime <= departureDateTime) {
        setError("Arrival time must be after departure time.");
        return;
      }

      // Use camelCase field names that match your Trip type
      const tripData = {
        routeId: newTrip.routeId,
        busId: newTrip.busId,
        departureDate: newTrip.departureDate,
        departureTime: newTrip.departureTime,
        arrivalTime: newTrip.arrivalTime,
        price: Number(newTrip.price),
        capacity: Number(newTrip.capacity),
        // status: "SCHEDULED" // This will be handled by the backend default
      };

      console.log("📤 Creating trip with data:", tripData);
      await api.createTrip(tripData);

      setSuccess("Trip created successfully!");
      setShowCreateForm(false);
      setNewTrip({
        routeId: "",
        busId: "",
        departureDate: "",
        departureTime: "",
        arrivalTime: "",
        price: 0,
        capacity: 0,
      });

      await loadData();

      setTimeout(() => setSuccess(""), 3000);
    } catch (error: any) {
      console.error("Failed to create trip:", error);
      setError(
        error.response?.data?.message ||
          error.message ||
          "Failed to create trip. Please try again."
      );
    }
  };

  const handleDeleteTrip = async (tripId: string) => {
    if (
      !confirm(
        "Are you sure you want to delete this trip? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await api.deleteTrip(tripId);
      setSuccess("Trip deleted successfully!");
      await loadData();

      setTimeout(() => setSuccess(""), 3000);
    } catch (error: any) {
      console.error("Failed to delete trip:", error);
      setError("Failed to delete trip. Please try again.");
    }
  };

  // Safe data access functions
  // Update the safe data access functions to be more robust
  const getTripRoute = (trip: Trip) => {
    if (
      trip.route &&
      typeof trip.route === "object" &&
      trip.route.origin &&
      trip.route.destination
    ) {
      return trip.route;
    }

    // If route exists but relations are missing, return basic info
    if (trip.routeId) {
      return {
        id: trip.routeId,
        origin: { city: "Loading...", name: "Loading..." },
        destination: { city: "Loading...", name: "Loading..." },
        distance: 0,
        estimatedDuration: 0,
      };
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
    if (trip.bus && typeof trip.bus === "object" && trip.bus.name) {
      return trip.bus;
    }

    // If bus exists but relations are missing, return basic info
    if (trip.busId) {
      return {
        id: trip.busId,
        name: "Loading...",
        licensePlate: "Loading...",
        capacity: trip.capacity || 0,
        amenities: [],
      };
    }

    return {
      id: "",
      name: "Unknown Bus",
      licensePlate: "N/A",
      capacity: trip.capacity || 0,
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

  const getTripCapacity = (trip: Trip): number => {
    const capacity = trip.capacity;
    if (typeof capacity === "number") return capacity;
    if (typeof capacity === "string") {
      const parsed = parseInt(capacity);
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  };

  const formatPrice = (price: number): string => {
    return typeof price === "number" && !isNaN(price)
      ? `$${price.toFixed(2)}`
      : "$0.00";
  };

  const getTripDate = (trip: Trip): string => {
    return trip.departureDate || trip.date || "";
  };

  if (!isOperator && !isAdmin) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 text-center">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Access Denied
        </h2>
        <p className="text-gray-600">
          You need operator or admin privileges to access this page.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Trip Management</h2>
          <p className="text-gray-600 mt-1">
            Create and manage bus trip schedules
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="mt-4 sm:mt-0 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center justify-center sm:justify-start"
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
              d="M12 4v16m8-8H4"
            />
          </svg>
          Create New Trip
        </button>
      </div>

      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded">
          {success}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Create Trip Form */}
      {showCreateForm && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Create New Trip</h3>
            <button
              onClick={() => {
                setShowCreateForm(false);
                setError("");
              }}
              className="text-gray-500 hover:text-gray-700"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <form onSubmit={handleCreateTrip} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Route *
                </label>
                <select
                  value={newTrip.routeId}
                  onChange={(e) =>
                    setNewTrip((prev) => ({ ...prev, routeId: e.target.value }))
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select Route</option>
                  {routes.map((route) => (
                    <option key={route.id} value={route.id}>
                      {route.origin?.city} → {route.destination?.city}
                      {route.distance && ` (${route.distance} km)`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bus *
                </label>
                <select
                  value={newTrip.busId}
                  onChange={(e) =>
                    setNewTrip((prev) => ({ ...prev, busId: e.target.value }))
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select Bus</option>
                  {buses.map((bus) => (
                    <option key={bus.id} value={bus.id}>
                      {bus.name} - {bus.licensePlate} ({bus.capacity} seats)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Departure Date *
                </label>
                <input
                  type="date"
                  value={newTrip.departureDate}
                  onChange={(e) =>
                    setNewTrip((prev) => ({
                      ...prev,
                      departureDate: e.target.value,
                    }))
                  }
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Departure Time *
                  </label>
                  <input
                    type="time"
                    value={newTrip.departureTime}
                    onChange={(e) =>
                      setNewTrip((prev) => ({
                        ...prev,
                        departureTime: e.target.value,
                      }))
                    }
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Arrival Time *
                  </label>
                  <input
                    type="time"
                    value={newTrip.arrivalTime}
                    onChange={(e) =>
                      setNewTrip((prev) => ({
                        ...prev,
                        arrivalTime: e.target.value,
                      }))
                    }
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price ($) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={newTrip.price}
                  onChange={(e) =>
                    setNewTrip((prev) => ({
                      ...prev,
                      price: parseFloat(e.target.value) || 0,
                    }))
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter ticket price"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Capacity *
                </label>
                <input
                  type="number"
                  min="1"
                  value={newTrip.capacity}
                  onChange={(e) =>
                    setNewTrip((prev) => ({
                      ...prev,
                      capacity: parseInt(e.target.value) || 0,
                    }))
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter bus capacity"
                  required
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-medium"
              >
                Create Trip
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCreateForm(false);
                  setError("");
                  setNewTrip({
                    routeId: "",
                    busId: "",
                    departureDate: "",
                    departureTime: "",
                    arrivalTime: "",
                    price: 0,
                    capacity: 0,
                  });
                }}
                className="bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      )}

      {/* Trips List */}
      {!loading && (
        <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trip Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Schedule
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Bus & Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {trips.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center text-gray-500">
                        <svg
                          className="w-16 h-16 mb-4 text-gray-300"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1}
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                        <h3 className="text-lg font-medium mb-2">
                          No Trips Found
                        </h3>
                        <p className="mb-4">
                          {routes.length === 0 || buses.length === 0
                            ? "You need to create routes and buses first before creating trips."
                            : "Get started by creating your first trip."}
                        </p>
                        {routes.length > 0 && buses.length > 0 && (
                          <button
                            onClick={() => setShowCreateForm(true)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                          >
                            Create First Trip
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  trips.map((trip) => {
                    const route = getTripRoute(trip);
                    const bus = getTripBus(trip);
                    const price = getTripPrice(trip);
                    const capacity = getTripCapacity(trip);
                    const tripDate = getTripDate(trip);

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
                      <tr key={trip.id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <svg
                                className="h-5 w-5 text-blue-600"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {route.origin?.city} → {route.destination?.city}
                              </div>
                              <div className="text-sm text-gray-500">
                                {route.distance && `${route.distance} km`}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">
                            {tripDate &&
                              new Date(tripDate).toLocaleDateString()}
                          </div>
                          <div className="text-sm text-gray-500">
                            {trip.departureTime} - {trip.arrivalTime}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">
                            {bus.name} ({bus.licensePlate})
                          </div>
                          <div className="text-sm text-gray-500">
                            {formatPrice(price)} • {capacity} seats
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                              trip.status
                            )}`}
                          >
                            {trip.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button className="text-blue-600 hover:text-blue-900 transition">
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteTrip(trip.id)}
                              className="text-red-600 hover:text-red-900 transition"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
