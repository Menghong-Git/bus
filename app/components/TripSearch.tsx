"use client";

import { useState } from "react";
import { useSearchTrips } from "../hooks/useTrips";
import { format } from "date-fns";
import Link from "next/link";

export default function TripSearch() {
  const [searchParams, setSearchParams] = useState({
    originCity: "",
    destinationCity: "",
    departureDate: format(new Date(), "yyyy-MM-dd"),
    passengerCount: "1",
  });

  const { data: trips, isLoading, refetch } = useSearchTrips(searchParams);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      searchParams.originCity &&
      searchParams.destinationCity &&
      searchParams.departureDate
    ) {
      refetch();
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">
        Search Bus Trips
      </h2>

      <form onSubmit={handleSearch} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              From City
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
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Departure city"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              To City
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
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Destination city"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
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
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
              min={format(new Date(), "yyyy-MM-dd")}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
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
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {[1, 2, 3, 4, 5].map((num) => (
                <option key={num} value={num}>
                  {num} Passenger{num > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition disabled:bg-blue-300"
        >
          {isLoading ? "Searching..." : "Search Buses"}
        </button>
      </form>

      {trips && trips.length === 0 && (
        <div className="mt-6 text-center py-8">
          <p className="text-gray-600">
            No trips found for your search criteria.
          </p>
        </div>
      )}

      {trips && trips.length > 0 && (
        <div className="mt-8 space-y-4">
          <h3 className="text-xl font-semibold text-gray-800">
            Available Trips
          </h3>
          {trips.map((trip) => (
            <div
              key={trip.id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="text-lg font-semibold">
                    {trip.route.origin.city} → {trip.route.destination.city}
                  </h4>
                  <p className="text-gray-600">
                    {format(new Date(trip.departureDate), "MMM dd, yyyy")} at{" "}
                    {trip.departureTime}
                  </p>
                  <p className="text-gray-600">Arrival: {trip.arrivalTime}</p>
                  <p className="text-gray-600">Bus: {trip.bus.name}</p>
                  <p className="text-gray-600">
                    Amenities: {trip.bus.amenities.join(", ")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-600">
                    ${trip.price}
                  </p>
                  <p className="text-gray-600">
                    {trip.capacity} seats available
                  </p>
                  <Link
                    href={`/trip/${trip.id}`}
                    className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition inline-block"
                  >
                    View Details & Book
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
