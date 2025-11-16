"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useCreateBooking } from "../hooks/useBookings";
import { Trip, SeatMap, PassengerDetail } from "../types";
import { useRouter } from "next/navigation";

interface BookingFormProps {
  trip: Trip;
  seatMap: SeatMap | undefined;
  onClose: () => void;
}

interface BookingFormData {
  passengers: PassengerDetail[];
}

export default function BookingForm({
  trip,
  seatMap,
  onClose,
}: BookingFormProps) {
  const [seatCount, setSeatCount] = useState(1);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BookingFormData>();
  const createBooking = useCreateBooking();
  const router = useRouter();

  // Calculate max seats safely
  const maxSeats = Math.min(seatMap?.availableSeats ?? trip.capacity, 5);

  // Update seat count if it exceeds available seats
  const handleSeatCountChange = (count: number) => {
    setSeatCount(Math.min(count, maxSeats));
  };

  const onSubmit = async (data: BookingFormData) => {
    try {
      const bookingData = {
        tripId: trip.id,
        seatNumbers: [], // provide seat numbers as a string (empty by default) — populate if you have specific seat selection
        seatCount,
        passengers: data.passengers.slice(0, seatCount),
      };

      await createBooking.mutateAsync(bookingData);
      onClose();
      router.push("/bookings");
    } catch (error) {
      console.error("Booking failed:", error);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Book Your Trip</h2>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 text-2xl"
        >
          ✕
        </button>
      </div>

      {/* Trip Summary */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg">
        <h3 className="font-semibold mb-2">Trip Summary</h3>
        <p className="font-semibold">
          {trip.route.origin.city} → {trip.route.destination.city}
        </p>
        <p>Date: {new Date(trip.departureDate).toLocaleDateString()}</p>
        <p>Time: {trip.departureTime}</p>
        <p className="font-bold text-lg">
          Total: ${(trip.price * seatCount).toFixed(2)}
        </p>
        <p className="text-sm text-gray-600 mt-1">
          {seatMap?.availableSeats ?? trip.capacity} seats available
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Seat Count Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Number of Seats (1-{maxSeats})
          </label>
          <select
            value={seatCount}
            onChange={(e) => handleSeatCountChange(Number(e.target.value))}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {Array.from({ length: maxSeats }, (_, i) => i + 1).map((num) => (
              <option key={num} value={num}>
                {num} Seat{num > 1 ? "s" : ""}
              </option>
            ))}
          </select>
          {maxSeats === 0 && (
            <p className="text-red-500 text-sm mt-1">
              No seats available for booking
            </p>
          )}
        </div>

        {/* Passenger Details */}
        <div className="space-y-6">
          <h3 className="text-lg font-semibold">Passenger Details</h3>

          {Array.from({ length: seatCount }).map((_, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <h4 className="font-semibold mb-4 text-blue-600">
                Passenger {index + 1}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    {...register(`passengers.${index}.firstName`, {
                      required: "First name is required",
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter first name"
                  />
                  {errors.passengers?.[index]?.firstName && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.passengers[index]?.firstName?.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    {...register(`passengers.${index}.lastName`, {
                      required: "Last name is required",
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter last name"
                  />
                  {errors.passengers?.[index]?.lastName && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.passengers[index]?.lastName?.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    {...register(`passengers.${index}.email`, {
                      required: "Email is required",
                      pattern: {
                        value: /^\S+@\S+$/i,
                        message: "Invalid email address",
                      },
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter email"
                  />
                  {errors.passengers?.[index]?.email && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.passengers[index]?.email?.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    {...register(`passengers.${index}.phone`, {
                      required: "Phone is required",
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter phone number"
                  />
                  {errors.passengers?.[index]?.phone && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.passengers[index]?.phone?.message}
                    </p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ID Number *
                  </label>
                  <input
                    type="text"
                    {...register(`passengers.${index}.idNumber`, {
                      required: "ID number is required",
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter ID/passport number"
                  />
                  {errors.passengers?.[index]?.idNumber && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.passengers[index]?.idNumber?.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mt-8">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 bg-gray-300 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-400 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={createBooking.isLoading || maxSeats === 0}
            className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:bg-blue-300 disabled:cursor-not-allowed"
          >
            {createBooking.isLoading
              ? "Booking..."
              : maxSeats === 0
              ? "No Seats Available"
              : `Confirm Booking - $${(trip.price * seatCount).toFixed(2)}`}
          </button>
        </div>
      </form>
    </div>
  );
}
