import { Suspense } from "react";
import BookingPageContent from "@/components/booking/BookingPageContent";

export const metadata = { title: "Book — Canopy Safaris" };

export default function BookPage() {
  return (
    <Suspense
      fallback={
        <p className="px-6 pt-40 font-inter text-sm text-[#7a6550]">
          Loading...
        </p>
      }
    >
      <BookingPageContent />
    </Suspense>
  );
}
