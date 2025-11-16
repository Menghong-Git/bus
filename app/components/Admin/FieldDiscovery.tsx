"use client";

import { useState } from "react";
import { useAuth } from "@/app/contexts/AuthContext";
import api from "@/app/lib/api";

export default function FieldDiscovery() {
  const { isOperator, isAdmin } = useAuth();
  const [discoveryResult, setDiscoveryResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const discoverFields = async () => {
    try {
      setLoading(true);

      // Test different field name combinations
      const testCases = [
        {
          name: "Snake Case",
          data: {
            bus_name: "Discovery Bus",
            license_plate: "DISCOV1",
            bus_capacity: 40,
            bus_type: "STANDARD",
            bus_amenities: ["WiFi"],
          },
        },
        {
          name: "Minimal Fields",
          data: {
            busName: "Discovery Bus",
            license: "DISCOV2",
            seats: 40,
            category: "STANDARD",
          },
        },
        {
          name: "Simple Fields",
          data: {
            model: "Discovery Bus",
            plate: "DISCOV3",
            totalSeats: 40,
            class: "STANDARD",
          },
        },
        {
          name: "Empty Object",
          data: {},
        },
      ];

      const results: any = {};

      for (const testCase of testCases) {
        try {
          console.log(`Testing ${testCase.name}:`, testCase.data);
          const response = await api.client.post("/buses", testCase.data);
          results[testCase.name] = {
            status: "success",
            data: response.data,
            message: "This structure worked!",
          };
          break; // Stop if one works
        } catch (error: any) {
          results[testCase.name] = {
            status: "error",
            error: error.response?.data || error.message,
            attemptedData: testCase.data,
          };
        }
      }

      setDiscoveryResult(results);
    } catch (error) {
      console.error("Discovery failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const testGET = async () => {
    try {
      setLoading(true);
      const response = await api.client.get("/buses");
      setDiscoveryResult({
        getRequest: {
          status: "success",
          data: response.data,
        },
      });
    } catch (error: any) {
      setDiscoveryResult({
        getRequest: {
          status: "error",
          error: error.response?.data || error.message,
        },
      });
    } finally {
      setLoading(false);
    }
  };

  if (!isOperator && !isAdmin) {
    return null;
  }

  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
      <h3 className="text-lg font-semibold text-red-800 mb-4">
        🔍 Field Name Discovery
      </h3>
      <p className="text-red-700 text-sm mb-4">
        The backend doesn't recognize any of our field names. Let's discover
        what it expects.
      </p>

      <div className="flex space-x-4">
        <button
          onClick={discoverFields}
          disabled={loading}
          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:opacity-50"
        >
          {loading ? "Testing..." : "Discover Fields"}
        </button>

        <button
          onClick={testGET}
          disabled={loading}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
        >
          Test GET /buses
        </button>
      </div>

      {discoveryResult && (
        <div className="mt-4">
          <h4 className="font-semibold text-red-700 mb-2">
            Discovery Results:
          </h4>
          <pre className="bg-gray-800 text-green-400 p-4 rounded text-sm overflow-auto max-h-96">
            {JSON.stringify(discoveryResult, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
