'use client'
import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import Loading from "../Loading"
import AdminNavbar from "./AdminNavbar"
import AdminSidebar from "./AdminSidebar"

const AdminLayout = ({ children }) => {
    const router = useRouter()
    const pathname = usePathname()
    const [isAdmin, setIsAdmin] = useState(true) // Trust middleware - if we're here, user is authenticated
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // Middleware handles authentication, so if this component renders,
        // the user should be authenticated. We just verify localStorage for display data.
        // Set a timeout to ensure loading doesn't hang forever
        const timeoutId = setTimeout(() => {
            setLoading(false)
        }, 1000) // Max 1 second loading

        if (typeof window !== 'undefined') {
            const adminData = localStorage.getItem('admin')
            if (adminData) {
                try {
                    const admin = JSON.parse(adminData)
                    if (admin.email && admin.isActive) {
                        setIsAdmin(true)
                    } else {
                        // If localStorage data is invalid, clear it but don't redirect
                        // (middleware will handle auth)
                        localStorage.removeItem('admin')
                        setIsAdmin(true) // Still trust middleware
                    }
                } catch (error) {
                    console.error('Error parsing admin data:', error)
                    localStorage.removeItem('admin')
                    setIsAdmin(true) // Still trust middleware
                }
            }
            setLoading(false)
            clearTimeout(timeoutId)
        } else {
            setLoading(false)
            clearTimeout(timeoutId)
        }

        return () => clearTimeout(timeoutId)
    }, [])

    // Show loading briefly while checking
    if (loading) {
        return <Loading />
    }

    // Render admin layout (middleware ensures user is authenticated)
    return (
        <div className="flex flex-col h-screen">
            <AdminNavbar />
            <div className="flex flex-1 items-start h-full overflow-hidden">
                <AdminSidebar />
                <div className="flex-1 h-full p-5 lg:pl-12 lg:pt-12 overflow-y-scroll">
                    {children}
                </div>
            </div>
        </div>
    )
}

export default AdminLayout