"use client";

import { useAuth } from "@/app/contexts/AuthContext";
import TripManagement from "@/app/components/Admin/TripManagement";
import BusManagement from "@/app/components/Admin/BusManagement";
import RouteManagement from "@/app/components/Admin/RouteManagement";
import StationsManagement from "@/app/components/Admin/StationsManagement";
import DebugBackend from "@/app/components/Admin/DebugBackend";
import APITester from "@/app/components/Admin/APITester";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import EndpointDiscovery from "@/app/components/Admin/EndpointDiscovery";
import FieldDiscovery from "@/app/components/Admin/FieldDiscovery";
import QuickActions from "@/app/components/Admin/QuickActions";
import DashboardStats from "@/app/components/Admin/DashboardStats";

type ActiveTab =
  | "overview"
  | "stations"
  | "buses"
  | "routes"
  | "trips"
  | "analytics"
  | "debug";

export default function AdminDashboard() {
  const { user, isOperator, isAdmin, loading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !isOperator && !isAdmin) {
      router.push("/");
    }
  }, [loading, isOperator, isAdmin, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isOperator && !isAdmin) {
    return null;
  }

  const userRole = isAdmin ? "Administrator" : "Operator";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-16">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <svg
                  className="w-6 h-6 text-slate-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  Fleet Management
                </h1>
                <p className="text-sm text-slate-600">
                  Complete bus operations control panel
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="hidden sm:flex items-center space-x-3 bg-slate-50 rounded-lg px-4 py-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-slate-700">
                  System Online
                </span>
              </div>

              <div className="flex items-center space-x-3">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium text-slate-900">
                    {user?.firstName || user?.email}
                  </p>
                  <p className="text-xs text-slate-500 capitalize">
                    {userRole}
                  </p>
                </div>
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                  {user?.firstName?.[0] || user?.email?.[0] || "U"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Navigation */}
          <aside
            className={`
            fixed lg:static inset-y-0 left-0 z-50 w-80 bg-white shadow-xl lg:shadow-none border-r border-slate-200 transform transition-transform lg:transform-none
            ${
              sidebarOpen
                ? "translate-x-0"
                : "-translate-x-full lg:translate-x-0"
            }
          `}
          >
            <div className="h-full flex flex-col ">
              {/* Sidebar Header */}
              <div className="p-6 border-b border-slate-200">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                      Operations
                    </h2>
                    <p className="text-sm text-slate-500">Management Portal</p>
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <nav className="flex-1 p-6 space-y-2">
                {[
                  {
                    key: "overview" as ActiveTab,
                    label: "Dashboard Overview",
                    icon: "📊",
                    description: "System summary and analytics",
                  },
                  {
                    key: "stations" as ActiveTab,
                    label: "Stations",
                    icon: "🚉",
                    description: "Manage bus stations",
                  },
                  {
                    key: "buses" as ActiveTab,
                    label: "Bus Fleet",
                    icon: "🚌",
                    description: "Vehicle management",
                  },
                  {
                    key: "routes" as ActiveTab,
                    label: "Routes",
                    icon: "🛣️",
                    description: "Route planning",
                  },
                  {
                    key: "trips" as ActiveTab,
                    label: "Trip Schedule",
                    icon: "🚍",
                    description: "Trip management",
                  },
                  {
                    key: "analytics" as ActiveTab,
                    label: "Analytics",
                    icon: "📈",
                    description: "Performance insights",
                  },
                  ...(process.env.NODE_ENV === "development"
                    ? [
                        {
                          key: "debug" as ActiveTab,
                          label: "Developer Tools",
                          icon: "🔧",
                          description: "System debugging",
                        },
                      ]
                    : []),
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => {
                      setActiveTab(tab.key);
                      setSidebarOpen(false);
                    }}
                    className={`w-full text-left p-4 rounded-xl transition-all duration-200 group ${
                      activeTab === tab.key
                        ? "bg-blue-50 border-2 border-blue-200 shadow-sm"
                        : "hover:bg-slate-50 border-2 border-transparent"
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                      <span className="text-2xl">{tab.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p
                          className={`font-semibold text-sm ${
                            activeTab === tab.key
                              ? "text-blue-700"
                              : "text-slate-700"
                          }`}
                        >
                          {tab.label}
                        </p>
                        <p
                          className={`text-xs ${
                            activeTab === tab.key
                              ? "text-blue-600"
                              : "text-slate-500"
                          }`}
                        >
                          {tab.description}
                        </p>
                      </div>
                      {activeTab === tab.key && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      )}
                    </div>
                  </button>
                ))}
              </nav>

              {/* Sidebar Footer */}
              <div className="p-6 border-t border-slate-200">
                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-xs text-slate-600 text-center">
                    Fleet Management System v2.0
                  </p>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {/* Dashboard Overview */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Welcome Card */}
                <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-8 text-white shadow-lg">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div>
                      <h2 className="text-2xl font-bold mb-2">
                        Welcome back, {user?.firstName || "Operator"}!
                      </h2>
                      <p className="text-blue-100 opacity-90">
                        You're managing the complete bus operations system.
                        Everything is running smoothly.
                      </p>
                    </div>
                    <div className="mt-4 md:mt-0">
                      <div className="inline-flex items-center space-x-2 bg-blue-500 bg-opacity-50 rounded-full px-4 py-2">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-sm font-medium">
                          System Operational
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Stats */}
                <DashboardStats />

                {/* Quick Actions */}
                <QuickActions onActionClick={(tab) => setActiveTab(tab as ActiveTab)} />

                {/* Recent Activity */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-slate-900">
                      Recent Activity
                    </h3>
                    <button className="text-sm text-blue-600 font-medium hover:text-blue-700">
                      View All
                    </button>
                  </div>
                  <div className="space-y-4">
                    {[
                      {
                        action: "New booking received",
                        time: "2 min ago",
                        type: "booking",
                      },
                      {
                        action: "Route updated",
                        time: "1 hour ago",
                        type: "route",
                      },
                      {
                        action: "Bus maintenance scheduled",
                        time: "3 hours ago",
                        type: "maintenance",
                      },
                      {
                        action: "New station added",
                        time: "5 hours ago",
                        type: "station",
                      },
                    ].map((activity, index) => (
                      <div
                        key={index}
                        className="flex items-center space-x-4 p-3 rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        <div
                          className={`w-3 h-3 rounded-full ${
                            activity.type === "booking"
                              ? "bg-green-500"
                              : activity.type === "route"
                              ? "bg-blue-500"
                              : activity.type === "maintenance"
                              ? "bg-orange-500"
                              : "bg-purple-500"
                          }`}
                        ></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-slate-900">
                            {activity.action}
                          </p>
                          <p className="text-xs text-slate-500">
                            {activity.time}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Management Sections */}
            {activeTab === "stations" && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                  <StationsManagement />
                </div>
              </div>
            )}

            {activeTab === "buses" && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                  <BusManagement />
                </div>
              </div>
            )}

            {activeTab === "routes" && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                  <RouteManagement />
                </div>
              </div>
            )}

            {activeTab === "trips" && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                  <TripManagement />
                </div>
              </div>
            )}

            {activeTab === "analytics" && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                  <div className="text-center py-12">
                    <div className="w-24 h-24 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-3xl">📈</span>
                    </div>
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">
                      Analytics Dashboard
                    </h3>
                    <p className="text-slate-600 mb-6">
                      Advanced analytics and reporting features coming soon.
                    </p>
                    <div className="inline-flex items-center space-x-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-medium">
                      <span>Under Development</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Debug Tools */}
            {activeTab === "debug" &&
              process.env.NODE_ENV === "development" && (
                <div className="space-y-6">
                  <DebugBackend />
                  <APITester />
                  <EndpointDiscovery />
                  <FieldDiscovery />
                </div>
              )}
          </main>
        </div>
      </div>
    </div>
  );
}
