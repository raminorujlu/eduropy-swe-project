import type { Metadata } from "next";
import { Public_Sans } from "next/font/google";
import "./globals.css";
import { ConvexClientProvider } from "@/components/providers/ConvexClientProvider";
import { Header } from "@/components/header";
import { Analytics } from "@vercel/analytics/next";
import { cn } from "@/lib/utils";
import { SyncUserWithConvex } from "@/components/sync-user-with-convex";
import { Toaster } from "@/components/ui/sonner";
import { NextIntlClientProvider } from "next-intl";

export const metadata: Metadata = {
  title: "Eduropy | Build your dream course with AI",
  description: "Generate online courses within minutes and share with anyone",
};

const publicSans = Public_Sans({
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html suppressHydrationWarning>
      <body className={cn("min-h-screen", publicSans.className)}>
        <NextIntlClientProvider>
          <ConvexClientProvider>
            <Header />
            <SyncUserWithConvex />
            {children}
            <Analytics />
            <Toaster richColors theme="light" position="bottom-center" />
          </ConvexClientProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
