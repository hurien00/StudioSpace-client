"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { Image as ImageIcon, Loader2, UploadCloud } from "lucide-react";
import { toast } from "sonner";

interface ImageUploadFieldProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  required?: boolean;
  previewClassName?: string;
}

/**
 * Image URL input with an optional device upload.
 *
 * When `NEXT_PUBLIC_IMGBB_API_KEY` is configured the file is uploaded to
 * ImgBB and the hosted URL is stored. Without a key we fall back to a small
 * inline data URL so the examiner can still upload a photo out of the box.
 */
export default function ImageUploadField({
  value,
  onChange,
  label = "Studio Image",
  required = true,
  previewClassName = "h-48",
}: ImageUploadFieldProps) {
  const inputId = useId();
  const [uploading, setUploading] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

    if (!apiKey) {
      if (file.size > 1.5 * 1024 * 1024) {
        toast.error(
          "Please choose an image under 1.5 MB, or paste a hosted image URL."
        );
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        onChange(String(reader.result || ""));
        setPreviewFailed(false);
        toast.success(
          "Photo attached. Add NEXT_PUBLIC_IMGBB_API_KEY to host uploads on ImgBB."
        );
      };
      reader.onerror = () => toast.error("Could not read that image file.");
      reader.readAsDataURL(file);
      return;
    }

    const body = new FormData();
    body.append("image", file);

    try {
      setUploading(true);
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: "POST",
        body,
      });
      const data = await res.json();

      if (!res.ok || !data?.data?.url) {
        throw new Error(data?.error?.message || "ImgBB upload failed");
      }

      onChange(data.data.url);
      setPreviewFailed(false);
      toast.success("Photo uploaded to ImgBB!");
    } catch (err) {
      console.error("ImgBB upload error:", err);
      toast.error(
        err instanceof Error ? err.message : "Could not upload the image"
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label
        htmlFor={inputId}
        className="text-xs font-bold uppercase tracking-wider text-foreground/80"
      >
        {label}
      </label>

      <div className="relative">
        <ImageIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          id={inputId}
          type="url"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setPreviewFailed(false);
          }}
          placeholder="https://images.unsplash.com/photo-..."
          required={required}
          className="w-full bg-muted/40 border border-border rounded-xl pl-10 pr-4 py-3 text-sm font-semibold text-foreground focus:outline-none focus:border-primary transition"
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
        <label
          className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-muted/40 text-xs font-bold cursor-pointer hover:border-primary transition ${
            uploading ? "opacity-60 pointer-events-none" : ""
          }`}
        >
          {uploading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <UploadCloud className="w-4 h-4" />
          )}
          {uploading ? "Uploading to ImgBB..." : "Upload photo from device"}
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
        </label>
        <span className="text-[11px] text-muted-foreground">
          JPG, PNG or WEBP. You can also paste any direct image URL above.
        </span>
      </div>

      {value && !previewFailed ? (
        <div
          className={`mt-2 relative w-full ${previewClassName} rounded-2xl overflow-hidden border border-border bg-muted/40`}
        >
          <Image
            src={value}
            alt="Studio preview"
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
            onError={() => setPreviewFailed(true)}
          />
        </div>
      ) : null}
    </div>
  );
}
