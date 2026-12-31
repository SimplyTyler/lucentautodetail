import "./admin/admin.css";
import "./globals.css";
import "./brand.css";
import "./members.css";

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://lucentautodetail.onrender.com"),
  title: {
    default: "Lucent Auto Detail | Mobile Detailing & Ceramic Coating",
    template: "%s | Lucent Auto Detail"
  },
  description:
    "Mobile auto detailing, ceramic coating, and monthly car care in Paradise Valley, Scottsdale, and Phoenix.",
  openGraph: {
    title: "Lucent Auto Detail",
    description: "Precision detailing, built around your vehicles.",
    images: ["/sonoran.webp"]
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><link rel="preload" as="font" href="/anton.woff2" type="font/woff2" crossOrigin="anonymous" /></head>
      <body>{children}</body>
    </html>
  );
}
