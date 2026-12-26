import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/contexts/app-context";
import 'bootstrap/dist/css/bootstrap.min.css';
import "@/styles/scss/theme.scss";
import Layout from "@/components/Layout/Layout";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: { default: "Fantastix", template: "%s | Fantastix" },
  description: "Building your business",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full`}
    >

      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {/* <Layout> */}
            {children}
          {/* </Layout> */}
        </ThemeProvider>
      </body>
    </html>
  );
}
