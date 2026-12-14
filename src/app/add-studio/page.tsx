"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  PlusCircle,
  Loader2,
  MapPin,
  Tag,
  Users,
  Check,
} from "lucide-react";
import { useAuthUser } from "@/hooks/use-auth-user";
import PrivateRoute from "@/components/PrivateRoute";
import ImageUploadField from "@/components/studios/image-upload-field";
import { authFetch } from "@/lib/auth-session";
import { API_BASE_URL } from "@/lib/api";

const CATEGORIES = [
  "Photo Studio",
  "Film Stage",
  "Podcast Lounge",
  "Music Suite",
  "Workshop",
];

const AMENITY_OPTIONS = [
  "Wi-Fi",
  "4K Lighting",
  "Makeup Room",
  "AC",
  "Soundproof",
  "Green Screen",
  "Parking",
  "Loading Bay",
];

const inputClasses =
  "w-full bg-muted/40 border border-border rounded-xl px-4 py-3 text-sm font-semibold text-foreground focus:outline-none focus:border-primary transition";

export default function AddStudioPage() {
  return (
    <PrivateRoute>
      <AddStudioContent />
    </PrivateRoute>
  );
}

function AddStudioContent() {
  const router = useRouter();
  const user = useAuthUser();
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((current) =>
      current.includes(amenity)
        ? current.filter((item) => item !== amenity)
        : [...current, amenity]
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!imageUrl) {
      toast.error("Please add a studio image URL or upload a photo.");
      return;
    }

    const formData = new FormData(e.currentTarget);
    const customAmenities = String(formData.get("customAmenities") || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const studioData = {
      title: formData.get("title")?.toString().trim(),
      category: formData.get("category")?.toString(),
      hourlyRate: Number(formData.get("hourlyRate")),
      securityDeposit: Number(formData.get("securityDeposit") || 0),
      maxCapacity: Number(formData.get("maxCapacity") || 1),
      location: formData.get("location")?.toString().trim(),
      image: imageUrl,
      amenities: Array.from(
        new Set([...selectedAmenities, ...customAmenities])
      ),
      overview: formData.get("overview")?.toString().trim(),
      userName: user?.name || "Anonymous",
      userEmail: user?.email || "unknown@example.com",
    };

    try {
      setLoading(true);
      const res = await authFetch(`${API_BASE_URL}/studios`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(studioData),
      });

      if (res.status === 401) {
        toast.error("Your session expired. Please sign in again.");
        router.push(
          `/login?callbackUrl=${encodeURIComponent("/add-studio")}`
        );
        return;
      }

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || "Failed to add studio");
      }

      toast.success("Studio added successfully!");
      router.push("/my-listings");
      router.refresh();
    } catch (err) {
      console.error("Add studio error:", err);
      toast.error(
        err instanceof Error ? err.message : "Something went wrong. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8 font-sans transition-colors duration-300">
      <div className="max-w-3xl mx-auto bg-card rounded-3xl p-6 sm:p-8 border border-border shadow-xl">
        <div className="mb-8 border-b border-border pb-5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2">
            <PlusCircle className="w-8 h-8 text-indigo-500" /> Add New Studio
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Fill in the details below to list your creative space on
            StudioSpace.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-foreground/80">
                Studio Title
              </label>
              <input
                name="title"
                type="text"
                placeholder="e.g. Neon Horizon Film Stage"
                required
                className={inputClasses}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-foreground/80">
                Category
              </label>
              <select name="category" required className={inputClasses}>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-foreground/80">
                Hourly Rate ($)
              </label>
              <input
                name="hourlyRate"
                type="number"
                min="1"
                step="1"
                placeholder="50"
                required
                className={inputClasses}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-foreground/80">
                Security Deposit ($)
              </label>
              <input
                name="securityDeposit"
                type="number"
                min="0"
                step="1"
                placeholder="100"
                required
                className={inputClasses}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-foreground/80">
                Max Capacity
              </label>
              <div className="relative">
                <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  name="maxCapacity"
                  type="number"
                  min="1"
                  placeholder="20"
                  required
                  className={`${inputClasses} pl-10`}
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-foreground/80">
              Location / Address
            </label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                name="location"
                type="text"
                placeholder="e.g. 124 Creative Ave, Downtown, New York"
                required
                className={`${inputClasses} pl-10`}
              />
            </div>
          </div>

          <ImageUploadField value={imageUrl} onChange={setImageUrl} />

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-foreground/80">
              Amenities
            </label>
            <div className="flex flex-wrap gap-2">
              {AMENITY_OPTIONS.map((amenity) => {
                const active = selectedAmenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
                      active
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card text-muted-foreground border-border hover:text-foreground"
                    }`}
                  >
                    {active ? <Check className="w-3 h-3" /> : null}
                    {amenity}
                  </button>
                );
              })}
            </div>
            <div className="relative pt-1">
              <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                name="customAmenities"
                type="text"
                placeholder="Add more, separated by commas (e.g. Lighting rig, C-Stands)"
                className={`${inputClasses} pl-10`}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-foreground/80">
              Detailed Overview
            </label>
            <textarea
              name="overview"
              rows={4}
              placeholder="Describe your studio features, equipment included, rules, etc."
              required
              className="w-full bg-muted/40 border border-border rounded-xl p-4 text-sm font-semibold text-foreground focus:outline-none focus:border-primary transition"
            ></textarea>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-muted/40 p-4 rounded-2xl border border-border">
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
                Logged In Owner Name
              </label>
              <input
                type="text"
                readOnly
                value={user?.name || "Loading..."}
                className="w-full bg-transparent text-sm font-bold text-foreground focus:outline-none cursor-not-allowed mt-0.5"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
                Logged In Owner Email
              </label>
              <input
                type="text"
                readOnly
                value={user?.email || "Loading..."}
                className="w-full bg-transparent text-sm font-bold text-foreground focus:outline-none cursor-not-allowed mt-0.5"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-primary text-primary-foreground text-sm font-bold rounded-2xl shadow-lg hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> Publishing...
              </>
            ) : (
              "Publish Studio Listing"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
