"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SearchTripsParams, Trip } from "../types";
import { apiClient } from "../lib/api";
import {
  MapPin,
  Calendar,
  Search as SearchIcon,
  Users,
  Bus,
  Clock,
} from "lucide-react";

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
    <div className="min-h-screen bg-[#fff0f3] py-32 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Search Form */}
        <div className="bg-white border border-[#ffdee6] shadow-sm rounded-xl p-8 mb-10">
          <h1 className="text-3xl font-bold text-[#ff4d6d] mb-6">
            Search for Bus Trips
          </h1>

          <form
            onSubmit={handleSearch}
            className="grid grid-cols-1 md:grid-cols-4 gap-6"
          >
            {/* Origin */}
            <div>
              <label className="block text-sm font-semibold text-[#ff4d6d] mb-1">
                From
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 text-[#ff8fa3] w-5 h-5" />
                <input
                  type="text"
                  value={searchParams.originCity}
                  onChange={(e) =>
                    setSearchParams((prev) => ({
                      ...prev,
                      originCity: e.target.value,
                    }))
                  }
                  className="w-full pl-10 px-3 py-2 border border-[#ffdee6] rounded-lg 
                  focus:outline-none focus:ring-2 focus:ring-[#ff8fa3]"
                  placeholder="Departure city"
                  required
                />
              </div>
            </div>

            {/* Destination */}
            <div>
              <label className="block text-sm font-semibold text-[#ff4d6d] mb-1">
                To
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 text-[#ff8fa3] w-5 h-5" />
                <input
                  type="text"
                  value={searchParams.destinationCity}
                  onChange={(e) =>
                    setSearchParams((prev) => ({
                      ...prev,
                      destinationCity: e.target.value,
                    }))
                  }
                  className="w-full pl-10 px-3 py-2 border border-[#ffdee6] rounded-lg
                  focus:outline-none focus:ring-2 focus:ring-[#ff8fa3]"
                  placeholder="Destination city"
                  required
                />
              </div>
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-semibold text-[#ff4d6d] mb-1">
                Departure Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 text-[#ff8fa3] w-5 h-5" />
                <input
                  type="date"
                  value={searchParams.departureDate}
                  onChange={(e) =>
                    setSearchParams((prev) => ({
                      ...prev,
                      departureDate: e.target.value,
                    }))
                  }
                  className="w-full pl-10 px-3 py-2 border border-[#ffdee6] rounded-lg
                  focus:outline-none focus:ring-2 focus:ring-[#ff8fa3]"
                  required
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>
            </div>

            {/* Passengers */}
            <div>
              <label className="block text-sm font-semibold text-[#ff4d6d] mb-1">
                Passengers
              </label>
              <div className="relative">
                <Users className="absolute left-3 top-3 text-[#ff8fa3] w-5 h-5" />
                <select
                  value={searchParams.passengerCount}
                  onChange={(e) =>
                    setSearchParams((prev) => ({
                      ...prev,
                      passengerCount: e.target.value,
                    }))
                  }
                  className="w-full pl-10 px-3 py-2 border border-[#ffdee6] rounded-lg
                  focus:outline-none focus:ring-2 focus:ring-[#ff8fa3]"
                >
                  {[1, 2, 3, 4, 5].map((num) => (
                    <option key={num} value={num}>
                      {num}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Search Button */}
            <div className="md:col-span-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-black text-white py-3 rounded-lg text-lg font-semibold
                transition hover:opacity-90 disabled:opacity-50 flex items-center justify-center"
              >
                {loading ? (
                  "Searching..."
                ) : (
                  <>
                    <SearchIcon className="w-5 h-5 mr-2" /> Search Trips
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Results */}
        {trips.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-[#ff4d6d]">
              Available Trips
            </h2>

            {trips.map((trip) => (
              <div
                key={trip.id}
                className="bg-white border border-[#ffdee6] rounded-xl p-6 shadow-sm"
              >
                <div className="flex justify-between items-start">
                  {/* LEFT SECTION */}
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">
                      {trip.route.origin.city} → {trip.route.destination.city}
                    </h3>

                    <div className="flex items-center text-gray-600 mt-1">
                      <Calendar className="w-4 h-4 mr-1 text-[#ff8fa3]" />
                      {new Date(
                        trip.departureDate
                      ).toLocaleDateString()} at {trip.departureTime}
                    </div>

                    <div className="flex items-center text-gray-600 mt-1">
                      <Clock className="w-4 h-4 mr-1 text-[#ff8fa3]" />
                      Arrival: {trip.arrivalTime}
                    </div>

                    <div className="flex items-center text-gray-600 mt-1">
                      <Bus className="w-4 h-4 mr-1 text-[#ff8fa3]" />
                      {trip.bus.name}
                    </div>

                    <p className="text-green-600 mt-2 font-semibold">
                      {trip.availableSeats} seats available
                    </p>
                  </div>

                  {/* RIGHT SECTION */}
                  <div className="text-right">
                    <p className="text-3xl font-bold text-[#ff4d6d]">
                      ${trip.price}
                    </p>

                    <button
                      onClick={() => handleBookTrip(trip.id)}
                      className="mt-3 bg-black text-white px-6 py-2 rounded-lg font-semibold hover:opacity-90 transition"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No Results */}
        {trips.length === 0 && !loading && (
          <div className="text-center text-gray-600 mt-10">
            No trips found. Try different search criteria.
          </div>
        )}
      </div>
    </div>
  );
}
