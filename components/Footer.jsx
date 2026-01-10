'use client'
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { 
    Facebook, 
    Instagram, 
    Twitter, 
    Linkedin, 
    Mail, 
    Phone, 
    MapPin, 
    ArrowRight,
    MoveRight,
    ShieldCheck,
    Truck,
    Clock
} from "lucide-react";

const Footer = ({ initialFooterData, initialSettings }) => {
    const [footerData, setFooterData] = useState(initialFooterData || {
        description: "",
        socialFacebook: "",
        socialInstagram: "",
        socialTwitter: "",
        socialLinkedin: "",
        col1Title: "",
        col1Links: [],
        col2Title: "",
        col2Links: [],
        col3Title: "",
        contactPhone: "",
        contactEmail: "",
        contactAddress: "",
        copyright: ""
    })

    useEffect(() => {
        if (!initialFooterData) {
            const fetchFooter = async () => {
                try {
                    const response = await fetch(`/api/footer?t=${Date.now()}`, { cache: 'no-store' })
                    const data = await response.json()
                    if (data.footer) {
                        setFooterData(data.footer)
                    }
                } catch (error) {
                    console.error("Failed to fetch footer data")
                }
            }
            fetchFooter();
        }
    }, [initialFooterData])

    const [siteSettings, setSiteSettings] = useState(initialSettings || {
        siteTitlePart1: 'ROYAL&LUXURY',
        siteTitlePart2: 'DECORE',
        siteTitleColor1: '#1e293b',
        siteTitleColor2: '#dc2626',
        siteLogo: '/logo.png'
    })

    useEffect(() => {
        const fetchSettings = async () => {
            if (!initialSettings) {
                try {
                    const res = await fetch('/api/settings')
                    const data = await res.json()
                    if (data.settings) {
                        setSiteSettings({
                            siteTitlePart1: data.settings.siteTitlePart1 || 'ROYAL&LUXURY',
                            siteTitlePart2: data.settings.siteTitlePart2 || 'DECORE',
                            siteTitleColor1: data.settings.siteTitleColor1 || '#1e293b',
                            siteTitleColor2: data.settings.siteTitleColor2 || '#dc2626',
                            siteLogo: data.settings.siteLogo || '/logo.png'
                        })
                    }
                } catch (e) {
                    console.error(e)
                }
            }
        }
        fetchSettings()

        const handleSettingsUpdate = () => fetchSettings()
        window.addEventListener('settings-updated', handleSettingsUpdate)
        return () => window.removeEventListener('settings-updated', handleSettingsUpdate)
    }, [initialSettings])

    const socialLinks = [
        { icon: Facebook, link: footerData.socialFacebook, name: 'Facebook' },
        { icon: Instagram, link: footerData.socialInstagram, name: 'Instagram' },
        { icon: Twitter, link: footerData.socialTwitter, name: 'Twitter' },
        { icon: Linkedin, link: footerData.socialLinkedin, name: 'Linkedin' },
    ].filter(item => item.link)

    return (
        <footer className="bg-slate-900 text-slate-300">
            {/* Upper Footer: Value Props */}
            <div className="border-b border-slate-800">
                <div className="max-w-7xl mx-auto px-6 py-12">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-slate-800 rounded-2xl">
                                <Truck className="size-6 text-orange-500" />
                            </div>
                            <div>
                                <h4 className="text-white font-bold uppercase tracking-wider text-sm">Premium Shipping</h4>
                                <p className="text-xs text-slate-500 mt-1">Carefully handled delivery to your doorstep</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-slate-800 rounded-2xl">
                                <ShieldCheck className="size-6 text-orange-500" />
                            </div>
                            <div>
                                <h4 className="text-white font-bold uppercase tracking-wider text-sm">Secure Payment</h4>
                                <p className="text-xs text-slate-500 mt-1">100% protected transactions & COD</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-slate-800 rounded-2xl">
                                <Clock className="size-6 text-orange-500" />
                            </div>
                            <div>
                                <h4 className="text-white font-bold uppercase tracking-wider text-sm">24/7 Support</h4>
                                <p className="text-xs text-slate-500 mt-1">Professional assistance for your needs</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Footer Content */}
            <div className="max-w-7xl mx-auto px-6 pt-16 pb-8">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 mb-16">
                    {/* Brand Section */}
                    <div className="lg:col-span-1">
                        <Link href="/" className="flex items-center gap-2 mb-8 group">
                            <div className="relative overflow-hidden rounded-lg bg-white p-1">
                                <Image 
                                    src={siteSettings.siteLogo} 
                                    alt="Logo" 
                                    width={100} 
                                    height={50} 
                                    className="h-10 w-auto object-contain transition-transform group-hover:scale-110" 
                                    onError={(e) => { e.currentTarget.src = '/logo.png' }}
                                />
                            </div>
                            <span className="flex flex-col">
                                <span className="font-bold text-lg text-white leading-none tracking-tight">
                                    {siteSettings.siteTitlePart1}
                                </span>
                                <span className="font-bold text-lg text-orange-500 leading-none tracking-tight">
                                    {siteSettings.siteTitlePart2}
                                </span>
                            </span>
                        </Link>
                        <p className="text-sm leading-relaxed text-slate-400 mb-8">
                            {footerData.description || "Elevating your living spaces with royal aesthetics and luxury craftsmanship. Your destination for premium decor pieces."}
                        </p>
                        <div className="flex items-center gap-3">
                            {socialLinks.map((item, i) => (
                                <Link 
                                    href={item.link} 
                                    key={i} 
                                    aria-label={item.name}
                                    className="flex items-center justify-center size-10 bg-slate-800 hover:bg-orange-500 hover:text-white text-slate-400 transition-all rounded-xl shadow-lg"
                                >
                                    <item.icon size={18} />
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Columns */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 lg:col-span-3 gap-8">
                        {/* Column 1: Explore */}
                        <div>
                            <h3 className="text-white font-bold uppercase tracking-widest text-xs mb-8 flex items-center gap-2">
                                <span className="w-8 h-px bg-orange-500"></span>
                                {footerData.col1Title || "Explore"}
                            </h3>
                            <ul className="space-y-4">
                                {footerData.col1Links.length > 0 ? footerData.col1Links.map((link, i) => (
                                    <li key={i}>
                                        <Link href={link.path} className="text-sm hover:text-orange-500 transition-colors flex items-center group">
                                            <MoveRight className="size-0 group-hover:size-4 opacity-0 group-hover:opacity-100 transition-all mr-0 group-hover:mr-2" />
                                            {link.text}
                                        </Link>
                                    </li>
                                )) : (
                                    <>
                                        <li><Link href="/shop" className="text-sm hover:text-orange-500 transition-colors">Our Collection</Link></li>
                                        <li><Link href="/shop?category=antiques" className="text-sm hover:text-orange-500 transition-colors">Antiques</Link></li>
                                        <li><Link href="/shop?category=vases" className="text-sm hover:text-orange-500 transition-colors">Luxury Vases</Link></li>
                                        <li><Link href="/shop?category=sculptures" className="text-sm hover:text-orange-500 transition-colors">Sculptures</Link></li>
                                    </>
                                )}
                            </ul>
                        </div>

                        {/* Column 2: Information */}
                        <div>
                            <h3 className="text-white font-bold uppercase tracking-widest text-xs mb-8 flex items-center gap-2">
                                <span className="w-8 h-px bg-orange-500"></span>
                                {footerData.col2Title || "Information"}
                            </h3>
                            <ul className="space-y-4">
                                {footerData.col2Links.length > 0 ? footerData.col2Links.map((link, i) => (
                                    <li key={i}>
                                        <Link href={link.path} className="text-sm hover:text-orange-500 transition-colors flex items-center group">
                                            <MoveRight className="size-0 group-hover:size-4 opacity-0 group-hover:opacity-100 transition-all mr-0 group-hover:mr-2" />
                                            {link.text}
                                        </Link>
                                    </li>
                                )) : (
                                    <>
                                        <li><Link href="/about" className="text-sm hover:text-orange-500 transition-colors">About Us</Link></li>
                                        <li><Link href="/contact" className="text-sm hover:text-orange-500 transition-colors">Contact Us</Link></li>
                                        <li><Link href="/pricing" className="text-sm hover:text-orange-500 transition-colors">Shipping Policy</Link></li>
                                        <li><Link href="/register" className="text-sm hover:text-orange-500 transition-colors">Create Account</Link></li>
                                    </>
                                )}
                            </ul>
                        </div>

                        {/* Column 3: Contact */}
                        <div>
                            <h3 className="text-white font-bold uppercase tracking-widest text-xs mb-8 flex items-center gap-2">
                                <span className="w-8 h-px bg-orange-500"></span>
                                {footerData.col3Title || "Contact Us"}
                            </h3>
                            <ul className="space-y-6">
                                {footerData.contactPhone && (
                                    <li className="flex items-start gap-4">
                                        <div className="size-10 bg-slate-800 rounded-lg flex items-center justify-center shrink-0 border border-slate-700">
                                            <Phone size={16} className="text-orange-500" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Call Us</p>
                                            <Link href={`tel:${footerData.contactPhone.replace(/\s+/g, '')}`} className="text-sm text-white hover:text-orange-500 transition-colors font-medium">
                                                {footerData.contactPhone}
                                            </Link>
                                        </div>
                                    </li>
                                )}
                                {footerData.contactEmail && (
                                    <li className="flex items-start gap-4">
                                        <div className="size-10 bg-slate-800 rounded-lg flex items-center justify-center shrink-0 border border-slate-700">
                                            <Mail size={16} className="text-orange-500" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Email Us</p>
                                            <Link href={`mailto:${footerData.contactEmail}`} className="text-sm text-white hover:text-orange-500 transition-colors font-medium">
                                                {footerData.contactEmail}
                                            </Link>
                                        </div>
                                    </li>
                                )}
                                {footerData.contactAddress && (
                                    <li className="flex items-start gap-4">
                                        <div className="size-10 bg-slate-800 rounded-lg flex items-center justify-center shrink-0 border border-slate-700">
                                            <MapPin size={16} className="text-orange-500" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Find Us</p>
                                            <p className="text-sm text-white font-medium">
                                                {footerData.contactAddress}
                                            </p>
                                        </div>
                                    </li>
                                )}
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-xs text-slate-500">
                        {footerData.copyright || `© ${new Date().getFullYear()} ROYAL & LUXURY DECORE. All rights reserved.`}
                    </p>
                    <div className="flex items-center gap-6">
                        <Link href="/settings" className="text-xs text-slate-500 hover:text-white transition-colors">Privacy Policy</Link>
                        <Link href="/settings" className="text-xs text-slate-500 hover:text-white transition-colors">Terms of Service</Link>
                        <Link href="/contact" className="text-xs text-slate-500 hover:text-white transition-colors">Help Center</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;