"use client";

import { useAuth } from "@/app/contexts/AuthContext";
import api from "@/app/lib/api";
import { Booking, formatCurrency } from "@/app/types";
import Link from "next/link";
import { useState, useEffect } from "react";
import NavbarLayout from "../components/Layout/Layout";

// Safe date formatting utilities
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

export default function MyBookings() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    // Only fetch bookings if authenticated and not loading
    if (isAuthenticated && !authLoading) {
      fetchBookings();
    }
  }, [isAuthenticated, authLoading]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const bookingsData = await api.getMyBookings();

      // Handle case where backend might return different structure
      const adaptedBookings = bookingsData.map((booking: any) => {
        // If passengerDetails is a string, parse it
        if (typeof booking.passengerDetails === "string") {
          try {
            return {
              ...booking,
              passengerDetails: JSON.parse(booking.passengerDetails),
            };
          } catch {
            return booking;
          }
        }
        return booking;
      });

      setBookings(adaptedBookings);
    } catch (err: any) {
      console.error("Error fetching bookings:", err);
      setError("Failed to load bookings. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (bookingId: string) => {
    if (
      !confirm(
        "Are you sure you want to cancel this booking? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await api.cancelBooking(bookingId);
      fetchBookings(); // Refresh the list
    } catch (err: any) {
      console.error("Error cancelling booking:", err);
      alert("Failed to cancel booking. Please try again.");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "TICKETED":
        return "bg-green-100 text-green-800";
      case "PAID":
        return "bg-blue-100 text-blue-800";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      case "EXPIRED":
        return "bg-gray-100 text-gray-800";
      case "FAILED":
        return "bg-red-100 text-red-800";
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

  // Safe helper functions
  const getOriginCity = (booking: Booking): string => {
    return booking.trip?.route?.origin?.city || "Unknown";
  };

  const getDestinationCity = (booking: Booking): string => {
    return booking.trip?.route?.destination?.city || "Unknown";
  };

  const getSeatNumbers = (booking: Booking): string => {
    if (!booking.seats || booking.seats.length === 0) {
      return `${booking.passengers?.length || 0} seats`;
    }
    return booking.seats.map((seat) => `Seat ${seat}`).join(", ");
  };

  const getPassengerNames = (booking: Booking): string[] => {
    if (!booking.passengers || booking.passengers.length === 0) {
      return ["No passenger details"];
    }
    return booking.passengers.map((passenger) => passenger.name);
  };

  const getTripDate = (booking: Booking): string | undefined => {
    return booking.trip?.departureDate || booking.trip?.date;
  };

  // Show loading state while checking authentication
  if (authLoading) {
    return (
      <NavbarLayout>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Checking authentication...</p>
          </div>
        </div>
      </NavbarLayout>
    );
  }

  // Show sign-in prompt if not authenticated
  if (!isAuthenticated) {
    return (
      <NavbarLayout>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Please sign in to view your bookings
            </h2>
            <p className="text-gray-600 mb-4">
              You need to be logged in to access your booking history.
            </p>
            <Link
              href="/auth/signin"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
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
      <div className="min-h-screen bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
            <p className="mt-2 text-sm text-gray-600">
              Manage your bus ticket bookings and view booking history
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Welcome back, {user?.firstName || user?.email}!
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="mb-6">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                {[
                  { key: "all", label: "All Bookings", count: bookings.length },
                  {
                    key: "upcoming",
                    label: "Upcoming",
                    count: bookings.filter(
                      (b) => b.status === "TICKETED" || b.status === "PAID"
                    ).length,
                  },
                  {
                    key: "past",
                    label: "Past",
                    count: bookings.filter(
                      (b) =>
                        b.status === "CANCELLED" ||
                        b.status === "EXPIRED" ||
                        b.status === "REFUNDED"
                    ).length,
                  },
                  {
                    key: "cancelled",
                    label: "Cancelled",
                    count: bookings.filter((b) => b.status === "CANCELLED")
                      .length,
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

          {/* Bookings List */}
          {!loading && filteredBookings.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <svg
                  className="mx-auto h-12 w-12"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No bookings found
              </h3>
              <p className="text-gray-500 mb-4">
                {filter === "all"
                  ? "You haven't made any bookings yet."
                  : `No ${filter} bookings found.`}
              </p>
              {filter === "all" && (
                <Link
                  href="/search"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  Search for trips
                </Link>
              )}
            </div>
          )}

          {/* Bookings Grid */}
          {!loading && filteredBookings.length > 0 && (
            <div className="space-y-6">
              {filteredBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden"
                >
                  {/* Booking Header */}
                  <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                          booking.status
                        )}`}
                      >
                        {booking.status}
                      </span>
                      <span className="text-sm text-gray-500">
                        PNR: {booking.pnr}
                      </span>
                      <span className="text-sm text-gray-500">
                        {formatDate(booking.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center space-x-3">
                      {(booking.status === "TICKETED" ||
                        booking.status === "PAID") && (
                        <button
                          onClick={() => cancelBooking(booking.id)}
                          className="text-sm text-red-600 hover:text-red-800 font-medium"
                        >
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Booking Details */}
                  <div className="p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Trip Information */}
                      <div className="lg:col-span-2">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                          Trip Details
                        </h3>

                        {booking.trip && (
                          <div className="space-y-4">
                            {/* Route */}
                            <div className="flex items-center space-x-4">
                              <div className="text-center">
                                <div className="font-semibold text-gray-900">
                                  {getOriginCity(booking)}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {formatTime(booking.trip.departureTime)}
                                </div>
                                <div className="text-xs text-gray-400 mt-1">
                                  {booking.trip.route?.origin?.name}
                                </div>
                              </div>

                              <div className="flex-1 flex items-center">
                                <div className="flex-1 border-t-2 border-gray-300"></div>
                                <div className="mx-2 text-gray-400">
                                  <svg
                                    className="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M17 8l4 4m0 0l-4 4m4-4H3"
                                    />
                                  </svg>
                                </div>
                                <div className="flex-1 border-t-2 border-gray-300"></div>
                              </div>

                              <div className="text-center">
                                <div className="font-semibold text-gray-900">
                                  {getDestinationCity(booking)}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {formatTime(booking.trip.arrivalTime)}
                                </div>
                                <div className="text-xs text-gray-400 mt-1">
                                  {booking.trip.route?.destination?.name}
                                </div>
                              </div>
                            </div>

                            {/* Trip Details */}
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <span className="text-gray-500">
                                  Travel Date:
                                </span>
                                <span className="ml-2 font-medium">
                                  {formatDate(getTripDate(booking))}
                                </span>
                              </div>

                              <div>
                                <span className="text-gray-500">Seats:</span>
                                <span className="ml-2 font-medium">
                                  {getSeatNumbers(booking)}
                                </span>
                              </div>
                              <div>
                                <span className="text-gray-500">
                                  Total Amount:
                                </span>
                                <span className="ml-2 font-medium">
                                  {formatCurrency(booking.totalAmount)}
                                </span>
                              </div>
                              {booking.trip.route?.estimatedDuration && (
                                <div>
                                  <span className="text-gray-500">
                                    Duration:
                                  </span>
                                  <span className="ml-2 font-medium">
                                    {Math.floor(
                                      booking.trip.route.estimatedDuration / 60
                                    )}
                                    h{" "}
                                    {booking.trip.route.estimatedDuration % 60}m
                                  </span>
                                </div>
                              )}
                              {booking.trip.route?.distance && (
                                <div>
                                  <span className="text-gray-500">
                                    Distance:
                                  </span>
                                  <span className="ml-2 font-medium">
                                    {booking.trip.route.distance} km
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Passenger & Status Information */}
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-2">
                            Passengers ({booking.passengers?.length || 0})
                          </h4>
                          <div className="space-y-2 text-sm">
                            {getPassengerNames(booking).map((name, index) => (
                              <div
                                key={index}
                                className="text-gray-600 flex items-center"
                              >
                                <svg
                                  className="h-4 w-4 mr-2 text-gray-400"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                  />
                                </svg>
                                {name}
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h4 className="font-semibold text-gray-900 mb-2">
                            Booking Information
                          </h4>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-500">Created:</span>
                              <span className="font-medium">
                                {formatDateTime(booking.createdAt)}
                              </span>
                            </div>
                            {booking.expiresAt && (
                              <div className="flex justify-between">
                                <span className="text-gray-500">Expires:</span>
                                <span className="font-medium">
                                  {formatDateTime(booking.expiresAt)}
                                </span>
                              </div>
                            )}
                            <div className="flex justify-between">
                              <span className="text-gray-500">Passengers:</span>
                              <span className="font-medium">
                                {booking.passengers?.length || 0}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-6 pt-6 border-t border-gray-200 flex justify-end space-x-3">
                      <Link
                        href={`/bookings/${booking.id}`}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                      >
                        View Details
                      </Link>

                      {booking.status === "TICKETED" && (
                        <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
                          Download Ticket
                        </button>
                      )}

                      {booking.status === "PAID" && (
                        <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700">
                          View Ticket
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </NavbarLayout>
  );
}
