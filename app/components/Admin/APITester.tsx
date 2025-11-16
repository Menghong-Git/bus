"use client";

import { useState } from "react";
import { useAuth } from "@/app/contexts/AuthContext";
import api from "@/app/lib/api";

export default function APITester() {
  const { isOperator, isAdmin } = useAuth();
  const [testData, setTestData] = useState({
    endpoint: "/buses",
    method: "POST",
    data: JSON.stringify(
      {
        name: "Test Bus",
        licensePlate: "TEST123",
        capacity: 40,
        type: "STANDARD",
        amenities: ["WiFi", "Air Conditioning"],
      },
      null,
      2
    ),
  });
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testAPI = async () => {
    try {
      setLoading(true);
      setResult(null);

      let response;
      const data = JSON.parse(testData.data);

      // Use the testEndpoint utility method
      response = await api.testEndpoint(
        testData.endpoint,
        testData.method,
        data
      );

      setResult({
        status: "success",
        data: response,
      });
    } catch (error: any) {
      setResult({
        status: "error",
        error: error.response?.data || error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  if (!isOperator && !isAdmin) {
    return null;
  }

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
      <h3 className="text-lg font-semibold text-blue-800 mb-4">
        API Endpoint Tester
      </h3>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-blue-700 mb-1">
            Endpoint
          </label>
          <input
            type="text"
            value={testData.endpoint}
            onChange={(e) =>
              setTestData((prev) => ({ ...prev, endpoint: e.target.value }))
            }
            className="w-full p-2 border border-blue-300 rounded"
            placeholder="/buses"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-blue-700 mb-1">
            Method
          </label>
          <select
            value={testData.method}
            onChange={(e) =>
              setTestData((prev) => ({ ...prev, method: e.target.value }))
            }
            className="w-full p-2 border border-blue-300 rounded"
          >
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-blue-700 mb-1">
            Request Data (JSON)
          </label>
          <textarea
            value={testData.data}
            onChange={(e) =>
              setTestData((prev) => ({ ...prev, data: e.target.value }))
            }
            className="w-full h-32 p-2 border border-blue-300 rounded font-mono text-sm"
            placeholder='{"name": "Test Bus", "licensePlate": "TEST123", ...}'
          />
        </div>

        <button
          onClick={testAPI}
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Testing..." : "Test API Endpoint"}
        </button>
      </div>

      {result && (
        <div className="mt-4">
          <h4 className="font-semibold text-blue-700 mb-2">Result:</h4>
          <pre className="bg-gray-800 text-green-400 p-4 rounded text-sm overflow-auto max-h-96">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
