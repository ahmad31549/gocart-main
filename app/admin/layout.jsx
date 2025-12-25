'use client'
import { usePathname } from "next/navigation"
import AdminLayout from "@/components/admin/AdminLayout";

export default function RootAdminLayout({ children }) {
    const pathname = usePathname()
    
    // If on login page, don't wrap with AdminLayout
    if (pathname === '/admin/login') {
        return <>{children}</>
    }

    return (
        <>
            <AdminLayout>
                {children}
            </AdminLayout>
        </>
    );
}
