import { Outfit } from "next/font/google";
import ToasterProvider from "@/components/ToasterProvider";
import StoreProvider from "@/app/StoreProvider";
import WhatsAppButton from "@/components/WhatsAppButton";
import prisma from "@/lib/prisma";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], weight: ["400", "500", "600"] });

const DEFAULT_TITLE = "ROYAL&LUXURY DECORE - Shop smarter";
const DEFAULT_DESCRIPTION = "ROYAL&LUXURY DECORE - Shop smarter";

export const viewport = {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
};

export async function generateMetadata() {
    try {
        const settings = await prisma.websiteSettings.findFirst();
        const icon = settings?.siteFavicon || "/favicon.ico";

        return {
            title: settings?.metaTitle || DEFAULT_TITLE,
            description: settings?.metaDescription || DEFAULT_DESCRIPTION,
            icons: {
                icon,
                shortcut: icon,
                apple: icon,
            },
        };
    } catch (error) {
        console.error("Metadata generation failed:", error);
        return {
            title: DEFAULT_TITLE,
            description: DEFAULT_DESCRIPTION,
            icons: {
                icon: "/favicon.ico",
                shortcut: "/favicon.ico",
                apple: "/favicon.ico",
            },
        };
    }
}

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body className={`${outfit.className} antialiased`} suppressHydrationWarning>
                <StoreProvider>
                    <ToasterProvider />
                    {children}
                    <WhatsAppButton />
                </StoreProvider>
            </body>
        </html>
    );
}
