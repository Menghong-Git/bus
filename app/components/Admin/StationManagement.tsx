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

export default function StationManagement() {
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
      setStations(stationsData || []);
    } catch (err: any) {
      console.error("Failed to load stations:", err);
      setError("Failed to load stations data.");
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

  // Add this component to your AdminDashboard tabs if needed

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Similar structure to BusManagement and RouteManagement */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Station Management</h2>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Add New Station
        </button>
      </div>
      {/* ... rest of the component similar to others */}
    </div>
  );
}
