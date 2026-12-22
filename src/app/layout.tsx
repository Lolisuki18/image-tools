import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ZenHidden from "@/components/layout/ZenHidden";
import PageTransition from "@/components/layout/PageTransition";
import GlobalDropOverlay from "@/components/ui/GlobalDropOverlay";
import PasteToast from "@/components/ui/PasteToast";
import ToastHost from "@/components/ui/ToastHost";
import ContinueBar from "@/components/ui/ContinueBar";
import InstallPrompt from "@/components/ui/InstallPrompt";
import ZenModeToggle from "@/components/ui/ZenModeToggle";
import ShortcutsModal from "@/components/ui/ShortcutsModal";
import CommandPalette from "@/components/command-palette/CommandPalette";
import SkipLink from "@/components/layout/SkipLink";
import RegisterServiceWorker from "@/components/layout/RegisterServiceWorker";
import JsonLd from "@/components/seo/JsonLd";
import {
  HOME_DESCRIPTION,
  HOME_TITLE,
  languageAlternates,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";
import "./globals.css";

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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: HOME_TITLE, template: `%s | ${SITE_NAME}` },
  description: HOME_DESCRIPTION,
  alternates: { canonical: "/", languages: languageAlternates("/") },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "vi_VN",
    url: "/",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
  appleWebApp: {
    title: "Picsmith",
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
                  var path = location.pathname;
                  if (/^\\/en(\\/|$)/.test(path)) {
                    document.documentElement.lang = 'en';
                  } else if (localStorage.getItem('locale') === 'en') {
                    location.replace('/en' + (path === '/' ? '' : path) + location.search + location.hash);
                  }
                  var saved = localStorage.getItem('theme');
                  if (saved === 'dark') {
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
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE_NAME,
            url: SITE_URL,
            description: HOME_DESCRIPTION,
            inLanguage: "vi",
          }}
        />
        <SkipLink />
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
        <ContinueBar />
        <InstallPrompt />
        <ZenModeToggle />
        <ShortcutsModal />
        <CommandPalette />
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
