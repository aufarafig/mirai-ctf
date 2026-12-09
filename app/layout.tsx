import type { Metadata } from "next";
import { Geist, Geist_Mono, Montserrat, Plus_Jakarta_Sans } from "next/font/google";
import { TransitionProvider } from "@/components/transition/TransitionContext";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "MiraiCTF — Sekai Pop Cybersecurity & CTF Platform",
  description:
    "Cybersecurity learning hub and Capture The Flag platform with a rhythm-game inspired Sekai Pop interface.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${jakartaSans.variable} ${montserrat.variable} h-full antialiased`}
    >
      <body className="flex flex-col bg-cover bg-center bg-no-repeat bg-fixed min-h-screen" style={{ backgroundImage: "url('/images/background.png')"}}>
        <div className="fixed inset-0 bg-black/20 backdrop-blur-xs -z-10"/>
        <main className="flex-1 flex flex-col relative z-0 overflow-hidden">
          <TransitionProvider>{children}</TransitionProvider>
        </main>
      </body>
    </html>
  );
}
