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
      <nav
        className="text-black fixed top-0 w-full z-50 shadow-md"
        style={{ background: "#fff0f3" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link
              href="/"
              className="text-2xl font-extrabold tracking-tight hover:opacity-80 transition"
            >
              🚍 BusBooking
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex space-x-6 items-center font-medium">
              <Link href="/" className="hover:opacity-70 transition text-sm">
                Home
              </Link>

              {isPassenger && (
                <Link
                  href="/bookings"
                  className="hover:opacity-70 text-sm transition"
                >
                  My Bookings
                </Link>
              )}

              {(isPassenger || isAdmin) && (
                <Link
                  href="/trips"
                  className="hover:opacity-70 text-sm transition"
                >
                  Browse Trips
                </Link>
              )}
              {isPassenger && (
                <Link
                  href="/contacts"
                  className="hover:opacity-70 text-sm transition"
                >
                  Contact
                </Link>
              )}

              {isOperator && (
                <>
                  <Link
                    href="/operator/dashboard"
                    className="hover:opacity-70 text-sm transition"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/operator/trips"
                    className="hover:opacity-70 text-sm transition"
                  >
                    Manage Trips
                  </Link>
                </>
              )}

              {isAdmin && (
                <>
                  <Link
                    href="/admin/dashboard"
                    className="hover:opacity-70 text-sm transition"
                  >
                    Admin Panel
                  </Link>
                  <Link
                    href="/bookings"
                    className="hover:opacity-70 text-sm transition"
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
                    className="flex items-center space-x-2 bg-white text-black rounded-full px-3 py-1 shadow hover:opacity-90 transition"
                  >
                    <div className="w-8 h-8 bg-[#ff8fa3] text-white rounded-full flex items-center justify-center font-semibold">
                      {(
                        user.firstName?.charAt(0) || user.email.charAt(0)
                      ).toUpperCase()}
                    </div>

                    <div className="hidden sm:block text-left">
                      <p className="text-sm font-semibold leading-none">
                        {user.firstName || user.email.split("@")[0]}
                      </p>
                      <p className="text-xs opacity-70 capitalize">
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

                  {/* Dropdown */}
                  <div
                    className={`absolute right-0 mt-3 w-48 bg-white text-black rounded-md shadow-lg border border-gray-200 transform origin-top-right transition-all duration-200 ease-out ${
                      dropdownOpen
                        ? "opacity-100 scale-100"
                        : "opacity-0 scale-95 pointer-events-none"
                    }`}
                  >
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-semibold">
                        {user.firstName || user.email.split("@")[0]}
                      </p>
                      <span className="text-xs opacity-70 capitalize">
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
                    className="text-sm hover:opacity-70 transition"
                  >
                    Login
                  </Link>

                  <Link
                    href="/auth/signup"
                    className="bg-white text-black px-4 py-2 rounded-md font-semibold text-sm shadow hover:opacity-90 transition"
                  >
                    Sign Up
                  </Link>
                </>
              )}

              {/* Mobile Menu Button */}
              <button
                className="md:hidden text-black text-2xl focus:outline-none"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                ☰
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div
            className="md:hidden px-4 pb-4 space-y-2 border-t border-gray-300"
            style={{ background: "#fff0f3" }}
          >
            <Link
              href="/"
              className="block text-black hover:opacity-70"
              onClick={() => setMenuOpen(false)}
            >
              Home
            </Link>

            {isPassenger && (
              <Link
                href="/bookings"
                className="block hover:opacity-70"
                onClick={() => setMenuOpen(false)}
              >
                My Bookings
              </Link>
            )}

            {isOperator && (
              <>
                <Link
                  href="/operator/dashboard"
                  className="block hover:opacity-70"
                  onClick={() => setMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  href="/operator/trips"
                  className="block hover:opacity-70"
                  onClick={() => setMenuOpen(false)}
                >
                  Manage Trips
                </Link>
              </>
            )}

            {isAdmin && (
              <Link
                href="/admin/dashboard"
                className="block hover:opacity-70"
                onClick={() => setMenuOpen(false)}
              >
                Admin Panel
              </Link>
            )}

            {user ? (
              <>
                <Link
                  href="/profile"
                  className="block hover:opacity-70"
                  onClick={() => setMenuOpen(false)}
                >
                  Profile
                </Link>

                <button
                  onClick={() => {
                    handleLogout();
                    setMenuOpen(false);
                  }}
                  className="w-full text-left hover:opacity-70"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/signin"
                  className="block hover:opacity-70"
                  onClick={() => setMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  href="/auth/signup"
                  className="block hover:opacity-70"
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
