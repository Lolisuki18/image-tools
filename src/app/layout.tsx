import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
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

// Phông đặt sẵn trong repo, chỉ gồm chữ Latin và tiếng Việt: bản của next/font/google kéo thêm
// file latin-ext (~100 KB) vì nó cũng nhận các chữ ă, đ, ơ, ư. Mỗi phông chia hai file theo
// unicode-range, ghép lại ở globals.css.
const interVietnamese = localFont({
  src: "../fonts/inter-vietnamese.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-inter-vietnamese",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+102-103,U+110-111,U+128-129,U+168-169,U+1A0-1A1,U+1AF-1B0,U+300-301,U+303-304,U+308-309,U+323,U+329,U+1EA0-1EF9,U+20AB",
    },
  ],
});

const inter = localFont({
  src: "../fonts/inter-latin.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-inter-latin",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+??,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+304,U+308,U+329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
    },
  ],
});

const jakartaVietnamese = localFont({
  src: "../fonts/plus-jakarta-sans-vietnamese.woff2",
  weight: "200 800",
  display: "swap",
  variable: "--font-heading-vietnamese",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+102-103,U+110-111,U+128-129,U+168-169,U+1A0-1A1,U+1AF-1B0,U+300-301,U+303-304,U+308-309,U+323,U+329,U+1EA0-1EF9,U+20AB",
    },
  ],
});

const jakarta = localFont({
  src: "../fonts/plus-jakarta-sans-latin.woff2",
  weight: "200 800",
  display: "swap",
  variable: "--font-heading-latin",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+??,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+304,U+308,U+329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
    },
  ],
});

const monoVietnamese = localFont({
  src: "../fonts/jetbrains-mono-vietnamese.woff2",
  weight: "100 800",
  display: "swap",
  variable: "--font-mono-vietnamese",
  adjustFontFallback: false,
  preload: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+102-103,U+110-111,U+128-129,U+168-169,U+1A0-1A1,U+1AF-1B0,U+300-301,U+303-304,U+308-309,U+323,U+329,U+1EA0-1EF9,U+20AB",
    },
  ],
});

const mono = localFont({
  src: "../fonts/jetbrains-mono-latin.woff2",
  weight: "100 800",
  display: "swap",
  variable: "--font-mono-latin",
  preload: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+??,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+304,U+308,U+329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
    },
  ],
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
      className={`${interVietnamese.variable} ${inter.variable} ${jakartaVietnamese.variable} ${jakarta.variable} ${monoVietnamese.variable} ${mono.variable} h-full antialiased`}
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
            inLanguage: ["vi", "en"],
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
