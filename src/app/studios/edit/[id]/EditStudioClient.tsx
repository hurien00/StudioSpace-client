"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import ImageUploadField from "@/components/studios/image-upload-field";
import { authFetch } from "@/lib/auth-session";
import { useAuthUser } from "@/hooks/use-auth-user";
import { API_BASE_URL } from "@/lib/api";

const CATEGORIES = [
  "Photo Studio",
  "Film Stage",
  "Podcast Lounge",
  "Music Suite",
  "Workshop",
];

interface StudioFormState {
  title: string;
  category: string;
  hourlyRate: string;
  securityDeposit: string;
  maxCapacity: string;
  location: string;
  image: string;
  overview: string;
  amenities: string;
  userName: string;
  userEmail: string;
}

const emptyForm: StudioFormState = {
  title: "",
  category: "Photo Studio",
  hourlyRate: "",
  securityDeposit: "",
  maxCapacity: "",
  location: "",
  image: "",
  overview: "",
  amenities: "",
  userName: "",
  userEmail: "",
};

export default function EditStudioClient({ studioId }: { studioId: string }) {
  const router = useRouter();
  const user = useAuthUser();
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<StudioFormState>(emptyForm);

  useEffect(() => {
    if (!studioId) return;

    let cancelled = false;

    fetch(`${API_BASE_URL}/studios/${studioId}`, { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch studio data");
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;

        setFormData({
          title: data.title || "",
          category: data.category || "Photo Studio",
          hourlyRate: String(data.hourlyRate || data.price || ""),
          securityDeposit: String(data.securityDeposit || ""),
          maxCapacity: String(data.maxCapacity || data.capacity || 1),
          location: data.location || "",
          image: data.image || data.images?.[0] || "",
          overview: data.overview || data.description || "",
          amenities: Array.isArray(data.amenities)
            ? data.amenities.join(", ")
            : "",
          userName: data.userName || data.ownerName || "Studio owner",
          userEmail: data.userEmail || data.ownerEmail || "",
        });
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching studio for edit:", err);
        toast.error("Could not load this studio listing.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [studioId]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = {
      ...formData,
      hourlyRate: Number(formData.hourlyRate),
      securityDeposit: Number(formData.securityDeposit || 0),
      maxCapacity: Number(formData.maxCapacity || 1),
      amenities: formData.amenities
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    authFetch(`${API_BASE_URL}/studios/${studioId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));

        if (res.status === 401) {
          router.push(
            `/login?callbackUrl=${encodeURIComponent(
              `/studios/edit/${studioId}`
            )}`
          );
          throw new Error("401 Unauthorized");
        }

        if (res.status === 403) {
          throw new Error("You can only update your own studio listings.");
        }

        if (!res.ok) {
          throw new Error(data.message || "Failed to update studio");
        }

        return data;
      })
      .then(() => {
        toast.success("Studio updated successfully!");
        setTimeout(() => {
          router.push("/my-listings");
        }, 1200);
      })
      .catch((err) => {
        console.error("Update error:", err);
        toast.error(
          err instanceof Error
            ? err.message
            : "Failed to update studio. Please try again."
        );
        setIsSubmitting(false);
      });
  };

  if (loading) {
    return (
      <div className="w-full min-h-[75vh] flex items-center justify-center">
        <p className="text-muted-foreground animate-pulse text-sm font-bold">
          Loading studio data for editing...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-background pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto pt-10 relative">
      <div className="mb-6">
        <Link
          href="/my-listings"
          className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My Listings
        </Link>
        <h1 className="text-3xl font-black text-foreground mt-2">
          Update Studio Space
        </h1>
        <p className="text-xs text-muted-foreground">
          Modify your space details and save them to MongoDB.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-foreground mb-2">
              Studio Title
            </label>
            <input
              type="text"
              name="title"
              required
              value={formData.title}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-foreground mb-2">
              Category
            </label>
            <select
              name="category"
              required
              value={formData.category}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-bold text-foreground mb-2">
              Hourly Rate ($)
            </label>
            <input
              type="number"
              name="hourlyRate"
              min="1"
              required
              value={formData.hourlyRate}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-foreground mb-2">
              Security Deposit ($)
            </label>
            <input
              type="number"
              name="securityDeposit"
              min="0"
              value={formData.securityDeposit}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-foreground mb-2">
              Max Capacity
            </label>
            <input
              type="number"
              name="maxCapacity"
              min="1"
              value={formData.maxCapacity}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-foreground mb-2">
            Location
          </label>
          <input
            type="text"
            name="location"
            required
            value={formData.location}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <ImageUploadField
          value={formData.image}
          onChange={(value) => setFormData((prev) => ({ ...prev, image: value }))}
        />

        <div>
          <label className="block text-xs font-bold text-foreground mb-2">
            Amenities (comma separated)
          </label>
          <input
            type="text"
            name="amenities"
            value={formData.amenities}
            onChange={handleChange}
            placeholder="Wi-Fi, 4K Lighting, Makeup Room"
            className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-foreground mb-2">
            Overview / Description
          </label>
          <textarea
            name="overview"
            rows={4}
            value={formData.overview}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="p-4 rounded-2xl bg-muted/50 border border-border space-y-2">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" /> Host Information (Read-Only)
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
            <div>
              Name:{" "}
              <span className="font-bold text-foreground">
                {formData.userName || user?.name || "Studio owner"}
              </span>
            </div>
            <div>
              Email:{" "}
              <span className="font-bold text-foreground">
                {formData.userEmail || user?.email || "Not available"}
              </span>
            </div>
          </div>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-full py-6 font-bold gap-2 text-sm bg-primary text-primary-foreground"
        >
          <Save className="w-4 h-4" />{" "}
          {isSubmitting ? "Updating Listing..." : "Update Studio Listing"}
        </Button>
      </form>
    </div>
  );
}
