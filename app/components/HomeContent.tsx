"use client";

import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../contexts/AuthContext";
import api from "../lib/api";
import { Route } from "../types";
import { Bus, Facebook, InstagramIcon, TwitterIcon } from "lucide-react";

interface SearchParams {
  origin: string;
  destination: string;
  date: string;
}

interface PopularRoute {
  id: string;
  origin: string;
  destination: string;
  price: number;
  distance: number;
  estimatedDuration: number;
}

export default function HomeContent() {
  const router = useRouter();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useState<SearchParams>({
    origin: "",
    destination: "",
    date: "",
  });
  const [popularRoutes, setPopularRoutes] = useState<PopularRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadPopularRoutes();
  }, []);

  const loadPopularRoutes = async () => {
    try {
      setLoading(true);
      const routes: Route[] = await api.getRoutes();

      const transformedRoutes: PopularRoute[] = routes.map((route) => {
        const origin =
          typeof route.origin === "object" ? route.origin : { city: "Unknown" };
        const destination =
          typeof route.destination === "object"
            ? route.destination
            : { city: "Unknown" };

        const distance =
          typeof route.distance === "number"
            ? route.distance
            : typeof route.distance === "string"
            ? parseFloat(route.distance)
            : 100;

        const basePrice = Math.max(10, Math.round(distance * 0.15));

        return {
          id: route.id,
          origin: origin.city,
          destination: destination.city,
          price: basePrice,
          distance: distance,
          estimatedDuration:
            typeof route.estimatedDuration === "number"
              ? route.estimatedDuration
              : typeof route.estimatedDuration === "string"
              ? parseInt(route.estimatedDuration)
              : 120,
        };
      });

      const sortedRoutes = transformedRoutes
        .sort((a, b) => b.distance - a.distance)
        .slice(0, 4);

      setPopularRoutes(sortedRoutes);
    } catch (err: any) {
      setError("Failed to load popular routes");
      setPopularRoutes([]);
    } finally {
      setLoading(false);
    }
  };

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

  const handlePopularRouteClick = (route: PopularRoute) => {
    const today = new Date().toISOString().split("T")[0];

    setSearchParams({
      origin: route.origin,
      destination: route.destination,
      date: today,
    });

    const params = new URLSearchParams({
      origin: route.origin,
      destination: route.destination,
      date: today,
    });

    router.push(`/trips?${params.toString()}`);
  };

  const formatDuration = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <>
      {/* --------------------------------------------- */}
      {/* HERO SECTION */}
      {/* --------------------------------------------- */}
      <section
        className="text-white py-24"
        style={{ background: "linear-gradient(90deg, #ff4d6d, #ff8fa3)" }}
      >
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
            Travel Smarter, Arrive Happier
          </h1>
          <p className="text-xl md:text-2xl opacity-90 mb-10 max-w-2xl mx-auto">
            Book bus tickets across the country with ease and comfort
          </p>

          {/* SEARCH CARD */}
          <div className="bg-white rounded-xl shadow-xl p-8 max-w-4xl mx-auto">
            <form
              onSubmit={handleSearch}
              className="grid grid-cols-1 md:grid-cols-4 gap-5"
            >
              {/* FROM */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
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
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900"
                />
              </div>

              {/* TO */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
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
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900"
                />
              </div>

              {/* DATE */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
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
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900"
                />
              </div>

              {/* BUTTON */}
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full bg-black text-white py-2 rounded-md font-semibold"
                >
                  Search Buses
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* --------------------------------------------- */}
      {/* POPULAR ROUTES */}
      {/* --------------------------------------------- */}
      <section className="py-20 bg-[#fff5f7]">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-extrabold text-[#ff4d6d] mb-4">
            Popular Routes
          </h2>
          <p className="text-gray-600 mb-12">
            Discover our most traveled routes
          </p>

          {loading ? (
            <div className="flex justify-center py-10">
              <div className="animate-spin w-12 h-12 border-b-2 border-[#ff4d6d] rounded-full"></div>
            </div>
          ) : error ? (
            <p className="text-red-600">{error}</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {popularRoutes.map((route) => (
                <div
                  key={route.id}
                  onClick={() => handlePopularRouteClick(route)}
                  className="bg-white border border-[#ff8fa3] rounded-xl p-6 shadow-md hover:shadow-xl transition cursor-pointer"
                >
                  <div className="bg-[#ff8fa3] text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                    🚌
                  </div>

                  <h3 className="text-lg font-semibold text-[#ff4d6d] mb-1">
                    {route.origin} → {route.destination}
                  </h3>

                  <p className="text-xl font-bold text-[#ff4d6d]">
                    ${route.price}
                  </p>

                  <p className="text-gray-600 text-sm mb-4">
                    {route.distance} km •{" "}
                    {formatDuration(route.estimatedDuration)}
                  </p>

                  <button className="w-full bg-black text-white py-2 rounded-md font-semibold">
                    Book This Route
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* --------------------------------------------- */}
      {/* FEATURES */}
      {/* --------------------------------------------- */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-[#ff4d6d] mb-4">
            Why Choose Our Bus Service?
          </h2>

          <p className="text-gray-600 mb-12">
            Experience the best in comfort, safety, and reliability
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {/* Feature 1 */}
            <div className="text-center">
              <div className="bg-[#ff8fa3] w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-4">
                <span className="text-2xl text-white">🚌</span>
              </div>
              <h3 className="text-xl font-semibold text-[#ff4d6d] mb-2">
                Modern Fleet
              </h3>
              <p className="text-gray-600">
                Travel in comfort with our modern, well-maintained buses
              </p>
            </div>

            {/* Feature 2 */}
            <div className="text-center">
              <div className="bg-[#ff8fa3] w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-4">
                <span className="text-2xl text-white">💰</span>
              </div>
              <h3 className="text-xl font-semibold text-[#ff4d6d] mb-2">
                Best Prices
              </h3>
              <p className="text-gray-600">
                Competitive pricing with no hidden charges
              </p>
            </div>

            {/* Feature 3 */}
            <div className="text-center">
              <div className="bg-[#ff8fa3] w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-4">
                <span className="text-2xl text-white">🛡️</span>
              </div>
              <h3 className="text-xl font-semibold text-[#ff4d6d] mb-2">
                Safe Travel
              </h3>
              <p className="text-gray-600">
                Your safety is our top priority with trained drivers
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------------------------- */}
      {/* HOW IT WORKS */}
      {/* --------------------------------------------- */}
      <section className="py-20 bg-[#fff5f7]">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-[#ff4d6d] mb-12">
            How It Works
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            {[
              { step: "1", title: "Search", desc: "Enter route & travel date" },
              { step: "2", title: "Select", desc: "Choose buses & seats" },
              {
                step: "3",
                title: "Book",
                desc: "Enter details & pay securely",
              },
              { step: "4", title: "Travel", desc: "Receive e-ticket & enjoy" },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="bg-[#ff4d6d] text-white w-14 h-14 rounded-full mx-auto flex items-center justify-center mb-4 shadow-md">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold text-[#ff4d6d]">
                  {item.title}
                </h3>
                <p className="text-gray-600 mt-2">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------------------------- */}
      {/* TESTIMONIALS */}
      {/* --------------------------------------------- */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-[#ff4d6d] mb-12">
            What Our Customers Say
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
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
            ].map((t, i) => (
              <div
                key={i}
                className="bg-[#fff5f7] p-8 rounded-xl shadow-lg border border-[#ff8fa3]"
              >
                <div className="text-[#ff8fa3] text-xl mb-4">★★★★★</div>
                <p className="text-gray-700 italic mb-6">"{t.comment}"</p>
                <p className="font-semibold text-[#ff4d6d]">{t.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------------------------- */}
      {/* CTA */}
      {/* --------------------------------------------- */}
      <section
        className="py-20 text-white text-center"
        style={{ background: "#ff4d6d" }}
      >
        <h2 className="text-3xl font-bold mb-4">
          Ready to Start Your Journey?
        </h2>
        <p className="text-xl opacity-90 mb-8">
          Join thousands of travelers today
        </p>

        {!user ? (
          <div className="space-x-4">
            <Link
              href="/auth/signup"
              className="bg-white text-black px-8 py-3 rounded-md font-semibold"
            >
              Sign Up Now
            </Link>
            <Link
              href="/auth/signin"
              className="bg-black text-white px-8 py-3 rounded-md font-semibold"
            >
              Sign In
            </Link>
          </div>
        ) : (
          <Link
            href="/trips"
            className="bg-white text-black px-8 py-3 rounded-md font-semibold"
          >
            Book Your Trip
          </Link>
        )}
      </section>

      {/* --------------------------------------------- */}
      {/* FOOTER */}
      {/* --------------------------------------------- */}
      <footer className="bg-[#fff5f7] text-white py-16">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* LOGO + BRANDING */}
          <div>
            <h2 className="text-2xl font-extrabold tracking-wide text-pink-950">
              🚍 BusBooking
            </h2>
            <p className="text-pink-950 mt-3 leading-relaxed">
              Your trusted partner for safe, affordable, and comfortable travel
              across the country.
            </p>
          </div>

          {/* QUICK LINKS */}
          <div>
            <h3 className="text-lg font-semibold text-[#ff8fa3] mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2 text-pink-950">
              <li>
                <Link href="/" className="hover:text-[#ff4d6d] transition">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/trips" className="hover:text-[#ff4d6d] transition">
                  Search Trips
                </Link>
              </li>
              <li>
                <Link
                  href="/auth/signin"
                  className="hover:text-[#ff4d6d] transition"
                >
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/auth/signup"
                  className="hover:text-[#ff4d6d] transition"
                >
                  Sign Up
                </Link>
              </li>
            </ul>
          </div>

          {/* SUPPORT */}
          <div>
            <h3 className="text-lg font-semibold text-[#ff8fa3] mb-4">
              Support
            </h3>
            <ul className="space-y-2 text-pink-950">
              <li>
                <Link href="#" className="hover:text-[#ff4d6d] transition">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-[#ff4d6d] transition">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-[#ff4d6d] transition">
                  Cancellation Policy
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-[#ff4d6d] transition">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* SOCIAL MEDIA */}
          <div>
            <h3 className="text-lg font-semibold text-[#ff8fa3] mb-4">
              Follow Us
            </h3>
            <div className="flex space-x-4 text-pink-950 text-2xl">
              <Link
                href="https://your-website.com"
                target="_blank"
                className="hover:text-[#ff4d6d] transition"
              >
                <Bus/>
              </Link>

              <Link
                href="https://facebook.com"
                target="_blank"
                className="hover:text-[#ff4d6d] transition"
              >
                <Facebook/>
              </Link>

              <Link
                href="https://instagram.com"
                target="_blank"
                className="hover:text-[#ff4d6d] transition"
              >
                <InstagramIcon/>
              </Link>

              <Link
                href="https://twitter.com"
                target="_blank"
                className="hover:text-[#ff4d6d] transition"
              >
                <TwitterIcon/>
              </Link>
            </div>
          </div>
        </div>

        {/* COPYRIGHT BAR */}
        <div className="mt-12 border-t border-gray-700 pt-6 text-center text-gray-400 text-sm">
          © {new Date().getFullYear()} BusBooking — All Rights Reserved.
        </div>
      </footer>
    </>
  );
}
