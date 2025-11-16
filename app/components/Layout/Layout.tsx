"use client";

import { ReactNode, useState } from "react";
import Link from "next/link";
import { useAuth } from "../../contexts/AuthContext";
import { useRouter } from "next/navigation";

interface LayoutProps {
  children: ReactNode;
}

export default function NavbarLayout({ children }: LayoutProps) {
  const router = useRouter();
  const { user, logout, isPassenger, isOperator, isAdmin, loading } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = async () => {
    logout();
    setDropdownOpen(false);
    router.push("/");
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* 🌟 Navbar */}
      <nav className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md fixed top-0 w-full z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link
              href="/"
              className="text-2xl font-extrabold tracking-tight hover:opacity-90 transition"
            >
              🚍 BusBooking
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex space-x-6 items-center">
              <Link
                href="/"
                className="hover:text-yellow-300 transition text-sm font-medium"
              >
                Home
              </Link>
              {isPassenger && (
                <Link
                  href="/bookings"
                  className="hover:text-yellow-300 transition text-sm font-medium"
                >
                  My Bookings
                </Link>
              )}

              {(isPassenger || isAdmin) && (
                <Link
                  href="/trips"
                  className="block text-white hover:text-yellow-300 text-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  Browse Trips
                </Link>
              )}
              {isOperator && (
                <>
                  <Link
                    href="/operator/dashboard"
                    className="hover:text-yellow-300 transition text-sm font-medium"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/operator/trips"
                    className="hover:text-yellow-300 transition text-sm font-medium"
                  >
                    Manage Trips
                  </Link>
                </>
              )}
              {isAdmin && (
                <>
                  <Link
                    href="/admin/dashboard"
                    className="hover:text-yellow-300 transition text-sm font-medium"
                  >
                    Admin Panel
                  </Link>
                  <Link
                    href="/bookings"
                    className="hover:text-yellow-300 transition text-sm font-medium"
                  >
                    My Bookings
                  </Link>
                </>
              )}
            </div>

            {/* Right Side */}
            <div className="flex items-center space-x-4">
              {loading ? (
                <span className="text-sm opacity-70">Checking login...</span>
              ) : user ? (
                <div className="relative">
                  {/* Avatar Button */}
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center space-x-2 bg-white text-blue-700 rounded-full px-3 py-1 shadow-md hover:shadow-lg transition"
                  >
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center font-semibold">
                      {(
                        user.firstName?.charAt(0) || user.email.charAt(0)
                      ).toUpperCase()}
                    </div>
                    <div className="hidden sm:block text-left">
                      <p className="text-sm font-semibold leading-none">
                        {user.firstName || user.email.split("@")[0]}
                      </p>
                      <p className="text-xs text-gray-500 capitalize">
                        {user.role}
                      </p>
                    </div>
                    <svg
                      className={`w-4 h-4 transform transition ${
                        dropdownOpen ? "rotate-180" : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>

                  {/* Animated Dropdown */}
                  <div
                    className={`absolute right-0 mt-3 w-48 bg-white text-gray-800 rounded-md shadow-lg transform origin-top-right transition-all duration-200 ease-out ${
                      dropdownOpen
                        ? "opacity-100 scale-100"
                        : "opacity-0 scale-95 pointer-events-none"
                    }`}
                  >
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-semibold">
                        {user.firstName || user.email.split("@")[0]}
                      </p>
                      <span className="text-xs text-gray-500 capitalize">
                        {user.role}
                      </span>
                    </div>
                    <Link
                      href="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2 hover:bg-gray-100 text-sm transition"
                    >
                      Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm transition"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <Link
                    href="/auth/signin"
                    className="text-sm font-medium hover:text-yellow-300 transition"
                  >
                    Login
                  </Link>
                  <Link
                    href="/auth/signup"
                    className="bg-white text-blue-700 px-4 py-2 rounded-md font-semibold text-sm shadow hover:bg-gray-100 transition"
                  >
                    Sign Up
                  </Link>
                </>
              )}

              {/* Mobile Menu Button */}
              <button
                className="md:hidden text-white text-xl focus:outline-none"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                ☰
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden bg-blue-700 border-t border-blue-500 px-4 pb-4 space-y-2 animate-slide-down">
            <Link
              href="/"
              className="block text-white hover:text-yellow-300 text-sm"
              onClick={() => setMenuOpen(false)}
            >
              Home
            </Link>

            {isPassenger && (
              <Link
                href="/bookings"
                className="block text-white hover:text-yellow-300 text-sm"
                onClick={() => setMenuOpen(false)}
              >
                My Bookings
              </Link>
            )}

            {isOperator && (
              <>
                <Link
                  href="/operator/dashboard"
                  className="block text-white hover:text-yellow-300 text-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  href="/operator/trips"
                  className="block text-white hover:text-yellow-300 text-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  Manage Trips
                </Link>
              </>
            )}

            {isAdmin && (
              <Link
                href="/admin/dashboard"
                className="block text-white hover:text-yellow-300 text-sm"
                onClick={() => setMenuOpen(false)}
              >
                Admin Panel
              </Link>
            )}

            {user ? (
              <>
                <Link
                  href="/profile"
                  className="block text-white hover:text-yellow-300 text-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  Profile
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setMenuOpen(false);
                  }}
                  className="w-full text-left text-white hover:text-yellow-300 text-sm"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/signin"
                  className="block text-white hover:text-yellow-300 text-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  href="/auth/signup"
                  className="block text-white hover:text-yellow-300 text-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-1">{children}</main>
    </div>
  );
}
