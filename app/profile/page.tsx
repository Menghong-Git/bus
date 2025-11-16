"use client";

import { useEffect, useState, FormEvent } from "react";
import { api } from "./../lib/api";
import { useAuth } from "./../contexts/AuthContext";
import Layout from "./../components/Layout/Layout";

interface Profile {
  id: string;
  email: string;
  role: string;
  isActive?: boolean;
  firstName?: string;
  lastName?: string;
  phone?: string;
  nationality?: string;
  profileImage?: string | null;
}

export default function ProfilePage() {
  const { user, logout, refreshProfile } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // ✅ Load profile using context (fallback to API if needed)
  useEffect(() => {
    if (user) {
      setProfile(user);
      setLoading(false);
    } else {
      const loadProfile = async () => {
        try {
          const res = await api.getProfile();
          setProfile(res);
        } catch (err) {
          console.error("Failed to load profile:", err);
        } finally {
          setLoading(false);
        }
      };
      loadProfile();
    }
  }, [user]);

  // ✅ Listen for profile updates across app
  useEffect(() => {
    const handleAuthChanged = () => refreshProfile();
    window.addEventListener("auth-changed", handleAuthChanged);
    return () => window.removeEventListener("auth-changed", handleAuthChanged);
  }, [refreshProfile]);

  // Handle form field change
  const handleChange = (field: keyof Profile, value: string) => {
    setProfile((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  // Save profile updates
  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    try {
      setSaving(true);
      const updated = {
        email: profile.email,
        firstName: profile.firstName,
        lastName: profile.lastName,
        phone: profile.phone,
        nationality: profile.nationality,
      };
      await api.updateProfile(updated);
      window.dispatchEvent(new Event("auth-changed"));
      setIsEditing(false);
      alert("✅ Profile updated successfully!");
    } catch (err) {
      console.error("Profile update failed:", err);
      alert("❌ Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  // Cancel editing
  const handleCancel = () => {
    if (user) {
      setProfile(user);
    }
    setIsEditing(false);
  };

  // Delete account

  // Loading state
  if (loading)
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-screen text-gray-500 text-lg">
          <div className="animate-pulse">Loading profile...</div>
        </div>
      </Layout>
    );

  // No data state
  if (!profile)
    return (
      <Layout>
        <div className="text-center text-gray-600 py-20">
          <p>Could not load profile data.</p>
        </div>
      </Layout>
    );

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br pt-20 from-pink-50 via-red-50 to-orange-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-12 bg-white rounded-xl py-5">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-red-600 via-pink-600 to-orange-500 bg-clip-text text-transparent mb-4">
              My Profile
            </h1>
            <p className="text-gray-600 text-lg">
              Manage your personal information and preferences
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Sidebar - Profile Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-lg border border-red-100 p-6 sticky top-8">
                {/* Profile Summary */}
                <div className="text-center mb-6">
                  <svg
                    className={`w-4 h-4 transform transition`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                  ></svg>
                  <h2 className="text-xl font-semibold text-gray-800">
                    {profile.firstName && profile.lastName
                      ? `${profile.firstName} ${profile.lastName}`
                      : profile.email.split("@")[0]}
                  </h2>
                  <p className="text-red-500 font-medium capitalize">
                    {profile.role}
                  </p>
                  <div className="mt-2 inline-flex items-center px-3 py-1 rounded-full bg-red-100 text-red-700 text-sm">
                    <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                    Active
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="space-y-4">
                  <div className="text-center p-4 bg-gradient-to-r from-red-50 to-pink-50 rounded-xl border border-red-100">
                    <p className="text-2xl font-bold text-red-600">0</p>
                    <p className="text-sm text-gray-600">Total Bookings</p>
                  </div>

                  <div className="text-center p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-100">
                    <p className="text-2xl font-bold text-orange-600">0</p>
                    <p className="text-sm text-gray-600">Upcoming Trips</p>
                  </div>
                </div>

                {/* Quick Action */}
                <div className="mt-6">
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-red-500 to-pink-500 text-white px-4 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
                  >
                    <span>✏️</span>
                    <span>{isEditing ? "Cancel Edit" : "Edit Profile"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Main Content - Profile Form */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-lg border border-red-100 p-8">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold text-gray-800">
                    Personal Information
                  </h2>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        isEditing
                          ? "bg-orange-100 text-orange-700 border border-orange-200"
                          : "bg-green-100 text-green-700 border border-green-200"
                      }`}
                    >
                      {isEditing ? "Editing Mode" : "View Mode"}
                    </span>
                  </div>
                </div>

                <form onSubmit={handleSave} className="space-y-8">
                  {/* Personal Details Section */}
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-gray-800 border-b border-red-100 pb-2">
                      Basic Information
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          First Name
                        </label>
                        <input
                          type="text"
                          value={profile.firstName || ""}
                          onChange={(e) =>
                            handleChange("firstName", e.target.value)
                          }
                          disabled={!isEditing}
                          className="w-full border-2 border-red-100 rounded-xl px-4 py-3 focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 disabled:bg-gray-50 disabled:text-gray-500"
                          placeholder="Enter your first name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Last Name
                        </label>
                        <input
                          type="text"
                          value={profile.lastName || ""}
                          onChange={(e) =>
                            handleChange("lastName", e.target.value)
                          }
                          disabled={!isEditing}
                          className="w-full border-2 border-red-100 rounded-xl px-4 py-3 focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 disabled:bg-gray-50 disabled:text-gray-500"
                          placeholder="Enter your last name"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={profile.email}
                        disabled
                        className="w-full border-2 border-red-100 bg-red-50 rounded-xl px-4 py-3 text-gray-600"
                      />
                      <p className="text-sm text-gray-500 mt-2 flex items-center gap-2">
                        <span>🔒</span>
                        Email cannot be changed
                      </p>
                    </div>
                  </div>

                  {/* Contact Information Section */}
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-gray-800 border-b border-red-100 pb-2">
                      Contact Information
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Phone Number
                        </label>
                        <input
                          type="text"
                          value={profile.phone || ""}
                          onChange={(e) =>
                            handleChange("phone", e.target.value)
                          }
                          disabled={!isEditing}
                          className="w-full border-2 border-red-100 rounded-xl px-4 py-3 focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 disabled:bg-gray-50 disabled:text-gray-500"
                          placeholder="+855 123456789"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Nationality
                        </label>
                        <input
                          type="text"
                          value={profile.nationality || ""}
                          onChange={(e) =>
                            handleChange("nationality", e.target.value)
                          }
                          disabled={!isEditing}
                          className="w-full border-2 border-red-100 rounded-xl px-4 py-3 focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 disabled:bg-gray-50 disabled:text-gray-500"
                          placeholder="Cambodian"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Account Information Section */}
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-gray-800 border-b border-red-100 pb-2">
                      Account Information
                    </h3>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        Role
                      </label>
                      <div className="w-full border-2 border-red-100 bg-gradient-to-r from-red-50 to-pink-50 rounded-xl px-4 py-3">
                        <span className="text-red-600 font-medium capitalize">
                          {profile.role}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        Account Status
                      </label>
                      <div className="w-full border-2 border-green-100 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl px-4 py-3">
                        <span className="text-green-600 font-medium">
                          Active
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  {isEditing && (
                    <div className="flex gap-4 pt-6 border-t border-red-100">
                      <button
                        type="button"
                        onClick={handleCancel}
                        className="flex-1 px-6 py-3 border-2 border-red-200 text-red-600 rounded-xl hover:bg-red-50 transition-all duration-200 shadow-sm font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="flex-1 px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 font-semibold"
                      >
                        {saving ? (
                          <span className="flex items-center justify-center gap-2">
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            Saving...
                          </span>
                        ) : (
                          "Save Changes"
                        )}
                      </button>
                    </div>
                  )}
                </form>

                {/* Danger Zone */}
                <div className="mt-12 pt-8 border-t border-red-100">
                  <h3 className="text-lg font-semibold text-red-700 mb-4 flex items-center gap-2">
                    <span>⚠️</span>
                    Danger Zone
                  </h3>
                  <p className="text-gray-600 mb-6 text-sm">
                    Once you delete your account, there is no going back. Please
                    be certain.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <button
                      onClick={logout}
                      className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-red-300 text-red-600 rounded-xl hover:bg-red-50 transition-all duration-200 shadow-sm font-semibold"
                    >
                      <span>🚪</span>
                      <span>Logout</span>
                    </button>

                    <button
                      onClick={() => setShowDeleteConfirm(true)}
                      className="flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white rounded-xl shadow-lg hover:shadow-xl hover:bg-red-700 transition-all duration-300 font-semibold"
                    >
                      <span>🗑️</span>
                      <span>Delete Account</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-red-100">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">⚠️</span>
                </div>
                <h3 className="text-xl font-bold text-red-600 mb-2">
                  Delete Account
                </h3>
                <p className="text-gray-600">
                  Are you sure you want to delete your account? This action
                  cannot be undone and all your data will be permanently lost.
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
