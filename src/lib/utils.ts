export { cn } from "cn"

// "photo-studio" -> "Photo Studio"
export const fromSlug = (slug: string) =>
  slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
