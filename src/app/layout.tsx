import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Grenze_Gotisch } from "next/font/google";
import "./globals.css";

// Texto e números: desenhada para leitura rápida, de relance, no celular.
const texto = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
  fallback: ["system-ui", "sans-serif"],
  adjustFontFallback: false,
});

// Títulos: gótica de letreiro de estúdio de tatuagem.
const letreiro = Grenze_Gotisch({
  variable: "--font-grenze",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "inkgestao",
  description: "Agenda, clientes, sessões e financeiro para estúdios de tatuagem.",
  applicationName: "inkgestao",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "inkgestao",
    images: [{ url: "/brand/inkgestao-og.png", width: 741, height: 269, alt: "inkgestao" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0f0f0f",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      className={`${texto.variable} ${letreiro.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
