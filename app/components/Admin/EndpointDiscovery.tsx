"use client";

import { useState } from "react";
import { useAuth } from "@/app/contexts/AuthContext";
import api from "@/app/lib/api";

export default function EndpointDiscovery() {
  const { isOperator, isAdmin } = useAuth();
  const [endpointResult, setEndpointResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const discoverEndpoints = async () => {
    try {
      setLoading(true);

      // Test different possible endpoints
      const endpoints = [
        "/buses",
        "/bus",
        "/vehicles",
        "/vehicle",
        "/transport",
        "/transports",
      ];

      const results: any = {};

      // Test GET first to see what exists
      for (const endpoint of endpoints) {
        try {
          const response = await api.client.get(endpoint);
          results[endpoint] = {
            method: "GET",
            status: "success",
            data: response.data,
          };
        } catch (error: any) {
          results[endpoint] = {
            method: "GET",
            status: "error",
            error: error.response?.data || error.message,
          };
        }
      }

      setEndpointResult(results);
    } catch (error) {
      console.error("Endpoint discovery failed:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOperator && !isAdmin) {
    return null;
  }

  return (
    <div className="bg-purple-50 border border-purple-200 rounded-lg p-6 mb-6">
      <h3 className="text-lg font-semibold text-purple-800 mb-4">
        🔍 Endpoint Discovery
      </h3>
      <p className="text-purple-700 text-sm mb-4">
        Let's discover what endpoints are available for bus management.
      </p>

      <button
        onClick={discoverEndpoints}
        disabled={loading}
        className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 disabled:opacity-50"
      >
        {loading ? "Discovering..." : "Discover Endpoints"}
      </button>

      {endpointResult && (
        <div className="mt-4">
          <h4 className="font-semibold text-purple-700 mb-2">
            Endpoint Results:
          </h4>
          <pre className="bg-gray-800 text-green-400 p-4 rounded text-sm overflow-auto max-h-96">
            {JSON.stringify(endpointResult, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
