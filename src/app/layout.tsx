import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://obsidian-future.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "OBSIDIAN — The Future Is Not Flat.",
  description:
    "Beyond dimensions. Beyond expectations. Beyond ordinary. An immersive interactive 3D digital experience engineered by Prajeeth Ramanna.",
  keywords: [
    "OBSIDIAN",
    "The Future Is Not Flat",
    "Interactive 3D Website",
    "Three.js",
    "React Three Fiber",
    "WebGL",
    "GSAP ScrollTrigger",
    "Futuristic Architecture",
    "Prajeeth Ramanna",
  ],
  authors: [{ name: "Prajeeth Ramanna" }],
  creator: "Prajeeth Ramanna",
  publisher: "Prajeeth Ramanna",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "OBSIDIAN",
    title: "OBSIDIAN — The Future Is Not Flat.",
    description:
      "Beyond dimensions. Beyond expectations. Beyond ordinary. An interactive 3D architectural experience by Prajeeth Ramanna.",
  },
  twitter: {
    card: "summary_large_image",
    title: "OBSIDIAN — The Future Is Not Flat.",
    description:
      "Beyond dimensions. Beyond expectations. Beyond ordinary. Created by Prajeeth Ramanna.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#050507",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-[#050507] text-[#E6E9EF] antialiased selection:bg-[#4B8BFF]/30">
        <div className="obsidian-grain" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
