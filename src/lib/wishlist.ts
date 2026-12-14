import { toast } from "sonner";

import { API_BASE_URL } from "@/lib/api";
import { authFetch } from "@/lib/auth-session";

/**
 * Persists a wishlist toggle in MongoDB through the Express API.
 * Also used by the cards on the home page and the studio grid.
 */
export async function toggleWishlist(studioId: string, studioTitle: string) {
  try {
    const res = await authFetch(`${API_BASE_URL}/wishlist/${studioId}`, {
      method: "POST",
    });

    if (res.status === 401) {
      toast.error("Please sign in to save studios to your wishlist.");
      return;
    }

    const data = (await res.json().catch(() => null)) as {
      saved?: boolean;
      message?: string;
    } | null;

    if (!res.ok) {
      throw new Error(data?.message || "Could not update your wishlist.");
    }

    if (data?.saved) {
      toast.success(`${studioTitle} saved to your wishlist!`);
    } else {
      toast.success(`${studioTitle} removed from your wishlist.`);
    }
  } catch (error) {
    toast.error(
      error instanceof Error
        ? error.message
        : "Could not update your wishlist. Please try again."
    );
  }
}
