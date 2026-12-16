import "./globals.css";

export const metadata = {
  title: "NIGHT BOOST · Rocket League Boosting (2v2 & 1v1)",
  description:
    "Reach your next rank. Your rank. Your goal. Our boost. Professionelles Rocket League Boosting für 2v2 und 1v1.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
