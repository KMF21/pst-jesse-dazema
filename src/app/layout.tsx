import "@fontsource-variable/roboto-slab";
import "@fontsource-variable/merriweather";
import "./globals.css";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
