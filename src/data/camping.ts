import { CAMPING_PRICES } from "@/data/prices";

export type Camping = {
  slug: string; // used in /book?service=camping&type=<slug>
  badge: string;
  title: string;
  tagline: string;
  img: string; // hero picture (replace with a camping photo later)
  duration: string;
  groupSize: string;
  bestTime: string;
  price: string; // "Starting at" price, per guest per night
  overview: string; // words wrapped in **double stars** are highlighted
  highlights: string[];
  included: string[];
  excluded: string[];
  notes?: string[];
  schedule: { time: string; title: string; text: string }[];
};

export const camping: Camping = {
  slug: "tent-stay",
  badge: "Overnight Stay",
  title: "Tent Stay",
  tagline: "Sleep under the wild sky",
  img: "/images/tent/tenthero.jpg",
  duration: "1+ nights",
  groupSize: "Up to 4 guests",
  bestTime: "March to April",
  price: `$${CAMPING_PRICES["tent-stay"].tent}`, // from prices.ts
  overview:
    "Spend a night **under the stars** in a comfortable tent. Your tent is set up with beds and bedding, dinner can be enjoyed by the campfire with a meal plan, and a safari takes you into Kumana National Park. A simple, comfortable way to feel the park at its quietest.",
  highlights: [
    "Night safari (Kumana)",
    "Adventure (Arugambay)",
    "Tent with beds and bedding",
    "Campfire dinner (with meal plan)",
    "Sunrise birdwatching walk",
    "Away from the crowds",
  ],
  included: [
    "24/7 support",
    "Drinking water",
    "Local camp host and guide",
    "Tent stay with beds and bedding",
    "Transport to camp",
    "Sunrise birdwatching walk",
  ],
  excluded: [
    "Personal expenses",
    "Meals (choose a meal plan when booking)",
  ],
  schedule: [
    { time: "01:00 PM", title: "Check-in", text: "Meet your host, settle into your tent and relax." },
    { time: "01:30 PM", title: "Lunch", text: "Served for Full board guests." },
    { time: "06:00 PM", title: "Sunset at the camp", text: "Enjoy the evening light and the first sounds of the night." },
    { time: "07:30 PM", title: "Campfire dinner", text: "Share dinner by the fire under the stars." },
    { time: "09:30 PM", title: "Rest", text: "Fall asleep to the sounds of the wild." },
    { time: "05:30 AM", title: "Sunrise safari", text: "Wake up to birdsong and walk with a guide to see the birds." },
    { time: "11:30 AM", title: "Check-out", text: "Breakfast for Full and Half board guests, then pack up and head back." },
  ],
};
