import { Inter, Space_Grotesk } from "next/font/google";

// The site's typefaces, shared by the site layout and the global 404 page. latin-ext carries the
// Serbian letters č, ć and đ.

export const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
});

export const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin", "latin-ext"],
});
