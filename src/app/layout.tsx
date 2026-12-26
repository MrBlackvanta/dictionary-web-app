import { Signature, SiteHeader } from "@/components/layout";
import { SITE_NAME, SITE_URL } from "@/data";
import { applyStoredPreferences } from "@/lib/stored-preferences";
import { DARK_SCHEME_QUERY, THEME_COLORS } from "@/lib/theme";
import type { Metadata, Viewport } from "next";
import { Inconsolata, Inter, Lora } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const interBoldItalic = localFont({
  src: "../assets/fonts/inter-bold-italic.woff2",
  variable: "--font-inter-bold-italic",
  weight: "700",
  style: "italic",
  display: "swap",
  adjustFontFallback: "Arial",
});

const interPhonetic = localFont({
  src: "../assets/fonts/inter-phonetic.woff2",
  variable: "--font-inter-phonetic",
  weight: "400",
  display: "swap",
  adjustFontFallback: "Arial",
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});

const inconsolata = Inconsolata({
  variable: "--font-inconsolata",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const title = `${SITE_NAME} | Look up any English word`;
const description =
  "Search any English word for its meanings, pronunciation, synonyms and examples, and read them in serif, sans serif or mono, in light or dark.";

const shareImage = {
  url: "/opengraph-image.jpg",
  width: 1200,
  height: 630,
  alt: `The ${SITE_NAME} entry for the word keyboard, with its pronunciation and meanings.`,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    url: "/",
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [shareImage],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
    { media: DARK_SCHEME_QUERY, color: THEME_COLORS.dark },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${interBoldItalic.variable} ${interPhonetic.variable} ${lora.variable} ${inconsolata.variable} antialiased`}
    >
      <body className="relative flex min-h-dvh v-page flex-col">
        <script dangerouslySetInnerHTML={{ __html: applyStoredPreferences }} />
        <SiteHeader />
        {children}
        <Signature />
      </body>
    </html>
  );
}
