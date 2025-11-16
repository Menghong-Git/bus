"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../contexts/AuthContext";

interface SearchParams {
  origin: string;
  destination: string;
  date: string;
}

export default function HomeContent() {
  const router = useRouter();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useState<SearchParams>({
    origin: "",
    destination: "",
    date: "",
  });

  const handleSearch = (e: FormEvent): void => {
    e.preventDefault();
    if (searchParams.origin && searchParams.destination && searchParams.date) {
      const params: Record<string, string> = {
        origin: searchParams.origin,
        destination: searchParams.destination,
        date: searchParams.date,
      };
      const queryParams = new URLSearchParams(params);
      router.push(`/trips?${queryParams.toString()}`);
    }
  };

  return (
    <>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Travel Smarter, Arrive Happier
            </h1>
            <p className="text-xl md:text-2xl mb-8 opacity-90">
              Book bus tickets across the country with ease and comfort
            </p>

            {/* Search Form */}
            <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
              <form
                onSubmit={handleSearch}
                className="grid grid-cols-1 md:grid-cols-4 gap-4"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    From
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Departure city"
                    value={searchParams.origin}
                    onChange={(e) =>
                      setSearchParams((prev) => ({
                        ...prev,
                        origin: e.target.value,
                      }))
                    }
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    To
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Destination city"
                    value={searchParams.destination}
                    onChange={(e) =>
                      setSearchParams((prev) => ({
                        ...prev,
                        destination: e.target.value,
                      }))
                    }
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split("T")[0]}
                    value={searchParams.date}
                    onChange={(e) =>
                      setSearchParams((prev) => ({
                        ...prev,
                        date: e.target.value,
                      }))
                    }
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                  />
                </div>

                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    Search Buses
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose Our Bus Service?
            </h2>
            <p className="text-lg text-gray-600">
              Experience the best in comfort, safety, and reliability
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🚌</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Modern Fleet</h3>
              <p className="text-gray-600">
                Travel in comfort with our modern, well-maintained buses
              </p>
            </div>

            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">💰</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Best Prices</h3>
              <p className="text-gray-600">
                Competitive pricing with no hidden charges
              </p>
            </div>

            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🛡️</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Safe Travel</h3>
              <p className="text-gray-600">
                Your safety is our top priority with trained drivers
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              {
                step: "1",
                title: "Search",
                desc: "Enter your route and travel date",
              },
              {
                step: "2",
                title: "Select",
                desc: "Choose from available buses and seats",
              },
              {
                step: "3",
                title: "Book",
                desc: "Enter passenger details and pay securely",
              },
              {
                step: "4",
                title: "Travel",
                desc: "Get e-ticket and enjoy your journey",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="bg-blue-600 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-gray-600 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Routes Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Popular Routes
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { from: "New York", to: "Boston", price: "$25" },
              { from: "Los Angeles", to: "San Francisco", price: "$35" },
              { from: "Chicago", to: "Detroit", price: "$20" },
              { from: "Miami", to: "Orlando", price: "$15" },
            ].map((route, index) => (
              <div
                key={index}
                className="bg-white rounded-lg shadow-md p-6 text-center hover:shadow-lg transition-shadow"
              >
                <h3 className="text-lg font-semibold mb-2">
                  {route.from} → {route.to}
                </h3>
                <p className="text-blue-600 font-bold">{route.price}</p>
                <button
                  onClick={() => {
                    setSearchParams({
                      origin: route.from,
                      destination: route.to,
                      date: new Date().toISOString().split("T")[0],
                    });
                  }}
                  className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm"
                >
                  Book Now
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              What Our Customers Say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Sarah M.",
                comment:
                  "Comfortable seats and punctual service. Highly recommended!",
              },
              {
                name: "John D.",
                comment: "Easy booking process and great customer support.",
              },
              {
                name: "Maria L.",
                comment: "Affordable prices without compromising on quality.",
              },
            ].map((testimonial, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md p-6">
                <div className="text-yellow-400 mb-4">★★★★★</div>
                <p className="text-gray-600 mb-4">"{testimonial.comment}"</p>
                <p className="font-semibold">{testimonial.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Start Your Journey?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of satisfied travelers today
          </p>
          {!user ? (
            <div className="space-x-4">
              <Link
                href="/auth/signup"
                className="bg-white text-blue-600 px-8 py-3 rounded-md font-semibold hover:bg-gray-100"
              >
                Sign Up Now
              </Link>
              <Link
                href="/auth/signin"
                className="border-2 border-white text-white px-8 py-3 rounded-md font-semibold hover:bg-white hover:text-blue-600"
              >
                Sign In
              </Link>
            </div>
          ) : (
            <Link
              href="/trips"
              className="bg-white text-blue-600 px-8 py-3 rounded-md font-semibold hover:bg-gray-100"
            >
              Book Your Trip
            </Link>
          )}
        </div>
      </section>
      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 text-center py-20">
        <p>© {new Date().getFullYear()} BusBooking. All rights reserved. 🚌</p>
      </footer>
    </>
  );
}
