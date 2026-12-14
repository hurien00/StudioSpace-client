"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, Heart } from "lucide-react";
import { API_BASE_URL } from "@/lib/api";
import { toggleWishlist } from "@/lib/wishlist";

interface Studio {
  _id: string;
  image: string;
  category: string;
  title: string;
  location: string;
  hourlyRate?: number;
  price?: number;
  rating?: number;
}

export default function FeaturedStudios() {
  const [studios, setStudios] = useState<Studio[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE_URL}/studios/featured`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch featured studios");
        return res.json();
      })
      .then((data) => {
        setStudios(Array.isArray(data) ? data.slice(0, 6) : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching featured studios:", err);
        setStudios([]);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8 space-y-2">
          <div className="h-8 w-56 rounded-lg bg-muted animate-pulse" />
          <div className="h-4 w-80 max-w-full rounded bg-muted animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="bg-card rounded-2xl overflow-hidden border border-border"
            >
              <div className="h-56 w-full bg-muted animate-pulse" />
              <div className="p-5 space-y-3">
                <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
                <div className="h-3 w-1/2 rounded bg-muted animate-pulse" />
                <div className="h-8 w-full rounded-full bg-muted animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (studios.length === 0) {
    return (
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center py-16 bg-card border border-border rounded-3xl">
          <h2 className="text-2xl font-bold text-foreground">
            New studios are warming up the lights
          </h2>
          <p className="text-sm text-muted-foreground mt-2">
            No featured spaces are published yet. Be the first host on
            StudioSpace.
          </p>
          <Link
            href="/add-studio"
            className="inline-flex mt-6 px-6 py-3 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition"
          >
            List your studio
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Section Header */}
      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
          Featured studios
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Top-rated and newest spaces. Book your next session now.
        </p>
      </div>

      {/* Studios Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {studios.map((studio) => {
          const displayPrice = studio.hourlyRate ?? studio.price ?? 0;
          const displayRating = studio.rating ?? 4.8;

          return (
            <div
              key={studio._id}
              className="bg-card text-card-foreground rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between"
            >
              {/* Image & Badges Container */}
              <div className="relative h-56 w-full bg-muted overflow-hidden group">
                <Image
                  src={studio.image}
                  alt={studio.title}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />

                {/* Category Badge */}
                <span className="absolute top-3 left-3 bg-background/90 text-foreground backdrop-blur-md text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
                  {studio.category}
                </span>

                {/* Rating Badge */}
                <span className="absolute top-3 right-3 bg-background/90 text-foreground backdrop-blur-md text-xs font-bold px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {displayRating}
                </span>

                {/* Favorite Icon Button */}
                <button
                  type="button"
                  aria-label={`Save ${studio.title}`}
                  onClick={() => void toggleWishlist(studio._id, studio.title)}
                  className="absolute bottom-3 right-3 bg-background/90 hover:bg-background text-pink-500 backdrop-blur-md p-2 rounded-full shadow-sm transition-colors cursor-pointer"
                >
                  <Heart className="w-4 h-4" />
                </button>
              </div>

              {/* Card Content */}
              <div className="p-5 flex flex-col flex-grow justify-between">
                <div>
                  <h3 className="text-base font-bold text-foreground line-clamp-1">
                    {studio.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                    📍 {studio.location}
                  </p>
                </div>

                {/* Price & View Details CTA */}
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
                  <div>
                    <span className="text-lg font-extrabold text-foreground">${displayPrice}</span>
                    <span className="text-xs text-muted-foreground font-medium"> / hr</span>
                  </div>

                  <Link
                    href={`/studios/${studio._id}`}
                    className="px-4 py-2 rounded-full border border-border hover:border-foreground text-foreground font-semibold text-xs transition-all hover:bg-foreground hover:text-background"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* See All Studios Button */}
      <div className="flex justify-center mt-10">
        <Link
          href="/studios"
          className="px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-semibold text-sm transition-all shadow-md hover:scale-105"
        >
          See all studios
        </Link>
      </div>
    </section>
  );
}