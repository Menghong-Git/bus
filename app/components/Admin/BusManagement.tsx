"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/app/contexts/AuthContext";
import api from "@/app/lib/api";
import { Bus } from "@/app/types";

interface CreateBusData {
  name: string;
  licensePlate: string;
  capacity: number;
  amenities: string[];
}

// Helper function to safely extract array from API response
const extractArrayFromResponse = <T,>(response: any): T[] => {
  if (Array.isArray(response)) {
    return response;
  }

  if (response && typeof response === "object") {
    // Check common response structures
    if (Array.isArray(response.data)) {
      return response.data;
    }
    if (Array.isArray(response.buses)) {
      return response.buses;
    }
    if (Array.isArray(response.items)) {
      return response.items;
    }

    // If response is an object with array-like structure, convert to array
    if (
      response.data &&
      typeof response.data === "object" &&
      !Array.isArray(response.data)
    ) {
      return Object.values(response.data);
    }
  }

  // If we can't find an array, return empty array
  return [];
};

export default function BusManagement() {
  const { isOperator, isAdmin } = useAuth();
  const [buses, setBuses] = useState<Bus[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [newBus, setNewBus] = useState<CreateBusData>({
    name: "",
    licensePlate: "",
    capacity: 0,
    amenities: [],
  });

  const amenityOptions = [
    "WiFi",
    "Air Conditioning",
    "USB Charging",
    "Reclining Seats",
    "TV",
    "Restroom",
    "Snack Service",
    "Luggage Storage",
  ];

  useEffect(() => {
    if (isOperator || isAdmin) {
      loadBuses();
    }
  }, [isOperator, isAdmin]);

  const loadBuses = async () => {
    try {
      setLoading(true);
      const response = await api.getBuses();

      // Use the helper function to safely extract buses array
      const busesData = extractArrayFromResponse<Bus>(response);

      console.log("API Response:", response);
      console.log("Extracted buses:", busesData);

      setBuses(busesData);
    } catch (err: any) {
      console.error("Failed to load buses:", err);
      setError(
        "Failed to load buses data. Please check if the API endpoint is available."
      );
      setBuses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBus = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError("");

      // Validate form data
      if (!newBus.name || !newBus.licensePlate || newBus.capacity <= 0) {
        setError("Please fill in all required fields with valid values.");
        return;
      }

      // Use the exact field names from backend DTO
      const busData = {
        name: newBus.name,
        licensePlate: newBus.licensePlate,
        capacity: newBus.capacity,
        amenities: newBus.amenities,
      };

      console.log("📤 Creating bus with data:", busData);
      await api.createBus(busData);

      setShowCreateForm(false);
      setNewBus({
        name: "",
        licensePlate: "",
        capacity: 0,
        amenities: [],
      });
      loadBuses();
    } catch (error: any) {
      console.error("❌ Bus creation failed:", error);
      setError(error.message || "Failed to create bus. Please try again.");
    }
  };

  const handleAmenityToggle = (amenity: string) => {
    setNewBus((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const toggleBusStatus = async (busId: string, currentStatus: boolean) => {
    try {
      await api.updateBus(busId, { isActive: !currentStatus });
      loadBuses(); // Refresh the list
    } catch (error: any) {
      console.error("Failed to update bus status:", error);
      alert("Failed to update bus status. Please try again.");
    }
  };

  // Safe bus data access
  const getBusName = (bus: Bus): string => {
    return bus?.name || "Unknown Bus";
  };

  const getBusLicensePlate = (bus: Bus): string => {
    return bus?.licensePlate || "N/A";
  };

  const getBusCapacity = (bus: Bus): number => {
    return bus?.capacity || 0;
  };

  const getBusAmenities = (bus: Bus): string[] => {
    return bus?.amenities || [];
  };

  const getBusStatus = (bus: Bus): boolean => {
    return bus?.isActive !== false; // Default to true if undefined
  };

  if (!isOperator && !isAdmin) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 text-center">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Access Denied
        </h2>
        <p className="text-gray-600">
          You need operator or admin privileges to access this page.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Bus Management</h2>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Add New Bus
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Create Bus Form */}
      {showCreateForm && (
        <div className="mb-6 p-6 border border-gray-200 rounded-lg bg-gray-50">
          <h3 className="text-lg font-semibold mb-4">Add New Bus</h3>
          <form
            onSubmit={handleCreateBus}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bus Name *
              </label>
              <input
                type="text"
                value={newBus.name}
                onChange={(e) =>
                  setNewBus((prev) => ({ ...prev, name: e.target.value }))
                }
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Express Coach 101"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                License Plate *
              </label>
              <input
                type="text"
                value={newBus.licensePlate}
                onChange={(e) =>
                  setNewBus((prev) => ({
                    ...prev,
                    licensePlate: e.target.value.toUpperCase(),
                  }))
                }
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., ABC123"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Capacity *
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={newBus.capacity}
                onChange={(e) =>
                  setNewBus((prev) => ({
                    ...prev,
                    capacity: parseInt(e.target.value) || 0,
                  }))
                }
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Spacer column to maintain grid layout */}
            <div></div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amenities
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {amenityOptions.map((amenity) => (
                  <label key={amenity} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={newBus.amenities.includes(amenity)}
                      onChange={() => handleAmenityToggle(amenity)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">{amenity}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="md:col-span-2 flex gap-4 pt-4">
              <button
                type="submit"
                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 transition"
              >
                Create Bus
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCreateForm(false);
                  setError("");
                }}
                className="bg-gray-600 text-white px-6 py-2 rounded hover:bg-gray-700 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      )}

      {/* Buses List */}
      {!loading && (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Bus Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  License Plate
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Capacity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Amenities
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {buses.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-8 text-center text-gray-500"
                  >
                    <div className="flex flex-col items-center">
                      <svg
                        className="w-12 h-12 text-gray-400 mb-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      <p>
                        No buses found. Create your first bus to get started.
                      </p>
                      <p className="text-sm text-gray-400 mt-1">
                        If you expected to see buses here, check the browser
                        console for API response details.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                buses.map((bus) => (
                  <tr key={bus.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap font-medium">
                      {getBusName(bus)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getBusLicensePlate(bus)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getBusCapacity(bus)} seats
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {getBusAmenities(bus)
                          .slice(0, 3)
                          .map((amenity) => (
                            <span
                              key={amenity}
                              className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded"
                            >
                              {amenity}
                            </span>
                          ))}
                        {getBusAmenities(bus).length > 3 && (
                          <span className="inline-block bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                            +{getBusAmenities(bus).length - 3} more
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() =>
                          toggleBusStatus(bus.id, getBusStatus(bus))
                        }
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          getBusStatus(bus)
                            ? "bg-green-100 text-green-800 hover:bg-green-200"
                            : "bg-red-100 text-red-800 hover:bg-red-200"
                        }`}
                      >
                        {getBusStatus(bus) ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button className="text-blue-600 hover:text-blue-900 text-sm mr-3">
                        Edit
                      </button>
                      <button className="text-red-600 hover:text-red-900 text-sm">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Help Section */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-blue-800 mb-2">
          Bus Management Tips
        </h3>
        <ul className="text-blue-700 text-sm space-y-1">
          <li>• Create buses before creating routes and trips</li>
          <li>• Set appropriate capacity based on bus size</li>
          <li>• Select amenities that your bus actually provides</li>
          <li>• Use descriptive names for easy identification</li>
          <li>• License plates should be unique for each bus</li>
        </ul>
      </div>
    </div>
  );
}
