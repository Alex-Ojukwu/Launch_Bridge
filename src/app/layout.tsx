import type { Metadata } from "next";
import { Playfair_Display, DM_Sans } from "next/font/google";
import "./globals.css";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import NavBar from "@/components/NavBar";
import ChatWidget from "@/components/ChatWidget";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "LaunchBridge — Where Potential Meets Global Opportunity",
  description: "The global AI-powered platform connecting opportunity seekers with opportunity givers worldwide.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let profile = null;
  if (user) {
    const admin = createAdminClient();
    const { data } = await admin
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();
    profile = data;
  }

  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable} h-full antialiased`}>
      <body className={`min-h-full flex flex-col font-[family-name:var(--font-dm-sans)] ${user ? 'pt-14 md:pt-14 pb-14 md:pb-0' : ''}`}>
        {user && <NavBar profile={profile} />}
        {children}
        {user && <ChatWidget />}
      </body>
    </html>
  );
}
