"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/contexts/AuthContext";
import api from "@/app/lib/api";
import { Trip } from "@/app/types";
import NavbarLayout from "@/app/components/Layout/Layout";
import Link from "next/link";

// Lucide Icons
import { Search, Calendar, Clock, Bus, MapPin } from "lucide-react";

export default function TripsPage() {
  const router = useRouter();
  const { user, isPassenger } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 🔎 NEW STATE FOR SEARCH BAR
  const [search, setSearch] = useState({
    origin: "",
    destination: "",
    date: "",
  });

  const [filter, setFilter] = useState("all");

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = async () => {
    try {
      setLoading(true);
      const tripsData = await api.getAllTrips();
      setTrips(tripsData);
    } catch (err: any) {
      setError("Failed to load trips. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // 🔎 NEW SEARCH HANDLER
  const handleSearch = async (e: any) => {
    e.preventDefault();
    setLoading(true);

    try {
      // If backend has search endpoint
      if (api.searchTrips) {
        const results = await api.searchTrips({
          originCity: search.origin,
          destinationCity: search.destination,
          departureDate: search.date,
        });

        setTrips(results);
      } else {
        // Fallback client-side filtering
        setTrips((prev) =>
          prev.filter((t) => {
            const originMatch = t.route.origin.city
              .toLowerCase()
              .includes(search.origin.toLowerCase());
            const destMatch = t.route.destination.city
              .toLowerCase()
              .includes(search.destination.toLowerCase());
            const dateMatch = search.date
              ? t.departureDate.startsWith(search.date)
              : true;

            return originMatch && destMatch && dateMatch;
          })
        );
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // SAFE ACCESS
  const getTripRoute = (trip: Trip) =>
    trip.route && typeof trip.route === "object"
      ? trip.route
      : {
          origin: { city: "Unknown" },
          destination: { city: "Unknown" },
          distance: 0,
        };

  const getTripBus = (trip: Trip) =>
    trip.bus && typeof trip.bus === "object"
      ? trip.bus
      : {
          name: "Unknown",
        };

  const getTripPrice = (trip: Trip): number => {
    if (typeof trip.price === "number") return trip.price;
    const parsed = parseFloat(String(trip.price));
    return isNaN(parsed) ? 0 : parsed;
  };

  const formatTime = (timeString: string) => {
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
        return "bg-[#ffdee6] text-[#ff4d6d]";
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

  // Filter trips based on selected tab
  const filteredTrips = trips.filter((trip) => {
    if (filter === "all") return true;
    const tripDate = new Date(trip.departureDate);
    const now = new Date();
    if (filter === "upcoming") return tripDate >= now;
    if (filter === "past") return tripDate < now;
    return true;
  });

  return (
    <NavbarLayout>
      <div className="min-h-screen bg-[#fff0f3]">
        <div className="max-w-7xl mx-auto px-4 py-32">
          {/* Page Title */}
          <h1 className="text-4xl font-bold text-[#ff4d6d]">Available Trips</h1>
          <p className="text-gray-700 mt-2">Search for your next destination</p>

          {/* 🔎 SEARCH BAR */}
          <form
            onSubmit={handleSearch}
            className="mt-8 bg-white border border-[#ffdee6] p-6 rounded-xl shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4"
          >
            {/* Origin */}
            <div>
              <label className="text-sm font-semibold text-[#ff4d6d] mb-1 block">
                From
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 text-[#ff8fa3]" />
                <input
                  type="text"
                  value={search.origin}
                  onChange={(e) =>
                    setSearch({ ...search, origin: e.target.value })
                  }
                  className="w-full pl-10 p-2 border border-[#ffdee6] rounded-lg focus:ring-2 focus:ring-[#ff8fa3]"
                  placeholder="Origin city"
                />
              </div>
            </div>

            {/* Destination */}
            <div>
              <label className="text-sm font-semibold text-[#ff4d6d] mb-1 block">
                To
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 text-[#ff8fa3]" />
                <input
                  type="text"
                  value={search.destination}
                  onChange={(e) =>
                    setSearch({ ...search, destination: e.target.value })
                  }
                  className="w-full pl-10 p-2 border border-[#ffdee6] rounded-lg focus:ring-2 focus:ring-[#ff8fa3]"
                  placeholder="Destination city"
                />
              </div>
            </div>

            {/* Date */}
            <div>
              <label className="text-sm font-semibold text-[#ff4d6d] mb-1 block">
                Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 text-[#ff8fa3]" />
                <input
                  type="date"
                  value={search.date}
                  onChange={(e) =>
                    setSearch({ ...search, date: e.target.value })
                  }
                  className="w-full pl-10 p-2 border border-[#ffdee6] rounded-lg focus:ring-2 focus:ring-[#ff8fa3]"
                />
              </div>
            </div>

            {/* Search Button */}
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full bg-black text-white py-2 rounded-lg hover:opacity-90 flex items-center justify-center gap-2"
              >
                <Search className="w-5 h-5" />
                Search
              </button>
            </div>
          </form>

          {/* FILTER TABS */}
          <div className="mt-8 flex space-x-4 border-b pb-2 border-[#ff8fa3]">
            {["all", "upcoming", "past"].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-4 py-2 rounded-md font-medium ${
                  filter === tab
                    ? "bg-[#ff4d6d] text-white"
                    : "text-[#ff4d6d] hover:bg-[#ffdee6]"
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* ERROR */}
          {error && (
            <div className="bg-red-50 border border-red-300 text-red-600 p-4 rounded-lg mt-4">
              {error}
            </div>
          )}

          {/* LOADING */}
          {loading && (
            <div className="flex justify-center py-20">
              <div className="animate-spin w-10 h-10 border-b-2 border-[#ff4d6d] rounded-full"></div>
            </div>
          )}

          {/* TRIPS GRID */}
          {!loading && filteredTrips.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
              {filteredTrips.map((trip) => {
                const route = getTripRoute(trip);
                const bus = getTripBus(trip);
                const price = getTripPrice(trip);

                return (
                  <div
                    key={trip.id}
                    className="bg-white border border-[#ffdee6] rounded-xl shadow-sm hover:shadow-lg transition p-6"
                  >
                    <div className="flex justify-between">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                          trip.status
                        )}`}
                      >
                        {trip.status}
                      </span>
                      <p className="text-2xl font-bold text-[#ff4d6d]">
                        ${price}
                      </p>
                    </div>

                    <h3 className="text-lg font-bold mt-3">
                      {route.origin.city} → {route.destination.city}
                    </h3>

                    <div className="flex items-center mt-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4 mr-1" />
                      {new Date(trip.departureDate).toLocaleDateString()}
                    </div>

                    <div className="mt-4 space-y-2 text-sm text-gray-700">
                      <div className="flex justify-between">
                        <span>Departure</span>
                        <span className="font-semibold">
                          {formatTime(trip.departureTime)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Arrival</span>
                        <span className="font-semibold">
                          {formatTime(trip.arrivalTime)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Bus</span>
                        <span className="font-semibold">{bus.name}</span>
                      </div>
                    </div>

                    <Link
                      href={`/trips/${trip.id}`}
                      className="mt-5 block bg-black text-white py-2 rounded-lg text-center font-semibold hover:opacity-90"
                    >
                      View Details
                    </Link>
                  </div>
                );
              })}
            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && filteredTrips.length === 0 && (
            <div className="text-center py-20">
              <Bus className="w-12 h-12 mx-auto text-[#ff8fa3]" />
              <p className="text-xl text-[#ff4d6d] font-semibold mt-2">
                No trips found
              </p>
            </div>
          )}
        </div>
      </div>
    </NavbarLayout>
  );
}
