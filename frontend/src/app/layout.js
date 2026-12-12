import "./globals.css";

export const metadata = {
  title: "LeadLoop \u2014 Open-Source AI SaaS",
  description: "Our AI assistant chats with prospects on WhatsApp and email, qualifying buyers and automatically scheduling site visits. Real estate agents save time and close more deals.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100">
        {children}
      </body>
    </html>
  );
}
