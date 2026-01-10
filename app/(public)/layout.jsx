import Banner from "@/components/Banner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import prisma from "@/lib/prisma";

export default async function PublicLayout({ children }) {
    const settings = await prisma.websiteSettings.findFirst();

    // Fetch footer data alongside settings (parallel fetch would be better but this is fine)
    const footerData = await prisma.footer.findUnique({
        where: { id: "default" }
    });

    return (
        <>
            <header className="fixed top-0 z-50 w-full">
                <Banner />
                <Navbar initialSettings={settings} />
            </header>
            <main className="pt-32 sm:pt-24">
                {children}
            </main>
            <Footer initialFooterData={footerData} initialSettings={settings} />
        </>
    );
}
