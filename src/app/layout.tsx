import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeProvider } from "next-themes";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sky · AI Weather Agent",
  description:
    "A beautiful weather dashboard with an AI assistant that answers your questions using live weather data. Built with Next.js, Open-Meteo, and the Z.ai GLM model.",
  keywords: [
    "weather",
    "AI",
    "weather assistant",
    "forecast",
    "Open-Meteo",
    "Next.js",
    "TypeScript",
  ],
  authors: [{ name: "Sky Weather Agent" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "Sky · AI Weather Agent",
    description: "Beautiful weather dashboard with a grounded AI assistant.",
    siteName: "Sky",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sky · AI Weather Agent",
    description: "Beautiful weather dashboard with a grounded AI assistant.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f0f6ff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1020" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
          <SonnerToaster position="top-center" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
