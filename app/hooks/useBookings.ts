import { useMutation, useQuery, useQueryClient } from "react-query";
import { api } from "../lib/api";
import { CreateBookingRequest, Booking } from "../types";

export const useBookings = () => {
  return useQuery("bookings", () => api.getMyBookings(), {
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};

export const useBooking = (id: string) => {
  return useQuery(["booking", id], () => api.getBookingDetails(id), {
    enabled: !!id,
  });
};

export const useCreateBooking = () => {
  const queryClient = useQueryClient();
  return useMutation((data: CreateBookingRequest) => api.createBooking(data), {
    onSuccess: () => {
      queryClient.invalidateQueries("bookings");
    },
  });
};

export const useCancelBooking = () => {
  const queryClient = useQueryClient();
  return useMutation((id: string) => api.cancelBooking(id), {
    onSuccess: () => {
      queryClient.invalidateQueries("bookings");
    },
  });
};
