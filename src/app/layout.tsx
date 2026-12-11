import type { Metadata } from "next";
import {
  Poppins,
  Caveat,
  Bebas_Neue,
  Inter,
} from "next/font/google";
import "./styles.css";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import Image from "next/image";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const bebas = Bebas_Neue({
  variable: "--font-bebas",
  subsets: ["latin"],
  weight: ["400"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.thecanofy.com"),
  title: "Kumana Safari from Arugam Bay | The Canofy",
  description:
    "Kumana National Park jeep safaris from Arugam Bay & Whisky Point with hotel pickup. Also Yala, Udawalawe & Wilpattu safaris. Book private or shared tours.",
  openGraph: {
    type: "website",
    siteName: "The Canofy",
    url: "/",
    title: "Kumana Safari from Arugam Bay | The Canofy",
    description: "Private & shared Kumana National Park jeep safaris with hotel pickup.",
    images: [{ url: "/images/og.jpeg", width: 1210, height: 759, alt: "The Canofy Kumana safari" }],
  },
  twitter: { card: "summary_large_image", images: ["/images/og.jpeg"] },
  icons: {
    icon: [{ url: "/images/thecanofy.png", type: "image/png", sizes: "512x512" }],
    shortcut: "/images/thecanofy.png",
    apple: "/images/thecanofy.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
<html
  lang="en"
  className={`${poppins.variable} ${caveat.variable} ${bebas.variable} ${inter.variable} h-full antialiased`}
>
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "The Canofy",
              alternateName: ["Canofy", "The Canofy Kumana Safari"],
              url: "https://www.thecanofy.com/",
              sameAs: [
                "https://www.instagram.com/the_canofy/",
                "https://www.facebook.com/share/1APXA9b8cL/",
                "https://x.com/TheCanofy",
                "https://www.threads.com/@the_canofy",
                "https://www.tiktok.com/@thecanofy",
                "https://www.youtube.com/@thecanofy",
              ],
            }),
          }}
        />
        <NavBar />
        <main className="w-full flex-1">{children}</main>
        <Footer />
        <div className="fixed top-0 left-0 -z-10 h-full w-full">
          <Image
            className="object-cover"
            src="/images/banner/fixedBg.png"
            alt=""
            fill
            priority
            sizes="100vw"
          />
        </div>
      </body>
    </html>
  );
}
