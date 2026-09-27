import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ZenHidden from "@/components/layout/ZenHidden";
import PageTransition from "@/components/layout/PageTransition";
import GlobalDropOverlay from "@/components/ui/GlobalDropOverlay";
import PasteToast from "@/components/ui/PasteToast";
import ToastHost from "@/components/ui/ToastHost";
import InstallPrompt from "@/components/ui/InstallPrompt";
import ZenModeToggle from "@/components/ui/ZenModeToggle";
import ShortcutsModal from "@/components/ui/ShortcutsModal";
import CommandPalette from "@/components/command-palette/CommandPalette";
import RegisterServiceWorker from "@/components/layout/RegisterServiceWorker";
import "./globals.css";

const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-inter",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-heading",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-mono",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://imagetools.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Hub Xử Lý Ảnh & File",
  description:
    "Bộ công cụ xử lý ảnh và file miễn phí, chạy trực tiếp trên trình duyệt, không cần upload lên server.",
  appleWebApp: {
    title: "Hub Xử Lý Ảnh",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#2563eb",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html 
      lang="vi" 
      suppressHydrationWarning 
      className={`${inter.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('theme');
                  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  if (saved === 'dark' || (!saved && prefersDark)) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col bg-surface text-slate-900 transition-colors duration-200 dark:bg-[#090d16] dark:text-slate-100">
        {adsenseClientId && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Bỏ qua, đến nội dung chính
        </a>
        <ZenHidden>
          <Header />
        </ZenHidden>
        <main id="main-content" className="flex-1">
          <PageTransition>{children}</PageTransition>
        </main>
        <ZenHidden>
          <Footer />
        </ZenHidden>
        <GlobalDropOverlay />
        <PasteToast />
        <ToastHost />
        <InstallPrompt />
        <ZenModeToggle />
        <ShortcutsModal />
        <CommandPalette />
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
