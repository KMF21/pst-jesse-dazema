import "@fontsource-variable/quicksand";
import "@fontsource-variable/roboto";
import "@fontsource-variable/open-sans";
import "./globals.css";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
