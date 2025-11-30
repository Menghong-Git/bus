"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../contexts/AuthContext";

type Role = "Passenger" | "Operator";

export default function SignUpContent() {
  const router = useRouter();
  const { register, loading } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "", // Only for frontend validation
    role: "Passenger" as Role,
    firstName: "",
    lastName: "",
    phone: "",
    nationality: "",
    licensePlate: "",
    busType: "",
    driverPhone: "",
  });

  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Frontend validation only - confirmPassword never gets sent to backend
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    // Role-specific validation
    if (formData.role === "Passenger") {
      if (
        !formData.firstName.trim() ||
        !formData.lastName.trim() ||
        !formData.phone.trim()
      ) {
        setError("Passenger requires first name, last name, and phone");
        return;
      }
    }

    if (formData.role === "Operator") {
      if (!formData.licensePlate.trim() || !formData.driverPhone.trim()) {
        setError("Operator requires license plate and driver phone");
        return;
      }
    }

    try {
      // Prepare data for backend - EXCLUDE confirmPassword
      const submitData: any = {
        email: formData.email.trim(),
        password: formData.password, // Only send the actual password
        role: formData.role,
      };

      // Add passenger fields
      if (formData.role === "Passenger") {
        submitData.firstName = formData.firstName.trim();
        submitData.lastName = formData.lastName.trim();
        submitData.phone = formData.phone.trim();
        if (formData.nationality.trim()) {
          submitData.nationality = formData.nationality.trim();
        }
      }

      // Add operator fields
      if (formData.role === "Operator") {
        submitData.licensePlate = formData.licensePlate.trim();
        submitData.driverPhone = formData.driverPhone.trim();
        if (formData.busType.trim()) {
          submitData.busType = formData.busType.trim();
        }
      }

      console.log("📤 Sending signup data to backend:", submitData);
      console.log("🚫 Not sending confirmPassword to backend");

      await register(submitData);
      router.push("/");
    } catch (err: any) {
      console.error("❌ Signup error:", err);
      setError(
        err.message ||
          "Registration failed. Please check your information and try again."
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900">
            Create your account
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Join as a passenger or bus operator
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 bg-white p-8 rounded-lg shadow-md"
        >
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700"
            >
              Email Address *
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Role */}
          <div>
            <label
              htmlFor="role"
              className="block text-sm font-medium text-gray-700"
            >
              Account Type *
            </label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Passenger">Passenger</option>
              <option value="Operator">Bus Operator</option>
            </select>
          </div>

          {/* Passenger fields */}
          {formData.role === "Passenger" && (
            <div className="space-y-4 p-4 bg-blue-50 rounded-md">
              <h3 className="font-medium text-blue-800">
                Passenger Information
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="firstName"
                    className="block text-sm font-medium text-gray-700"
                  >
                    First Name *
                  </label>
                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    required
                    placeholder="First Name"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lastName"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Last Name *
                  </label>
                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    required
                    placeholder="Last Name"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-gray-700"
                >
                  Phone Number *
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  placeholder="Phone Number"
                  value={formData.phone}
                  onChange={handleChange}
                  className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="nationality"
                  className="block text-sm font-medium text-gray-700"
                >
                  Nationality
                </label>
                <input
                  id="nationality"
                  name="nationality"
                  type="text"
                  placeholder="Nationality (Optional)"
                  value={formData.nationality}
                  onChange={handleChange}
                  className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}

          {/* Operator fields */}
          {formData.role === "Operator" && (
            <div className="space-y-4 p-4 bg-green-50 rounded-md">
              <h3 className="font-medium text-green-800">
                Operator Information
              </h3>

              <div>
                <label
                  htmlFor="licensePlate"
                  className="block text-sm font-medium text-gray-700"
                >
                  License Plate *
                </label>
                <input
                  id="licensePlate"
                  name="licensePlate"
                  type="text"
                  required
                  placeholder="License Plate"
                  value={formData.licensePlate}
                  onChange={handleChange}
                  className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="busType"
                  className="block text-sm font-medium text-gray-700"
                >
                  Bus Type
                </label>
                <input
                  id="busType"
                  name="busType"
                  type="text"
                  placeholder="Bus Type (Optional)"
                  value={formData.busType}
                  onChange={handleChange}
                  className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="driverPhone"
                  className="block text-sm font-medium text-gray-700"
                >
                  Driver Phone *
                </label>
                <input
                  id="driverPhone"
                  name="driverPhone"
                  type="text"
                  required
                  placeholder="Driver Phone"
                  value={formData.driverPhone}
                  onChange={handleChange}
                  className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}

          {/* Password - Only password gets sent to backend */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700"
            >
              Password *
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              placeholder="At least 6 characters"
              value={formData.password}
              onChange={handleChange}
              className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Confirm Password - Only for frontend validation, never sent to backend */}
          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-gray-700"
            >
              Confirm Password *
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <div className="text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{" "}
            <a
              href="/login"
              className="font-medium text-blue-600 hover:text-blue-500"
            >
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
