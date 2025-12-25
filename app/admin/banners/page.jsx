'use client'
import { useEffect, useState, useRef } from "react"
import { 
    ImageIcon, SaveIcon, UploadCloudIcon, CheckCircleIcon, 
    PaletteIcon, TypeIcon, LinkIcon, LayoutIcon 
} from "lucide-react"
import toast from "react-hot-toast"
import Loading from "@/components/Loading"
import Image from "next/image"

export default function AdminBanners() {
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('main')
    const [saving, setSaving] = useState(false)
    
    // Store data for all banners
    const [banners, setBanners] = useState({
        'main': {
            title: "ROYAL & LUXURY DECOR",
            subtitle: "Timeless Elegance",
            description: "Transform Your Home with Exquisite Handcrafted Pieces",
            price: "Starting PKR 15,000",
            buttonText: "EXPLORE COLLECTION",
            buttonLink: "/shop",
            image: "/uploads/banners/banner_main.png",
            bgColor: "#7c2d12", // brown-900 - Rich burgundy/brown
            textColor: "#fef3c7", // amber-100 - Soft gold
            isActive: true
        },
        'side-top': {
            title: "Antique Vases",
            subtitle: "Heritage Collection",
            description: "Handpicked ceramic masterpieces from around the world",
            price: "",
            buttonText: "View Collection",
            buttonLink: "/shop?category=vases",
            image: "/uploads/banners/banner_side_top.png",
            bgColor: "#78350f", // amber-900 - Deep gold
            textColor: "#fffbeb", // amber-50 - Light cream
            isActive: true
        },
        'side-bottom': {
            title: "Oil Paintings",
            subtitle: "Exclusive Gallery",
            description: "Original handmade artwork for distinguished spaces",
            price: "Limited Edition",
            buttonText: "Discover Art",
            buttonLink: "/shop?category=paintings",
            image: "/uploads/banners/banner_side_bottom.png",
            bgColor: "#1e1b4b", // indigo-950 - Deep royal blue
            textColor: "#fef3c7", // amber-100 - Soft gold
            isActive: true
        }
    })

    // Separate state for files to upload
    const [bannerFiles, setBannerFiles] = useState({
        'main': null,
        'side-top': null,
        'side-bottom': null
    })

    const [previews, setPreviews] = useState({
        'main': null,
        'side-top': null,
        'side-bottom': null
    })

    const fileInputRef = useRef(null)

    const LOCATIONS = [
        { id: 'main', label: 'Main Hero Banner', color: 'bg-green-100 text-green-700' },
        { id: 'side-top', label: 'Side Top Banner', color: 'bg-orange-100 text-orange-700' },
        { id: 'side-bottom', label: 'Side Bottom Banner', color: 'bg-blue-100 text-blue-700' }
    ]

    const fetchBanners = async () => {
        try {
            setLoading(true)
            const response = await fetch('/api/admin/banners')
            const data = await response.json()
            
            if (response.ok && data.banners) {
                const newBanners = { ...banners }
                data.banners.forEach(banner => {
                    if (newBanners[banner.location]) {
                        newBanners[banner.location] = {
                            ...newBanners[banner.location],
                            ...banner
                        }
                    }
                })
                setBanners(newBanners)
            }
        } catch (error) {
            console.error('Fetch banners error:', error)
            toast.error('Failed to load banners')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchBanners()
    }, [])

    const handleInputChange = (field, value) => {
        setBanners(prev => ({
            ...prev,
            [activeTab]: {
                ...prev[activeTab],
                [field]: value
            }
        }))
    }

    const handleImageChange = (e) => {
        const file = e.target.files[0]
        if (!file) return

        if (!file.type.startsWith('image/')) {
            toast.error('Please select an image file')
            return
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image size must be less than 5MB')
            return
        }

        // Create preview
        const previewUrl = URL.createObjectURL(file)
        setPreviews(prev => ({
            ...prev,
            [activeTab]: previewUrl
        }))

        // Store file for upload
        setBannerFiles(prev => ({
            ...prev,
            [activeTab]: file
        }))
    }

    const handleSave = async () => {
        try {
            setSaving(true)
            
            const currentBanner = banners[activeTab]
            const currentFile = bannerFiles[activeTab]

            const formData = new FormData()
            formData.append('location', activeTab)
            formData.append('title', currentBanner.title || '')
            formData.append('subtitle', currentBanner.subtitle || '')
            formData.append('description', currentBanner.description || '')
            formData.append('price', currentBanner.price || '')
            formData.append('buttonText', currentBanner.buttonText || '')
            formData.append('buttonLink', currentBanner.buttonLink || '')
            formData.append('bgColor', currentBanner.bgColor || '')
            formData.append('textColor', currentBanner.textColor || '')
            formData.append('isActive', currentBanner.isActive)

            if (currentFile) {
                formData.append('image', currentFile)
            } else if (currentBanner.image) {
                formData.append('image', currentBanner.image)
            } else {
                 toast.error('Please upload an image for the banner')
                 setSaving(false)
                 return
            }

            const response = await fetch('/api/admin/banners', {
                method: 'POST',
                body: formData
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to save banner')
            }

            // Update local state with full saved data
            if (data.banner) {
                 setBanners(prev => ({
                    ...prev,
                    [activeTab]: {
                        ...prev[activeTab],
                        ...data.banner
                    }
                 }))
            }

            toast.success(`${LOCATIONS.find(l => l.id === activeTab)?.label} saved successfully`)
            
        } catch (error) {
            console.error('Save error:', error)
            toast.error(error.message)
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <Loading />

    const currentBanner = banners[activeTab]
    const currentPreview = previews[activeTab] || currentBanner.image

    return (
        <div className="max-w-5xl mx-auto pb-20">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Banner Management</h1>
                    <p className="text-slate-600">Customize your homepage banners</p>
                </div>
                <button 
                    onClick={handleSave}
                    disabled={saving}
                    className="px-6 py-2.5 bg-slate-900 text-white font-medium rounded-xl hover:bg-slate-800 transition shadow-lg flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <SaveIcon size={18} />}
                    Save Changes
                </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
                {LOCATIONS.map(location => (
                    <button
                        key={location.id}
                        onClick={() => setActiveTab(location.id)}
                        className={`
                            px-5 py-3 rounded-xl font-medium whitespace-nowrap transition flex items-center gap-2
                            ${activeTab === location.id 
                                ? 'bg-slate-900 text-white shadow-md ring-2 ring-slate-900 ring-offset-2' 
                                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'}
                        `}
                    >
                        <LayoutIcon size={18} />
                        {location.label}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                <div className="lg:col-span-2 space-y-6">
                    {/* Content Section */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <h2 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
                            <TypeIcon size={20} className="text-slate-400" />
                            Content
                        </h2>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                                <input
                                    type="text"
                                    value={currentBanner.title}
                                    onChange={(e) => handleInputChange('title', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition"
                                    placeholder="Enter banner title"
                                />
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Subtitle / Tag</label>
                                    <input
                                        type="text"
                                        value={currentBanner.subtitle}
                                        onChange={(e) => handleInputChange('subtitle', e.target.value)}
                                        className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition"
                                        placeholder="e.g. Starts from"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Price / Highlight</label>
                                    <input
                                        type="text"
                                        value={currentBanner.price}
                                        onChange={(e) => handleInputChange('price', e.target.value)}
                                        className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition"
                                        placeholder="e.g. $99.99"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Description / Badge Text</label>
                                <textarea
                                    value={currentBanner.description}
                                    onChange={(e) => handleInputChange('description', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition min-h-[80px]"
                                    placeholder="Additional text or badge content"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Action Section */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <h2 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
                            <LinkIcon size={20} className="text-slate-400" />
                            Call to Action
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Button Text</label>
                                <input
                                    type="text"
                                    value={currentBanner.buttonText}
                                    onChange={(e) => handleInputChange('buttonText', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition"
                                    placeholder="e.g. Shop Now"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Button Link</label>
                                <input
                                    type="text"
                                    value={currentBanner.buttonLink}
                                    onChange={(e) => handleInputChange('buttonLink', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition"
                                    placeholder="e.g. /category/new"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    {/* Visuals Section */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <h2 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
                            <PaletteIcon size={20} className="text-slate-400" />
                            Visuals
                        </h2>
                        
                        <div className="space-y-6">
                            {/* Color Pickers */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Background Color</label>
                                <div className="flex items-center gap-3">
                                    <input
                                        type="color"
                                        value={currentBanner.bgColor}
                                        onChange={(e) => handleInputChange('bgColor', e.target.value)}
                                        className="h-10 w-20 p-1 rounded border border-slate-300 cursor-pointer"
                                    />
                                    <input
                                        type="text"
                                        value={currentBanner.bgColor}
                                        onChange={(e) => handleInputChange('bgColor', e.target.value)}
                                        className="flex-1 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-mono uppercase"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Text Color</label>
                                <div className="flex items-center gap-3">
                                    <input
                                        type="color"
                                        value={currentBanner.textColor}
                                        onChange={(e) => handleInputChange('textColor', e.target.value)}
                                        className="h-10 w-20 p-1 rounded border border-slate-300 cursor-pointer"
                                    />
                                    <input
                                        type="text"
                                        value={currentBanner.textColor}
                                        onChange={(e) => handleInputChange('textColor', e.target.value)}
                                        className="flex-1 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-mono uppercase"
                                    />
                                </div>
                            </div>

                            {/* Image Upload */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Banner Image</label>
                                <div 
                                    className="relative aspect-video rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 overflow-hidden group cursor-pointer hover:bg-slate-100 transition"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    {currentPreview ? (
                                        <>
                                            <img src={currentPreview} alt="Banner Preview" className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                                                <div className="bg-white/90 p-2 rounded-full shadow-lg">
                                                    <UploadCloudIcon className="text-slate-700" size={24} />
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center h-full text-slate-400">
                                            <ImageIcon size={40} className="mb-2" />
                                            <span className="text-sm font-medium">Click to upload</span>
                                        </div>
                                    )}
                                </div>
                                <input 
                                    type="file" 
                                    ref={fileInputRef} 
                                    className="hidden" 
                                    accept="image/*"
                                    onChange={handleImageChange}
                                />
                                <p className="text-xs text-slate-500 mt-2">Recommended: WxH depends on loc</p>
                            </div>
                        </div>
                    </div>

                    {/* Preview Info */}
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                        <div className="flex items-start gap-3">
                            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg shrink-0">
                                <LayoutIcon size={18} />
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-blue-900 mb-1">About {LOCATIONS.find(l => l.id === activeTab)?.label}</h4>
                                <p className="text-xs text-blue-700 leading-relaxed">
                                    This banner appears on the homepage. Make sure to use high-quality images and clear text for best engagement.
                                </p>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}
