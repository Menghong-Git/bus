import { useQuery } from "react-query";
import { api } from "../lib/api";
import { Trip, SeatMap } from "../types";

export interface SearchParams {
  originCity: string;
  destinationCity: string;
  departureDate: string;
  passengerCount?: string;
}

export const useSearchTrips = (params: SearchParams) => {
  return useQuery(["trips", params], () => api.searchTrips(params), {
    enabled:
      !!params.originCity && !!params.destinationCity && !!params.departureDate,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useTrip = (id: string) => {
  return useQuery(["trip", id], () => api.getTripById(id), {
    enabled: !!id,
  });
};

export const useSeatMap = (tripId: string) => {
  return useQuery(["seatMap", tripId], () => api.getSeatMap(tripId), {
    enabled: !!tripId,
  });
};
