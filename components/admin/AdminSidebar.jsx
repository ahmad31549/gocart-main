'use client'

import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import {
    ActivityIcon, HomeIcon, ShieldCheckIcon, StoreIcon, TicketPercentIcon,
    PackageIcon, ShoppingCartIcon, UsersIcon, TruckIcon,
    CreditCardIcon, SettingsIcon, LogInIcon, UserCogIcon,
    BoxIcon, AlertTriangleIcon, ChevronLeftIcon, ChevronRightIcon, LogOutIcon, WarehouseIcon, ImageIcon, LayoutIcon, MegaphoneIcon, InfoIcon, PhoneIcon, StarIcon
} from "lucide-react" // Assuming these icons are from lucide-react
import Image from "next/image"
import Link from "next/link"
import { assets } from "@/assets/assets"

const AdminSidebar = () => {
    const [isCollapsed, setIsCollapsed] = useState(false)
    const [admin, setAdmin] = useState({ name: 'GreatStack' })
    const [showProfileMenu, setShowProfileMenu] = useState(false)
    const router = useRouter()
    const pathname = usePathname()

    const sidebarLinks = [
        { name: 'Dashboard', href: '/admin', icon: HomeIcon },
        { name: 'Announcement', href: '/admin/announcement', icon: MegaphoneIcon },
        { name: 'Banners', href: '/admin/banners', icon: ImageIcon },
        { name: 'Products', href: '/admin/products', icon: PackageIcon },
        { name: 'Inventory', href: '/admin/inventory', icon: WarehouseIcon },
        { name: 'Categories', href: '/admin/categories', icon: BoxIcon },
        { name: 'Orders', href: '/admin/orders', icon: ShoppingCartIcon },
        { name: 'Customers', href: '/admin/customers', icon: UsersIcon },
        { name: 'Reviews', href: '/admin/reviews', icon: StarIcon },
        { name: 'Coupons', href: '/admin/coupons', icon: TicketPercentIcon },
        { name: 'Delivery', href: '/admin/shipping', icon: TruckIcon },
        { name: 'Payments', href: '/admin/payments', icon: CreditCardIcon },
        { name: 'User Management', href: '/admin/user-management', icon: ShieldCheckIcon },
        { name: 'Activity Log', href: '/admin/activity-log', icon: ActivityIcon },
        { name: 'About', href: '/admin/about', icon: InfoIcon },
        { name: 'Contact', href: '/admin/contact', icon: PhoneIcon },
        { name: 'Footer', href: '/admin/footer', icon: LayoutIcon },
        { name: 'Admin Profile', href: '/admin/profile', icon: UserCogIcon },
        { name: 'Settings', href: '/admin/settings', icon: SettingsIcon },
    ]

    useEffect(() => {
        // Load admin data on mount and listen for updates
        const loadAdminData = () => {
            const storedAdmin = localStorage.getItem('admin')
            if (storedAdmin) {
                try {
                    const parsed = JSON.parse(storedAdmin)
                    setAdmin({ ...parsed })
                } catch (e) {
                    console.error("Failed to parse admin data")
                }
            }
        }
        
        loadAdminData()
        window.addEventListener('admin-data-updated', loadAdminData)
        
        // Click outside to close menu
        const handleClickOutside = () => setShowProfileMenu(false)
        window.addEventListener('click', handleClickOutside)
        
        return () => {
            window.removeEventListener('admin-data-updated', loadAdminData)
            window.removeEventListener('click', handleClickOutside)
        }
    }, [])

    const handleLogout = () => {
        // Get admin ID before removing admin data
        const adminStr = localStorage.getItem('admin');
        let adminId = null;
        if (adminStr) {
            try {
                const admin = JSON.parse(adminStr);
                adminId = admin.id;
            } catch (e) {}
        }
        
        // Remove admin data
        localStorage.removeItem('admin');
        localStorage.removeItem('token');
        
        // Clear admin-specific addresses
        if (adminId) {
            localStorage.removeItem(`addresses_${adminId}`);
        }
        
        // Also clear old global address key if it exists
        localStorage.removeItem("gocart_addresses");
        
        router.push('/admin/login');
    }

    return (
        <div className={`relative h-full flex flex-col border-r border-slate-200 bg-white transition-all duration-300 ease-in-out ${isCollapsed ? 'w-20' : 'w-64'} flex-shrink-0 z-50`}>
             {/* Toggle Button */}
            <button 
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="absolute -right-3 top-9 w-6 h-6 bg-slate-800 rounded-full text-white flex items-center justify-center border-[3px] border-white cursor-pointer hover:bg-slate-700 transition-colors shadow-sm z-50"
            >
                {isCollapsed ? <ChevronRightIcon size={12} strokeWidth={3} /> : <ChevronLeftIcon size={12} strokeWidth={3} />}
            </button>

            {/* Header / Profile Section - Fixed at top */}
            <div className="relative pt-6 pb-2 px-2 z-40" onClick={(e) => e.stopPropagation()}>
                <div 
                    className={`flex items-center justify-center transition-all duration-300 cursor-pointer hover:bg-slate-50 rounded-xl p-2 ${isCollapsed ? 'gap-0' : 'gap-3'}`}
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                >
                    {admin?.image ? (
                        <Image className="w-10 h-10 rounded-full shrink-0 object-contain border border-slate-200" src={admin.image} alt="Profile" width={80} height={80} />
                    ) : (
                        <div className="w-10 h-10 rounded-full shrink-0 border border-slate-200 bg-slate-100 flex items-center justify-center">
                            <UserCogIcon className="text-slate-500" size={20} />
                        </div>
                    )}
                    <div className={`flex flex-col overflow-hidden transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
                        <p className="text-slate-700 font-bold whitespace-nowrap text-sm leading-tight">Hi, {admin.name?.split(' ')[0]}</p>
                        <p className="text-xs text-slate-500 whitespace-nowrap">Admin</p>
                    </div>
                </div>

                {/* Dropdown Menu */}
                {showProfileMenu && (
                    <div className={`absolute top-full left-4 right-4 bg-white rounded-xl shadow-xl border border-slate-100 py-2 animate-in fade-in zoom-in-95 duration-200 ${isCollapsed ? 'left-14 w-48 top-4' : ''}`}>
                        <Link href="/admin/profile" className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors">
                            <UserCogIcon size={16} /> Profile
                        </Link>
                        <div className="h-px bg-slate-100 my-1 mx-2"></div>
                        <button 
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors text-left"
                        >
                            <LogOutIcon size={16} /> Logout
                        </button>
                    </div>
                )}
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 flex flex-col gap-2 overflow-y-auto overflow-x-hidden pb-10 custom-scrollbar pt-2 px-3">
                
                <div className="relative w-full">
                    {pathname && (
                        <div 
                            className="absolute right-0 w-1.5 h-10 bg-green-500 rounded-l-full transition-all duration-300 ease-in-out z-0"
                            style={{ 
                                top: '2px', // Fine tuned alignment
                                transform: `translateY(${Math.max(0, sidebarLinks.findIndex(l => l.href === pathname)) * 44}px)`, // Adjusted for gap/padding
                                opacity: sidebarLinks.findIndex(l => l.href === pathname) === -1 ? 0 : 1
                            }}
                        />
                    )}
                    
                    {
                        sidebarLinks.map((link, index) => {
                            const isActive = pathname === link.href;
                            return (
                                <Link 
                                    key={index} 
                                    href={link.href} 
                                    title={isCollapsed ? link.name : ''}
                                    className={`relative flex items-center gap-3 p-2.5 h-11 transition-colors overflow-hidden rounded-lg mb-0.5 ${isActive ? 'text-slate-900 bg-slate-100 font-semibold' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'} ${isCollapsed ? 'justify-center mx-0' : 'mx-0'}`}
                                >
                                    <link.icon size={20} className={`shrink-0 transition-colors ${isActive ? 'text-green-600' : ''}`} />
                                    <p className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100 delay-100'}`}>
                                        {link.name}
                                    </p>
                                </Link>
                            )
                        })
                    }
                </div>
            </div>
        </div>
    )
}

export default AdminSidebar