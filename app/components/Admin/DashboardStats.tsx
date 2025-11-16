"use client";

import { useState, useEffect } from "react";

interface StatsData {
  totalStations: number;
  activeBuses: number;
  totalRoutes: number;
  scheduledTrips: number;
  todayBookings: number;
  revenue: number;
}

export default function DashboardStats() {
  const [stats, setStats] = useState<StatsData>({
    totalStations: 0,
    activeBuses: 0,
    totalRoutes: 0,
    scheduledTrips: 0,
    todayBookings: 0,
    revenue: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setStats({
        totalStations: 12,
        activeBuses: 8,
        totalRoutes: 15,
        scheduledTrips: 24,
        todayBookings: 47,
        revenue: 2840,
      });
      setLoading(false);
    }, 1000);
  }, []);

  const statCards = [
    {
      title: "Stations",
      value: stats.totalStations,
      icon: "🚉",
      color: "blue",
      description: "Active stations",
    },
    {
      title: "Active Buses",
      value: stats.activeBuses,
      icon: "🚌",
      color: "green",
      description: "In service",
    },
    {
      title: "Routes",
      value: stats.totalRoutes,
      icon: "🛣️",
      color: "purple",
      description: "Active routes",
    },
    {
      title: "Today's Trips",
      value: stats.scheduledTrips,
      icon: "🚍",
      color: "orange",
      description: "Scheduled today",
    },
    {
      title: "Bookings",
      value: stats.todayBookings,
      icon: "🎫",
      color: "indigo",
      description: "Today's bookings",
    },
    {
      title: "Revenue",
      value: `$${stats.revenue.toLocaleString()}`,
      icon: "💰",
      color: "emerald",
      description: "Today's revenue",
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 animate-pulse"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-slate-200 rounded-xl"></div>
              <div className="space-y-2 flex-1">
                <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                <div className="h-6 bg-slate-200 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {statCards.map((stat, index) => (
        <div
          key={index}
          className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center space-x-4">
            <div
              className={`w-12 h-12 bg-${stat.color}-100 rounded-xl flex items-center justify-center`}
            >
              <span className="text-2xl">{stat.icon}</span>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-600">{stat.title}</p>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              <p className="text-xs text-slate-500">{stat.description}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
