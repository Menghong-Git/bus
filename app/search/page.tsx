"use client"; // Add this directive at the top

import { useState } from "react";
import { useRouter } from "next/navigation"; // Use next/navigation for App Router
import { SearchTripsParams, Trip } from "../types";
import { apiClient } from "../lib/api";
import TripSearch from "../components/TripSearch"; // If you have a separate component

export default function SearchPage() {
  const router = useRouter();
  const [searchParams, setSearchParams] = useState<SearchTripsParams>({
    originCity: "",
    destinationCity: "",
    departureDate: "",
    passengerCount: "1",
  });
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const results = await apiClient.searchTrips(searchParams);
      setTrips(results);
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookTrip = (tripId: string) => {
    router.push(`/trip/${tripId}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Search Form */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <form
            onSubmit={handleSearch}
            className="grid grid-cols-1 md:grid-cols-4 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                From
              </label>
              <input
                type="text"
                value={searchParams.originCity}
                onChange={(e) =>
                  setSearchParams((prev) => ({
                    ...prev,
                    originCity: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Departure city"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                To
              </label>
              <input
                type="text"
                value={searchParams.destinationCity}
                onChange={(e) =>
                  setSearchParams((prev) => ({
                    ...prev,
                    destinationCity: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Destination city"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Departure Date
              </label>
              <input
                type="date"
                value={searchParams.departureDate}
                onChange={(e) =>
                  setSearchParams((prev) => ({
                    ...prev,
                    departureDate: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                min={new Date().toISOString().split("T")[0]}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Passengers
              </label>
              <select
                value={searchParams.passengerCount}
                onChange={(e) =>
                  setSearchParams((prev) => ({
                    ...prev,
                    passengerCount: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {[1, 2, 3, 4, 5].map((num) => (
                  <option key={num} value={num}>
                    {num}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {loading ? "Searching..." : "Search Trips"}
              </button>
            </div>
          </form>
        </div>

        {/* Results */}
        {trips.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-900">
              Available Trips
            </h2>
            {trips.map((trip) => (
              <div key={trip.id} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {trip.route.origin.city} → {trip.route.destination.city}
                    </h3>
                    <p className="text-gray-600">
                      {new Date(trip.departureDate).toLocaleDateString()} at{" "}
                      {trip.departureTime}
                    </p>
                    <p className="text-gray-600">
                      Arrival: {trip.arrivalTime} • {trip.bus.name}
                    </p>
                    <p className="text-green-600 font-semibold">
                      {trip.availableSeats} seats available
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-600">
                      ${trip.price}
                    </p>
                    <button
                      onClick={() => handleBookTrip(trip.id)}
                      className="mt-2 bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {trips.length === 0 && !loading && (
          <div className="text-center text-gray-500">
            No trips found. Try different search criteria.
          </div>
        )}
      </div>
    </div>
  );
}
