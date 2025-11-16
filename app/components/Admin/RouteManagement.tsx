"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/app/contexts/AuthContext";
import api from "@/app/lib/api";
import { Route, Station } from "@/app/types";

interface CreateRouteData {
  originId: string;
  destinationId: string;
  distance: number;
  estimatedDuration: number;
}

export default function RouteManagement() {
  const { isOperator, isAdmin } = useAuth();
  const [routes, setRoutes] = useState<Route[]>([]);
  const [stations, setStations] = useState<Station[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [newRoute, setNewRoute] = useState<CreateRouteData>({
    originId: "",
    destinationId: "",
    distance: 0,
    estimatedDuration: 0,
  });

  useEffect(() => {
    if (isOperator || isAdmin) {
      loadData();
    }
  }, [isOperator, isAdmin]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [routesData, stationsData] = await Promise.all([
        api.getRoutes(),
        api.getStations(),
      ]);

      console.log("📋 Routes data:", routesData);
      console.log("📋 Stations data:", stationsData);

      // Ensure routes have proper number types
      const sanitizedRoutes = routesData.map((route) => ({
        ...route,
        distance: Number(route.distance) || 0,
        estimatedDuration: Number(route.estimatedDuration) || 0,
      }));

      setRoutes(sanitizedRoutes);
      setStations(stationsData);
    } catch (err: any) {
      console.error("Failed to load data:", err);
      setError("Failed to load routes data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError("");
      setSuccess("");

      // Validate form data
      if (
        !newRoute.originId ||
        !newRoute.destinationId ||
        newRoute.distance <= 0 ||
        newRoute.estimatedDuration <= 0
      ) {
        setError("Please fill in all required fields with valid values.");
        return;
      }

      if (newRoute.originId === newRoute.destinationId) {
        setError("Origin and destination cannot be the same.");
        return;
      }

      const routeData = {
        originId: newRoute.originId,
        destinationId: newRoute.destinationId,
        distance: Number(newRoute.distance),
        estimatedDuration: Number(newRoute.estimatedDuration),
      };

      console.log("📤 Creating route with data:", routeData);
      await api.createRoute(routeData);

      setSuccess("Route created successfully!");
      setShowCreateForm(false);
      setNewRoute({
        originId: "",
        destinationId: "",
        distance: 0,
        estimatedDuration: 0,
      });

      // Reload data
      await loadData();

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(""), 3000);
    } catch (error: any) {
      console.error("Failed to create route:", error);
      setError(
        error.response?.data?.message ||
          error.message ||
          "Failed to create route. Please try again."
      );
    }
  };

  const handleDeleteRoute = async (routeId: string) => {
    if (
      !confirm(
        "Are you sure you want to delete this route? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await api.deleteRoute(routeId);
      setSuccess("Route deleted successfully!");
      await loadData();

      setTimeout(() => setSuccess(""), 3000);
    } catch (error: any) {
      console.error("Failed to delete route:", error);
      setError("Failed to delete route. Please try again.");
    }
  };

  const calculateDuration = (distance: number): number => {
    // Estimate duration based on distance (assuming average speed of 60 km/h)
    return Math.round((distance / 60) * 60);
  };

  // Safe data access functions with proper type checking
  const getRouteOrigin = (route: Route) => {
    if (route.origin && typeof route.origin === "object") {
      return route.origin;
    }
    return {
      id: "",
      city: "Unknown",
      name: "Unknown Station",
      address: "",
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  };

  const getRouteDestination = (route: Route) => {
    if (route.destination && typeof route.destination === "object") {
      return route.destination;
    }
    return {
      id: "",
      city: "Unknown",
      name: "Unknown Station",
      address: "",
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  };

  const getRouteDistance = (route: Route): number => {
    const distance = route.distance;
    // Handle string, number, or undefined/null values
    if (typeof distance === "number") {
      return distance;
    }
    if (typeof distance === "string") {
      const parsed = parseFloat(distance);
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  };

  const getRouteDuration = (route: Route): number => {
    const duration = route.estimatedDuration;
    // Handle string, number, or undefined/null values
    if (typeof duration === "number") {
      return duration;
    }
    if (typeof duration === "string") {
      const parsed = parseInt(duration);
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  };

  const getRouteCreatedAt = (route: Route): string => {
    return route.createdAt || route.createdAt || new Date().toISOString();
  };

  // Safe number formatting function
  const formatDistance = (distance: number): string => {
    const num = getRouteDistance({ distance } as Route);
    return typeof num === "number" && !isNaN(num) ? num.toFixed(1) : "0.0";
  };

  // Calculate statistics safely
  const calculateStats = () => {
    const totalDistance = routes.reduce(
      (sum, route) => sum + getRouteDistance(route),
      0
    );
    const totalDuration = routes.reduce(
      (sum, route) => sum + getRouteDuration(route),
      0
    );
    const averageDuration =
      routes.length > 0 ? Math.round(totalDuration / routes.length) : 0;

    return {
      totalDistance: totalDistance.toFixed(1),
      averageDuration,
      totalRoutes: routes.length,
    };
  };

  const stats = calculateStats();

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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Route Management</h2>
          <p className="text-gray-600 mt-1">
            Create and manage bus routes between stations
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="mt-4 sm:mt-0 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center justify-center sm:justify-start"
        >
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          Create New Route
        </button>
      </div>

      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded">
          {success}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Create Route Form */}
      {showCreateForm && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Create New Route</h3>
            <button
              onClick={() => {
                setShowCreateForm(false);
                setError("");
              }}
              className="text-gray-500 hover:text-gray-700"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <form onSubmit={handleCreateRoute} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Origin Station *
                </label>
                <select
                  value={newRoute.originId}
                  onChange={(e) =>
                    setNewRoute((prev) => ({
                      ...prev,
                      originId: e.target.value,
                    }))
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select Origin Station</option>
                  {stations.map((station) => (
                    <option key={station.id} value={station.id}>
                      {station.city} - {station.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Destination Station *
                </label>
                <select
                  value={newRoute.destinationId}
                  onChange={(e) =>
                    setNewRoute((prev) => ({
                      ...prev,
                      destinationId: e.target.value,
                    }))
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select Destination Station</option>
                  {stations.map((station) => (
                    <option key={station.id} value={station.id}>
                      {station.city} - {station.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Distance (km) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  value={newRoute.distance}
                  onChange={(e) => {
                    const distance = parseFloat(e.target.value) || 0;
                    setNewRoute((prev) => ({
                      ...prev,
                      distance,
                      estimatedDuration: calculateDuration(distance),
                    }));
                  }}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter distance in kilometers"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estimated Duration (minutes) *
                </label>
                <input
                  type="number"
                  min="1"
                  value={newRoute.estimatedDuration}
                  onChange={(e) =>
                    setNewRoute((prev) => ({
                      ...prev,
                      estimatedDuration: parseInt(e.target.value) || 0,
                    }))
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter duration in minutes"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Automatically calculated based on distance (60 km/h average
                  speed)
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-medium"
              >
                Create Route
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCreateForm(false);
                  setError("");
                  setNewRoute({
                    originId: "",
                    destinationId: "",
                    distance: 0,
                    estimatedDuration: 0,
                  });
                }}
                className="bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition font-medium"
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

      {/* Routes List */}
      {!loading && (
        <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Route
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Distance
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {routes.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center text-gray-500">
                        <svg
                          className="w-16 h-16 mb-4 text-gray-300"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1}
                            d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                          />
                        </svg>
                        <h3 className="text-lg font-medium mb-2">
                          No Routes Found
                        </h3>
                        <p className="mb-4">
                          {stations.length === 0
                            ? "You need to create stations first before creating routes."
                            : "Get started by creating your first route."}
                        </p>
                        {stations.length > 0 && (
                          <button
                            onClick={() => setShowCreateForm(true)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                          >
                            Create First Route
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  routes.map((route) => {
                    const origin = getRouteOrigin(route);
                    const destination = getRouteDestination(route);
                    const duration = getRouteDuration(route);
                    const distance = getRouteDistance(route);

                    return (
                      <tr
                        key={route.id}
                        className="hover:bg-gray-50 transition"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <svg
                                className="h-5 w-5 text-blue-600"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                              </svg>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {origin.city} → {destination.city}
                              </div>
                              <div className="text-sm text-gray-500">
                                {origin.name} to {destination.name}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 font-medium">
                            {formatDistance(distance)} km
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {Math.floor(duration / 60)}h {duration % 60}m
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(
                            getRouteCreatedAt(route)
                          ).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button className="text-blue-600 hover:text-blue-900 transition">
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteRoute(route.id)}
                              className="text-red-600 hover:text-red-900 transition"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stats Summary */}
      {routes.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-sm text-blue-600 font-medium">
              Total Routes
            </div>
            <div className="text-2xl font-bold text-blue-900">
              {stats.totalRoutes}
            </div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-sm text-green-600 font-medium">
              Total Distance
            </div>
            <div className="text-2xl font-bold text-green-900">
              {stats.totalDistance} km
            </div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="text-sm text-purple-600 font-medium">
              Average Duration
            </div>
            <div className="text-2xl font-bold text-purple-900">
              {stats.averageDuration} min
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
