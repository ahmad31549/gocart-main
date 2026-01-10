'use client'
import { useEffect, useState } from "react"
import { SaveIcon, ImageIcon, TrashIcon } from "lucide-react"
import toast from "react-hot-toast"
import Loading from "@/components/Loading"

export default function AdminSettings() {
    const [loading, setLoading] = useState(true)
    const [websiteSettings, setWebsiteSettings] = useState({
        siteTitle: '',
        siteTitlePart1: 'ROYAL&LUXURY',
        siteTitlePart2: 'DECORE',
        siteLogo: '',
        siteFavicon: '/favicon.ico',
        siteTitleColor1: '#1e293b', // default slate-800
        siteTitleColor2: '#dc2626', // default red-600
        metaTitle: '',
        metaDescription: ''
    })


    const fetchSettings = async () => {
        try {
            const response = await fetch('/api/admin/settings')
            const data = await response.json()
            if (data.settings) {
                setWebsiteSettings({
                    siteTitle: data.settings.siteTitle || '',
                    siteTitlePart1: data.settings.siteTitlePart1 || 'ROYAL&LUXURY',
                    siteTitlePart2: data.settings.siteTitlePart2 || 'DECORE',
                    siteLogo: data.settings.siteLogo || '',
                    siteTitleColor1: data.settings.siteTitleColor1 || '#1e293b',
                    siteTitleColor2: data.settings.siteTitleColor2 || '#dc2626',
                    siteFavicon: data.settings.siteFavicon || '/favicon.ico',
                    metaTitle: data.settings.metaTitle || '',
                    metaDescription: data.settings.metaDescription || ''
                })
            }
        } catch (error) {
            console.error(error)
            toast.error("Failed to load settings")
        }
        setLoading(false)
    }

    const handleSave = async (e) => {
        e.preventDefault()
        try {
            const response = await fetch('/api/admin/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(websiteSettings)
            })
            
            if (response.ok) {
                toast.success('Website settings saved successfully')
                // Force a reload or event dispatch to update other components if needed
                window.dispatchEvent(new Event('settings-updated'))
            } else {
                toast.error('Failed to save settings')
            }
        } catch (error) {
            toast.error('Failed to save settings')
        }
    }

    const handleLogoUpload = async (e) => {
        const file = e.target.files[0]
        if (!file) return

        const formData = new FormData()
        formData.append('image', file)

        try {
            const promise = fetch('/api/upload', {
                method: 'POST',
                body: formData
            })

            toast.promise(promise, {
                loading: 'Uploading logo...',
                success: 'Logo uploaded',
                error: 'Upload failed'
            })

            const response = await promise
            const data = await response.json()
            
            if (data.success) {
                setWebsiteSettings(prev => ({ ...prev, siteLogo: data.imageUrl }))
            }
        } catch (error) {
            console.error(error)
        }
    }

    const handleFaviconUpload = async (e) => {
        const file = e.target.files[0]
        if (!file) return

        const formData = new FormData()
        formData.append('image', file)

        try {
            const promise = fetch('/api/upload', {
                method: 'POST',
                body: formData
            })

            toast.promise(promise, {
                loading: 'Uploading favicon...',
                success: 'Favicon uploaded',
                error: 'Upload failed'
            })

            const response = await promise
            const data = await response.json()
            
            if (data.success) {
                setWebsiteSettings(prev => ({ ...prev, siteFavicon: data.imageUrl }))
            }
        } catch (error) {
            console.error(error)
        }
    }



    useEffect(() => {
        fetchSettings()
    }, [])

    if (loading) return <Loading />

    return (
        <div className="text-slate-500 mb-40">
            <h1 className="text-2xl mb-6">Website <span className="text-slate-800 font-medium">Settings</span></h1>

            <form onSubmit={handleSave} className="max-w-2xl space-y-6 mb-8">
                {/* General Settings */}
                <div className="bg-white border border-slate-200 rounded-lg p-6">
                    <h2 className="text-xl font-semibold mb-4">General Settings</h2>
                    
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Site Title - Part 1</label>
                                <input
                                    type="text"
                                    value={websiteSettings.siteTitlePart1}
                                    onChange={(e) => setWebsiteSettings({ ...websiteSettings, siteTitlePart1: e.target.value })}
                                    placeholder="ROYAL&LUXURY"
                                    className="w-full p-2 border border-slate-200 rounded-md"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Site Title - Part 2</label>
                                <input
                                    type="text"
                                    value={websiteSettings.siteTitlePart2}
                                    onChange={(e) => setWebsiteSettings({ ...websiteSettings, siteTitlePart2: e.target.value })}
                                    placeholder="DECORE"
                                    className="w-full p-2 border border-slate-200 rounded-md"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Site Title Preview</label>
                            <div className="p-4 border border-slate-200 rounded-md bg-slate-50 text-center">
                                <span 
                                    className="font-semibold text-xl uppercase tracking-wide"
                                    style={{ color: websiteSettings.siteTitleColor1 }}
                                >
                                    {websiteSettings.siteTitlePart1}
                                </span>
                                <span className="mx-1"></span>
                                <span 
                                    className="font-semibold text-xl uppercase tracking-wide"
                                    style={{ color: websiteSettings.siteTitleColor2 }}
                                >
                                    {websiteSettings.siteTitlePart2}
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Part 1 Color</label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="color"
                                        value={websiteSettings.siteTitleColor1}
                                        onChange={(e) => setWebsiteSettings({ ...websiteSettings, siteTitleColor1: e.target.value })}
                                        className="w-12 h-10 border border-slate-200 rounded cursor-pointer"
                                    />
                                    <input
                                        type="text"
                                        value={websiteSettings.siteTitleColor1}
                                        onChange={(e) => setWebsiteSettings({ ...websiteSettings, siteTitleColor1: e.target.value })}
                                        placeholder="#1e293b"
                                        className="flex-1 p-2 border border-slate-200 rounded-md font-mono text-sm"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Part 2 Color</label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="color"
                                        value={websiteSettings.siteTitleColor2}
                                        onChange={(e) => setWebsiteSettings({ ...websiteSettings, siteTitleColor2: e.target.value })}
                                        className="w-12 h-10 border border-slate-200 rounded cursor-pointer"
                                    />
                                    <input
                                        type="text"
                                        value={websiteSettings.siteTitleColor2}
                                        onChange={(e) => setWebsiteSettings({ ...websiteSettings, siteTitleColor2: e.target.value })}
                                        placeholder="#dc2626"
                                        className="flex-1 p-2 border border-slate-200 rounded-md font-mono text-sm"
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Site Logo</label>
                            <div className="flex items-center gap-4">
                                {websiteSettings.siteLogo ? (
                                    <div className="flex flex-col items-center gap-2">
                                         <div className="relative">
                                             <img src={websiteSettings.siteLogo} alt="Logo" className="w-24 h-24 object-contain border border-slate-200 rounded bg-slate-50 shadow-sm" />
                                         </div>
                                         <button 
                                            type="button"
                                            onClick={() => setWebsiteSettings({...websiteSettings, siteLogo: ''})}
                                            className="text-xs text-red-600 hover:text-red-700 font-medium flex items-center gap-1 bg-red-50 px-2 py-1 rounded border border-red-100 transition"
                                         >
                                            <TrashIcon size={12} />
                                            Remove Logo
                                         </button>
                                    </div>
                                ) : (
                                    <div className="w-24 h-24 border border-dashed border-slate-300 rounded flex items-center justify-center text-slate-400 bg-slate-50">
                                        <ImageIcon size={24} />
                                    </div>
                                )}
                                <div>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleLogoUpload}
                                        className="w-full text-sm text-slate-500
                                            file:mr-4 file:py-2 file:px-4
                                            file:rounded-full file:border-0
                                            file:text-sm file:font-semibold
                                            file:bg-violet-50 file:text-violet-700
                                            hover:file:bg-violet-100
                                        "
                                    />
                                    <p className="text-xs text-slate-400 mt-1">Recommended: PNG or JPG, max 2MB</p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Favicon (browser tab icon)</label>
                            <div className="flex items-center gap-4">
                                <div className="relative group">
                                    <div className="w-12 h-12 rounded border border-slate-200 bg-white flex items-center justify-center overflow-hidden">
                                        {websiteSettings.siteFavicon ? (
                                            <img src={websiteSettings.siteFavicon} alt="Favicon" className="w-full h-full object-contain" />
                                        ) : (
                                            <ImageIcon size={20} className="text-slate-300" />
                                        )}
                                    </div>
                                    {websiteSettings.siteFavicon && (
                                        <button 
                                            type="button"
                                            onClick={() => setWebsiteSettings({...websiteSettings, siteFavicon: '/favicon.ico'})}
                                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                                        >
                                            <TrashIcon size={12} />
                                        </button>
                                    )}
                                </div>
                                <div>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFaviconUpload}
                                        className="w-full text-sm text-slate-500
                                            file:mr-4 file:py-2 file:px-4
                                            file:rounded-full file:border-0
                                            file:text-sm file:font-semibold
                                            file:bg-emerald-50 file:text-emerald-700
                                            hover:file:bg-emerald-100
                                        "
                                    />
                                    <p className="text-xs text-slate-400 mt-1">Recommended: square PNG/ICO, 48x48 or 64x64, max 1MB</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* SEO Settings */}
                <div className="bg-white border border-slate-200 rounded-lg p-6">
                    <h2 className="text-xl font-semibold mb-4">SEO Settings</h2>
                    
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Meta Title</label>
                            <input
                                type="text"
                                value={websiteSettings.metaTitle}
                                onChange={(e) => setWebsiteSettings({ ...websiteSettings, metaTitle: e.target.value })}
                                placeholder="SEO title for search engines"
                                className="w-full p-2 border border-slate-200 rounded-md"
                            />
                            <p className="text-xs text-slate-400 mt-1">Recommended: 50-60 characters</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Meta Description</label>
                            <textarea
                                value={websiteSettings.metaDescription}
                                onChange={(e) => setWebsiteSettings({ ...websiteSettings, metaDescription: e.target.value })}
                                placeholder="SEO description for search engines"
                                rows="3"
                                className="w-full p-2 border border-slate-200 rounded-md"
                            />
                            <p className="text-xs text-slate-400 mt-1">Recommended: 150-160 characters</p>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end">
                    <button
                        type="submit"
                        className="flex items-center gap-2 bg-slate-700 text-white px-6 py-2 rounded-lg hover:bg-slate-800 transition"
                    >
                        <SaveIcon size={18} />
                        Save Settings
                    </button>
                </div>
            </form>


        </div>
    )
}


