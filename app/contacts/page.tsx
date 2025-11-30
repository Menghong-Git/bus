"use client";

import { useState } from "react";
import NavbarLayout from "@/app/components/Layout/Layout";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Facebook,
  Instagram,
  Globe,
  Twitter,
  Bus,
  InstagramIcon,
  TwitterIcon,
} from "lucide-react";
import Link from "next/link";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    // Add your API here later
    setTimeout(() => {
      alert("Message sent successfully!");
      setSubmitted(false);
      setForm({ name: "", email: "", message: "" });
    }, 500);
  };

  return (
    <NavbarLayout>
      <div className="min-h-screen bg-gray-50 pt-28 pb-20">
        <div className="max-w-6xl mx-auto px-4">
          {/* HEADER */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-[#ff4d6d]">Contact Us</h1>
            <p className="text-gray-600 mt-2">
              We’re here to help! Reach out to us anytime.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* LEFT SIDE — CONTACT DETAILS */}
            <div className="bg-white rounded-2xl shadow-md border border-[#ffb3c1] p-6 h-fit">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Get in Touch
              </h2>

              <div className="space-y-6">
                {/* Email */}
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-[#fff0f3] rounded-full flex items-center justify-center text-[#ff4d6d]">
                    <Mail />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Email</h4>
                    <p className="text-gray-600">support@yourapp.com</p>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-[#fff0f3] rounded-full flex items-center justify-center text-[#ff4d6d]">
                    <Phone />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Phone</h4>
                    <p className="text-gray-600">+855 123 456 789</p>
                  </div>
                </div>

                {/* Address */}
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-[#fff0f3] rounded-full flex items-center justify-center text-[#ff4d6d]">
                    <MapPin />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Address</h4>
                    <p className="text-gray-600">Phnom Penh, Cambodia</p>
                  </div>
                </div>

                {/* Socials */}
                <div className="mt-10">
                  <h4 className="font-semibold text-gray-900 mb-3">
                    Follow Us
                  </h4>
                  <div className="flex space-x-4 text-gray-500">
                    <a
                      href="#"
                      className="text-2xl hover:text-[#ff4d6d] transition"
                    >
                      <Globe />
                    </a>
                    <a
                      href="#"
                      className="text-2xl hover:text-[#ff4d6d] transition"
                    >
                      <Facebook />
                    </a>
                    <a
                      href="#"
                      className="text-2xl hover:text-[#ff4d6d] transition"
                    >
                      <Instagram />
                    </a>
                    <a
                      href="#"
                      className="text-2xl hover:text-[#ff4d6d] transition"
                    >
                      <Twitter />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE — CONTACT FORM */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Send Us a Message
              </h2>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Name
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff4d6d] outline-none"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    type="email"
                    placeholder="Enter your email"
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff4d6d] outline-none"
                  />
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Message
                  </label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Write your message here..."
                    rows={5}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff4d6d] outline-none resize-none"
                  ></textarea>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitted}
                  className="flex items-center justify-center gap-2 bg-[#ff4d6d] hover:bg-[#e63950] text-white w-full py-3 rounded-lg font-semibold transition disabled:opacity-60"
                >
                  {submitted ? (
                    "Sending..."
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* MAP SECTION */}
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-center mb-6 text-gray-900">
              Our Location
            </h2>

            <div className="w-full h-72 rounded-2xl overflow-hidden shadow-lg border border-gray-300">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15641.486556643338!2d104.91422055!3d11.569590849999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x310951e62be52815%3A0x620e3f2adbe935ef!2sPhnom%20Penh!5e0!3m2!1sen!2skh!4v1709391090000!5m2!1sen!2skh"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
              ></iframe>
            </div>
          </div>
        </div>
      </div>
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
                <Bus />
              </Link>

              <Link
                href="https://facebook.com"
                target="_blank"
                className="hover:text-[#ff4d6d] transition"
              >
                <Facebook />
              </Link>

              <Link
                href="https://instagram.com"
                target="_blank"
                className="hover:text-[#ff4d6d] transition"
              >
                <InstagramIcon />
              </Link>

              <Link
                href="https://twitter.com"
                target="_blank"
                className="hover:text-[#ff4d6d] transition"
              >
                <TwitterIcon />
              </Link>
            </div>
          </div>
        </div>

        {/* COPYRIGHT BAR */}
        <div className="mt-12 border-t border-gray-700 pt-6 text-center text-gray-400 text-sm">
          © {new Date().getFullYear()} BusBooking — All Rights Reserved.
        </div>
      </footer>
    </NavbarLayout>
  );
}
