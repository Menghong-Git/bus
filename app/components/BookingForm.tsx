"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useCreateBooking } from "../hooks/useBookings";
import { Trip, SeatMap, PassengerDetail } from "../types";
import { useRouter } from "next/navigation";

// Lucide Icons
import { X, UserRound, Calendar, MapPin, CreditCard } from "lucide-react";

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

  const handleSeatCountChange = (count: number) => {
    setSeatCount(Math.min(count, maxSeats));
  };

  const onSubmit = async (data: BookingFormData) => {
    try {
      const bookingData = {
        tripId: trip.id,
        seatNumbers: [],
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
    <div className="p-6 bg-[#fff0f3] rounded-2xl shadow-lg border border-[#ffdee6]">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-[#ff4d6d]">Book Your Trip</h2>

        <button
          onClick={onClose}
          className="text-[#ff4d6d] hover:text-[#e8415d] transition"
        >
          <X className="w-7 h-7" />
        </button>
      </div>

      {/* TRIP SUMMARY CARD */}
      <div className="mb-6 p-5 bg-white border border-[#ffdee6] rounded-xl shadow-sm">
        <h3 className="font-semibold text-lg text-gray-800 mb-3">
          Trip Summary
        </h3>

        <div className="space-y-2 text-gray-700">
          <p className="font-semibold text-xl text-[#ff4d6d] flex items-center">
            <MapPin className="w-5 h-5 mr-2 text-[#ff4d6d]" />
            {trip.route.origin.city} → {trip.route.destination.city}
          </p>

          <p className="flex items-center">
            <Calendar className="w-4 h-4 mr-2 text-[#ff4d6d]" />
            Date: {new Date(trip.departureDate).toLocaleDateString()}
          </p>

          <p>Time: {trip.departureTime}</p>

          <p className="text-xl font-bold text-[#ff4d6d] mt-3">
            Total: ${(trip.price * seatCount).toFixed(2)}
          </p>

          <p className="text-sm text-gray-600">
            {seatMap?.availableSeats ?? trip.capacity} seats available
          </p>
        </div>
      </div>

      {/* FORM */}
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* SEAT COUNT */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Number of Seats (1–{maxSeats})
          </label>

          <select
            value={seatCount}
            onChange={(e) => handleSeatCountChange(Number(e.target.value))}
            className="w-full p-3 border border-[#ffdee6] rounded-lg focus:ring-2 focus:ring-[#ff4d6d]"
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

        {/* PASSENGER DETAILS */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-[#ff4d6d]">
            Passenger Details
          </h3>

          {Array.from({ length: seatCount }).map((_, index) => (
            <div
              key={index}
              className="border border-[#ffdee6] bg-white rounded-xl p-5 shadow-sm"
            >
              <h4 className="flex items-center text-[#ff4d6d] font-semibold text-lg mb-4">
                <UserRound className="w-5 h-5 mr-2" />
                Passenger {index + 1}
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* FIRST NAME */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    {...register(`passengers.${index}.firstName`, {
                      required: "First name is required",
                    })}
                    className="w-full p-3 border border-[#ffdee6] rounded-lg focus:ring-2 focus:ring-[#ff4d6d]"
                    placeholder="Enter first name"
                  />
                  {errors.passengers?.[index]?.firstName && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.passengers[index]?.firstName?.message}
                    </p>
                  )}
                </div>

                {/* LAST NAME */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    {...register(`passengers.${index}.lastName`, {
                      required: "Last name is required",
                    })}
                    className="w-full p-3 border border-[#ffdee6] rounded-lg focus:ring-2 focus:ring-[#ff4d6d]"
                    placeholder="Enter last name"
                  />
                  {errors.passengers?.[index]?.lastName && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.passengers[index]?.lastName?.message}
                    </p>
                  )}
                </div>

                {/* EMAIL */}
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
                    className="w-full p-3 border border-[#ffdee6] rounded-lg focus:ring-2 focus:ring-[#ff4d6d]"
                    placeholder="Enter email"
                  />
                  {errors.passengers?.[index]?.email && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.passengers[index]?.email?.message}
                    </p>
                  )}
                </div>

                {/* PHONE */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    {...register(`passengers.${index}.phone`, {
                      required: "Phone is required",
                    })}
                    className="w-full p-3 border border-[#ffdee6] rounded-lg focus:ring-2 focus:ring-[#ff4d6d]"
                    placeholder="Enter phone number"
                  />
                  {errors.passengers?.[index]?.phone && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.passengers[index]?.phone?.message}
                    </p>
                  )}
                </div>

                {/* ID NUMBER */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ID Number *
                  </label>
                  <input
                    type="text"
                    {...register(`passengers.${index}.idNumber`, {
                      required: "ID number is required",
                    })}
                    className="w-full p-3 border border-[#ffdee6] rounded-lg focus:ring-2 focus:ring-[#ff4d6d]"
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

        {/* ACTION BUTTONS */}
        <div className="flex gap-4 mt-8">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 bg-black text-white py-3 rounded-lg font-semibold hover:opacity-90 transition"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={createBooking.isLoading || maxSeats === 0}
            className="flex-1 bg-[#ff4d6d] text-white py-3 rounded-lg font-semibold hover:bg-[#e8415d] transition disabled:bg-[#ffb6c4] disabled:cursor-not-allowed"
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
