import Layout from "@/components/Layout/BlogLayout";
import { ThemeProvider } from "@/contexts/app-context";

export default function BlogLayout({ children }: LayoutProps<"/blog">) {
    return (
        <html lang="en">
            <body className="min-h-full flex flex-col">
                <ThemeProvider
                    attribute="class"
                    defaultTheme="system"
                    enableSystem
                    disableTransitionOnChange
                >
                    <Layout>
                        {children}
                    </Layout>
                </ThemeProvider>
            </body>
        </html>
    );
}
