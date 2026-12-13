import "./globals.css";

export const metadata = {
  title: "LeadLoop — Real Estate AI OS",
  description:
    "Qualify buyer leads in seconds, manage your property inventory, generate WhatsApp & email follow-ups in multiple languages, and calculate EMI & area conversions.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
