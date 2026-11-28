export type ParkSlug = "kumana" | "yala" | "wilpattu" | "udawalawe";
export type Category = "Wildlife" | "Landscapes" | "Guests";

export type Park = {
  slug: ParkSlug;
  name: string;
  lat: number; // real latitude
  lng: number; // real longitude
  side: "left" | "right"; // which side of the pin the name sits
  bookType: string; // slug from packages.ts, used by the Book button
};

export type GalleryItem = {
  src: string;
  alt: string;
  park: ParkSlug;
  category: Category;
};

/* ---------- the parks on the map ---------- */
export const parks: Park[] = [
  { slug: "wilpattu", name: "Wilpattu", lat: 8.4667, lng: 80.0167, side: "left", bookType: "wilpattu-safari" },
  { slug: "udawalawe", name: "Udawalawe", lat: 6.4333, lng: 80.9, side: "left", bookType: "udawalawe-safari" },
  { slug: "yala", name: "Yala", lat: 6.3736, lng: 81.5, side: "left", bookType: "yala-safari" },
  { slug: "kumana", name: "Kumana", lat: 6.5667, lng: 81.6667, side: "right", bookType: "kumana-safari" },
];

/* order the sections appear in, and the heading shown for each */
export const categoryOrder: Category[] = ["Wildlife", "Landscapes", "Guests"];
export const categoryLabels: Record<Category, string> = {
  Wildlife: "Wildlife",
  Landscapes: "Landscapes",
  Guests: "Guests",
};

/* folder names inside each park folder (any capital letters are fine) */
export const categoryFolders: Record<Category, string[]> = {
  Wildlife: ["wildlife", "willide"],
  Landscapes: ["landscape", "landscapes", "ladsgap"],
  Guests: ["guest", "guests"],
};
