import { Suspense } from "react";
import MyBookingsClient from "./MyBookingsClient";
import PrivateRoute from "@/components/PrivateRoute";

export default function MyBookingsPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-[75vh] flex items-center justify-center">
          <p className="text-muted-foreground animate-pulse text-base font-semibold">
            Loading your bookings...
          </p>
        </div>
      }
    >
      <PrivateRoute>
        <MyBookingsClient />
      </PrivateRoute>
    </Suspense>
  );
}
