"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/app/contexts/AuthContext";
import api from "@/app/lib/api";
import { Station } from "@/app/types";

interface CreateStationData {
  city: string;
  name: string;
  address: string;
}

export default function StationsManagement() {
  const { isOperator, isAdmin } = useAuth();
  const [stations, setStations] = useState<Station[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [newStation, setNewStation] = useState<CreateStationData>({
    city: "",
    name: "",
    address: "",
  });

  useEffect(() => {
    if (isOperator || isAdmin) {
      loadStations();
    }
  }, [isOperator, isAdmin]);

  const loadStations = async () => {
    try {
      setLoading(true);
      const stationsData = await api.getStations();
      console.log("Stations data:", stationsData);
      setStations(stationsData);
    } catch (err: any) {
      console.error("Failed to load stations:", err);
      setError("Failed to load stations data.");
      setStations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError("");

      if (!newStation.city || !newStation.name || !newStation.address) {
        setError("Please fill in all required fields.");
        return;
      }

      console.log("📤 Creating station with data:", newStation);
      await api.createStation(newStation);

      setShowCreateForm(false);
      setNewStation({
        city: "",
        name: "",
        address: "",
      });
      loadStations();
    } catch (error: any) {
      console.error("Failed to create station:", error);
      setError(
        error.response?.data?.message ||
          "Failed to create station. Please try again."
      );
    }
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
        <h2 className="text-2xl font-bold text-gray-900">
          Stations Management
        </h2>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Add New Station
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Create Station Form */}
      {showCreateForm && (
        <div className="mb-6 p-6 border border-gray-200 rounded-lg bg-gray-50">
          <h3 className="text-lg font-semibold mb-4">Create New Station</h3>
          <form
            onSubmit={handleCreateStation}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                City *
              </label>
              <input
                type="text"
                value={newStation.city}
                onChange={(e) =>
                  setNewStation((prev) => ({ ...prev, city: e.target.value }))
                }
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., New York"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Station Name *
              </label>
              <input
                type="text"
                value={newStation.name}
                onChange={(e) =>
                  setNewStation((prev) => ({ ...prev, name: e.target.value }))
                }
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Central Station"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address *
              </label>
              <input
                type="text"
                value={newStation.address}
                onChange={(e) =>
                  setNewStation((prev) => ({
                    ...prev,
                    address: e.target.value,
                  }))
                }
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., 123 Main Street, City, State"
                required
              />
            </div>

            <div className="md:col-span-2 flex gap-4 pt-4">
              <button
                type="submit"
                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 transition"
              >
                Create Station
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

      {/* Stations List */}
      {!loading && (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  City
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Station Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Address
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Created
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {stations.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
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
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      <p>
                        No stations found. Create your first station to get
                        started.
                      </p>
                      <p className="text-sm text-gray-400 mt-1">
                        You need stations before you can create routes.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                stations.map((station) => (
                  <tr key={station.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap font-medium">
                      {station.city}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {station.name}
                    </td>
                    <td className="px-6 py-4">
                      <div
                        className="max-w-xs truncate"
                        title={station.address}
                      >
                        {station.address}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(station.createdAt).toLocaleDateString()}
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
          Stations Management Tips
        </h3>
        <ul className="text-blue-700 text-sm space-y-1">
          <li>• Create stations before creating routes</li>
          <li>• Use clear city names and station names</li>
          <li>• Include full address for passenger reference</li>
          <li>• You need at least 2 stations to create a route</li>
          <li>• Stations can be used as both origins and destinations</li>
        </ul>
      </div>
    </div>
  );
}
