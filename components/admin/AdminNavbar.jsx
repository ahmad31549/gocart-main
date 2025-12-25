'use client'
import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { CodeIcon, ChevronDownIcon, BrainCircuitIcon, GlobeIcon, PhoneIcon } from "lucide-react"

const AdminNavbar = () => {
    const [showDevInfo, setShowDevInfo] = useState(false)
    const [siteSettings, setSiteSettings] = useState({
        siteTitlePart1: 'ROYAL&LUXURY',
        siteTitlePart2: 'DECORE',
        siteTitleColor1: '#1e293b',
        siteTitleColor2: '#dc2626',
        siteLogo: '/logo.png'
    })

    useEffect(() => {
        const fetchSettings = async () => {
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
            } catch (error) {
                console.error('Failed to load site settings', error)
            }
        }

        fetchSettings()
        window.addEventListener('settings-updated', fetchSettings)
        return () => window.removeEventListener('settings-updated', fetchSettings)
    }, [])

    return (
        <div className="flex items-center justify-between px-12 py-3 border-b border-slate-200 transition-all bg-white">
            <Link href="/" className="relative flex items-center gap-2">
                <Image
                    src={siteSettings.siteLogo}
                    alt={`${siteSettings.siteTitlePart1} ${siteSettings.siteTitlePart2}`}
                    width={120}
                    height={48}
                    className="w-auto h-12 object-contain"
                    onError={(e) => { e.currentTarget.src = '/logo.png' }}
                    priority
                />
                <span className="flex items-center gap-1">
                    <span
                        className="font-semibold text-lg uppercase tracking-wide whitespace-nowrap"
                        style={{ color: siteSettings.siteTitleColor1 }}
                    >
                        {siteSettings.siteTitlePart1}
                    </span>
                    <span
                        className="font-semibold text-lg uppercase tracking-wide whitespace-nowrap"
                        style={{ color: siteSettings.siteTitleColor2 }}
                    >
                        {siteSettings.siteTitlePart2}
                    </span>
                </span>
                <span className="absolute -top-1 -right-6 px-3 py-0.5 rounded-full text-xs font-semibold text-white bg-slate-800">
                    Admin
                </span>
            </Link>
                <div className="relative z-50">
                    <button
                        onClick={() => setShowDevInfo(!showDevInfo)}
                        onBlur={() => setTimeout(() => setShowDevInfo(false), 200)}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-all border border-slate-200 group"
                    >
                        <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                            <CodeIcon size={16} />
                        </div>
                        <div className="flex flex-col items-start mr-2">
                            <span className="text-xs text-slate-500 font-medium">Developed By</span>
                            <span className="text-sm font-bold text-slate-800 leading-none">Mr. Ahmad & Team</span>
                        </div>
                        <ChevronDownIcon size={16} className={`text-slate-400 transition-transform duration-300 ${showDevInfo ? 'rotate-180' : ''}`} />
                    </button>

                    {showDevInfo && (
                        <div className="absolute right-0 top-full mt-3 w-96 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden transform origin-top-right animate-in fade-in zoom-in-95 duration-200">
                           <div className="bg-slate-900 p-5 text-white relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-3 opacity-10">
                                    <BrainCircuitIcon size={100} />
                                </div>
                                <h3 className="text-lg font-bold flex items-center gap-2 relative z-10">
                                    <GlobeIcon size={18} className="text-blue-400" />
                                    International Dev Team
                                </h3>
                                <p className="text-slate-400 text-sm mt-1 relative z-10">Premium Software Solutions</p>
                           </div>
                           
                           <div className="p-5 space-y-4">
                                <div className="space-y-3">
                                    <div className="flex items-start gap-4">
                                        <div className="p-2 bg-blue-50 rounded-lg text-blue-600 shrink-0">
                                            <CodeIcon size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-slate-900">Mr. Ahmad & Izhar Ul Haq</h4>
                                            <p className="text-sm text-slate-600 mt-1">Full-stack developers capable of building projects for all industries and companies.</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-start gap-4">
                                        <div className="p-2 bg-purple-50 rounded-lg text-purple-600 shrink-0">
                                            <BrainCircuitIcon size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-slate-900">AI & Marketing Experts</h4>
                                            <p className="text-sm text-slate-600 mt-1">Specialized in AI Models, AI Projects, and comprehensive Marketing campaigns.</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="h-px bg-slate-100 w-full" />

                                <div>
                                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Contact Information</h5>
                                    <div className="grid grid-cols-1 gap-2">
                                        <a href="tel:03154954916" className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg transition-colors group/link">
                                            <PhoneIcon size={16} className="text-slate-400 group-hover/link:text-blue-600 transition-colors" />
                                            <span className="text-slate-700 font-medium text-sm">0315-4954916</span>
                                        </a>
                                        <a href="tel:03425304916" className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg transition-colors group/link">
                                            <PhoneIcon size={16} className="text-slate-400 group-hover/link:text-blue-600 transition-colors" />
                                            <span className="text-slate-700 font-medium text-sm">0342-5304916</span>
                                        </a>
                                        <a href="tel:03166629133" className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg transition-colors group/link">
                                            <PhoneIcon size={16} className="text-slate-400 group-hover/link:text-blue-600 transition-colors" />
                                            <span className="text-slate-700 font-medium text-sm">0316-6629133 <span className="text-xs text-slate-400 font-normal ml-1">(Izhar)</span></span>
                                        </a>
                                    </div>
                                </div>

                                <div className="bg-slate-50 rounded-xl p-3 text-center">
                                    <p className="text-xs text-slate-500 font-medium">Available for International Projects</p>
                                </div>
                           </div>
                        </div>
                    )}
                </div>
        </div>
    )
}

export default AdminNavbar