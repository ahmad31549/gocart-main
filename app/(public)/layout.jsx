import Banner from "@/components/Banner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function PublicLayout({ children }) {
    return (
        <>
            <header className="fixed top-0 z-50 w-full">
                <Banner />
                <Navbar />
            </header>
            <main className="pt-32 sm:pt-24">
                {children}
            </main>
            <Footer />
        </>
    );
}
