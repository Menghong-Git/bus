"use client";

import { useAuth } from "@/app/contexts/AuthContext";
import api, { formatCurrency } from "@/app/lib/api";
import {
  Booking,
  getPassengerDisplayInfo,
  getOriginCity,
  getDestinationCity,
  getOriginStationName,
  getDestinationStationName,
  getSeatNumbers,
} from "@/app/types";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import NavbarLayout from "../components/Layout/Layout";

// Lucide Icons
import {
  User,
  Calendar,
  Clock,
  Bus,
  MapPin,
  XCircle,
  ArrowRight,
  Users,
  Ticket,
  CreditCard,
  FileText,
  Trash2,
  AlertTriangle,
  Loader2,
} from "lucide-react";

/****************************
 * DATE FORMAT HELPERS
 ****************************/
const formatDate = (dateString: string | undefined | null): string => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatTime = (timeString: string | undefined | null): string => {
  if (!timeString) return "N/A";
  return new Date(`2000-01-01T${timeString}`).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDateTime = (dateTimeString: string | undefined | null): string => {
  if (!dateTimeString) return "N/A";
  return new Date(dateTimeString).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/****************************
 * PASSENGER NAME HELPER
 ****************************/
const getPassengerNames = (booking: Booking): string[] => {
  if (booking.passengers && booking.passengers.length > 0) {
    return booking.passengers.map(
      (passenger) =>
        passenger.name || `${passenger.name}`.trim() || "Unnamed Passenger"
    );
  }
  return ["No passenger details available"];
};

/****************************
 * MAIN COMPONENT
 ****************************/
export default function MyBookings() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated && !authLoading) {
      fetchBookings();
    }
  }, [isAuthenticated, authLoading]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const bookingsData = await api.getMyBookings();
      setBookings(bookingsData);
    } catch (err: any) {
      setError("Failed to load bookings. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (bookingId: string) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    try {
      await api.cancelBooking(bookingId);
      fetchBookings();
    } catch {
      alert("Failed to cancel booking.");
    }
  };

  const handlePayment = (bookingId: string) => {
    router.push(`/bookings/${bookingId}/payment`);
  };

  /****************************
   * STATUS COLORS (STYLED)
   ****************************/
  const getStatusColor = (status: string) => {
    switch (status) {
      case "TICKETED":
        return "bg-green-100 text-green-800";
      case "PAID":
        return "bg-[#ffdee6] text-[#ff4d6d]";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      case "EXPIRED":
        return "bg-gray-100 text-gray-800";
      case "FAILED":
        return "bg-red-200 text-red-700";
      case "REFUNDED":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredBookings = bookings.filter((booking) => {
    if (filter === "all") return true;
    if (filter === "upcoming")
      return booking.status === "TICKETED" || booking.status === "PAID";
    if (filter === "past")
      return (
        booking.status === "CANCELLED" ||
        booking.status === "EXPIRED" ||
        booking.status === "REFUNDED"
      );
    if (filter === "cancelled") return booking.status === "CANCELLED";
    return true;
  });

  if (authLoading) {
    return (
      <NavbarLayout>
        <div className="min-h-screen bg-[#fff0f3] flex items-center justify-center">
          <Loader2 className="animate-spin h-10 w-10 text-[#ff4d6d]" />
        </div>
      </NavbarLayout>
    );
  }

  if (!isAuthenticated) {
    return (
      <NavbarLayout>
        <div className="min-h-screen bg-[#fff0f3] flex items-center justify-center">
          <div className="bg-white border border-[#ffdee6] rounded-xl p-10 shadow-md text-center max-w-md">
            <User className="h-12 w-12 text-[#ff4d6d] mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900">
              Please sign in to view your bookings
            </h2>
            <Link
              href="/auth/signin"
              className="mt-6 inline-block bg-[#ff4d6d] text-white px-6 py-3 rounded-lg font-semibold shadow hover:bg-[#e8415d]"
            >
              Sign In
            </Link>
          </div>
        </div>
      </NavbarLayout>
    );
  }

  return (
    <NavbarLayout>
      <div className="min-h-screen bg-[#fff0f3] py-20">
        <div className="max-w-7xl mx-auto px-4">
          {/* Header */}
          <h1 className="text-4xl font-bold text-[#ff4d6d] mb-2">
            My Bookings
          </h1>
          <p className="text-gray-700 mb-6">
            Manage your reservations & check your travel history.
          </p>

          {/* Filters */}
          <div className="flex space-x-3 mb-8">
            {[
              { key: "all", label: "All" },
              { key: "upcoming", label: "Upcoming" },
              { key: "past", label: "Past" },
              { key: "cancelled", label: "Cancelled" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`px-4 py-2 rounded-lg font-semibold transition ${
                  filter === tab.key
                    ? "bg-[#ff4d6d] text-white"
                    : "text-[#ff4d6d] bg-[#ffdee6] hover:bg-[#ffccd7]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2" />
              {error}
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="text-center py-20">
              <Loader2 className="h-12 w-12 mx-auto animate-spin text-[#ff4d6d]" />
            </div>
          )}

          {/* Empty State */}
          {!loading && filteredBookings.length === 0 && (
            <div className="text-center py-20">
              <div className="bg-white rounded-xl p-10 border border-[#ffdee6] shadow-md max-w-md mx-auto">
                <Ticket className="h-14 w-14 text-[#ff8fa3] mx-auto mb-3" />
                <h3 className="text-xl font-bold text-[#ff4d6d]">
                  No Bookings Found
                </h3>
                <p className="text-gray-600 mt-2">
                  Your booking history is empty.
                </p>
                <Link
                  href="/trips"
                  className="mt-5 inline-block bg-black text-white px-6 py-3 rounded-lg font-semibold hover:opacity-80"
                >
                  Browse Trips
                </Link>
              </div>
            </div>
          )}

          {/* BOOKINGS LIST */}
          <div className="space-y-6">
            {filteredBookings.map((booking) => (
              <div
                key={booking.id}
                className="bg-white rounded-xl border border-[#ffdee6] p-6 shadow-md"
              >
                {/* TOP ROW */}
                <div className="flex justify-between items-center border-b border-[#ffdee6] pb-4 mb-4">
                  <div className="flex items-center space-x-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                        booking.status
                      )}`}
                    >
                      {booking.status}
                    </span>

                    <span className="text-sm text-gray-600">
                      PNR: {booking.pnr}
                    </span>

                    <span className="text-sm text-gray-500">
                      {formatDate(booking.createdAt)}
                    </span>
                  </div>

                  {/* Cancel Button */}
                  {(booking.status === "TICKETED" ||
                    booking.status === "PAID") && (
                    <button
                      onClick={() => cancelBooking(booking.id)}
                      className="text-red-600 hover:text-red-800 font-medium flex items-center"
                    >
                      <Trash2 className="h-4 w-4 mr-1" /> Cancel
                    </button>
                  )}
                </div>

                {/* MAIN BOOKING INFO */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* TRIP DETAILS */}
                  <div className="lg:col-span-2">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">
                      Trip Details
                    </h3>

                    <div className="flex items-center space-x-6">
                      {/* ORIGIN */}
                      <div className="text-center">
                        <MapPin className="h-6 w-6 text-[#ff4d6d] mx-auto" />
                        <div className="font-semibold text-gray-900">
                          {getOriginCity(booking)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {formatTime(booking.trip?.departureTime)}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {getOriginStationName(booking)}
                        </div>
                      </div>

                      {/* ARROW */}
                      <ArrowRight className="h-6 w-6 text-gray-400" />

                      {/* DESTINATION */}
                      <div className="text-center">
                        <MapPin className="h-6 w-6 text-[#ff4d6d] mx-auto" />
                        <div className="font-semibold text-gray-900">
                          {getDestinationCity(booking)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {formatTime(booking.trip?.arrivalTime)}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {getDestinationStationName(booking)}
                        </div>
                      </div>
                    </div>

                    {/* EXTRA DETAILS */}
                    <div className="grid grid-cols-2 gap-4 text-sm mt-6">
                      <p>
                        <strong>Date:</strong>{" "}
                        {formatDate(booking.trip?.departureDate)}
                      </p>
                      <p>
                        <strong>Seats:</strong> {getSeatNumbers(booking)}
                      </p>
                      <p>
                        <strong>Total:</strong>{" "}
                        {formatCurrency(booking.totalAmount)}
                      </p>
                      {booking.trip?.route?.distance && (
                        <p>
                          <strong>Distance:</strong>{" "}
                          {booking.trip.route.distance} km
                        </p>
                      )}
                    </div>
                  </div>

                  {/* PASSENGERS */}
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-4">
                      Passengers ({getPassengerDisplayInfo(booking).length})
                    </h3>
                    <div className="space-y-2 text-sm">
                      {getPassengerNames(booking).map((name, i) => (
                        <div
                          key={i}
                          className="flex items-center text-gray-700"
                        >
                          <User className="h-4 w-4 mr-2 text-gray-500" />
                          {name}
                        </div>
                      ))}
                    </div>

                    {/* BOOKING INFO */}
                    <h3 className="text-lg font-bold text-gray-800 mt-6 mb-2">
                      Booking Info
                    </h3>
                    <p className="text-sm">
                      <strong>Created:</strong>{" "}
                      {formatDateTime(booking.createdAt)}
                    </p>
                    {booking.expiresAt && (
                      <p className="text-sm">
                        <strong>Expires:</strong>{" "}
                        {formatDateTime(booking.expiresAt)}
                      </p>
                    )}
                  </div>
                </div>

                {/* ACTION BUTTONS */}
                <div className="mt-6 pt-6 border-t border-[#ffdee6] flex justify-end space-x-3">
                  <Link
                    href={`/bookings/${booking.id}`}
                    className="bg-black text-white px-5 py-2 rounded-lg hover:opacity-90 flex items-center"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    View Details
                  </Link>

                  {booking.status === "TICKETED" && (
                    <button className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 flex items-center">
                      <Ticket className="h-4 w-4 mr-2" />
                      Download Ticket
                    </button>
                  )}

                  {booking.status === "PAID" && (
                    <button className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 flex items-center">
                      <Ticket className="h-4 w-4 mr-2" />
                      View Ticket
                    </button>
                  )}

                  {booking.status === "PENDING" && (
                    <button
                      onClick={() => handlePayment(booking.id)}
                      className="bg-[#ff4d6d] text-white px-5 py-2 rounded-lg hover:bg-[#e8415d] flex items-center"
                    >
                      <CreditCard className="h-4 w-4 mr-2" />
                      Complete Payment
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </NavbarLayout>
  );
}
