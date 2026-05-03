import "./globals.css";

export const metadata = {
  title: "Quran Web",
  description: "A Quran reading interface powered by a Node.js backend."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
