"use client";

import { useState } from "react";
import { useAuth } from "@/app/contexts/AuthContext";
import api from "@/app/lib/api";

export default function DebugBackend() {
  const { isOperator, isAdmin } = useAuth();
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testBackend = async () => {
    try {
      setLoading(true);

      // Test different endpoints to understand the structure
      const endpoints = [
        { name: "Buses", endpoint: "/buses" },
        { name: "Routes", endpoint: "/routes" },
        { name: "Stations", endpoint: "/stations" },
        { name: "Trips", endpoint: "/trips" },
      ];

      const results: any = {};

      for (const endpoint of endpoints) {
        try {
          // Use the public client property
          const response = await api.client.get(endpoint.endpoint);
          results[endpoint.name] = {
            status: "success",
            data: response.data,
          };
        } catch (error: any) {
          results[endpoint.name] = {
            status: "error",
            error: error.response?.data || error.message,
          };
        }
      }

      setDebugInfo(results);
    } catch (error) {
      console.error("Debug failed:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOperator && !isAdmin) {
    return null;
  }

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
      <h3 className="text-lg font-semibold text-yellow-800 mb-4">
        Backend Debug Information
      </h3>

      <button
        onClick={testBackend}
        disabled={loading}
        className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700 disabled:opacity-50"
      >
        {loading ? "Testing..." : "Test Backend Endpoints"}
      </button>

      {debugInfo && (
        <div className="mt-4">
          <h4 className="font-semibold text-yellow-700 mb-2">Results:</h4>
          <pre className="bg-gray-800 text-green-400 p-4 rounded text-sm overflow-auto max-h-96">
            {JSON.stringify(debugInfo, null, 2)}
          </pre>
        </div>
      )}

      <div className="mt-4 text-sm text-yellow-700">
        <p>
          <strong>Current Issue:</strong> Backend is rejecting field names
        </p>
        <p>
          <strong>Solution:</strong> We need to match the backend's expected
          field names
        </p>
      </div>
    </div>
  );
}
