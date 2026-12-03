import "./globals.css";

export const metadata = {
  title: "MODO — Your money, your rules",
  description: "Independent purchase controls and accountability for AI-powered commerce.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}