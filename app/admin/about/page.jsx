'use client'
import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import Loading from '@/components/Loading'
import { SaveIcon, PlusIcon, TrashIcon } from 'lucide-react'

const SectionHeader = ({ title }) => (
    <h2 className="text-xl font-bold text-slate-800 border-b border-slate-100 pb-4 mb-6">{title}</h2>
)

const InputGroup = ({ label, children }) => (
    <div className="space-y-1.5">
        <label className="block text-sm font-semibold text-slate-600">{label}</label>
        {children}
    </div>
)

const StyledInput = (props) => (
    <input 
        {...props}
        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-300 transition-all placeholder:text-slate-400"
    />
)

const StyledTextarea = (props) => (
    <textarea 
        {...props}
        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-300 transition-all placeholder:text-slate-400 resize-none"
    />
)

export default function AdminAbout() {
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [about, setAbout] = useState(null)

    const fetchAbout = async () => {
        try {
            setLoading(true)
            const response = await fetch('/api/admin/about')
            if (!response.ok) {
                throw new Error('Failed to fetch about data')
            }
            const data = await response.json()
            if (data.about) {
                setAbout(data.about)
            } else {
                // Initialize with default values if API doesn't return data
                setAbout({
                    id: "default",
                    heroTitle: "About ROYAL&LUXURY DECORE",
                    heroSubtitle: "Discover the art of timeless luxury",
                    missionTitle: "Our Mission",
                    missionContent: "",
                    missionQuote: "",
                    values: [],
                    whyChooseUs: [],
                    location: "",
                    businessHours: "",
                    mapEmbedUrl: ""
                })
            }
        } catch (error) {
            console.error('Fetch about error:', error)
            // Initialize with default values on error - API should always return data now
            // but keep this as fallback for network errors
            setAbout({
                id: "default",
                heroTitle: "About ROYAL&LUXURY DECORE",
                heroSubtitle: "Discover the art of timeless luxury",
                missionTitle: "Our Mission",
                missionContent: "",
                missionQuote: "",
                values: [],
                whyChooseUs: [],
                location: "",
                businessHours: "",
                mapEmbedUrl: ""
            })
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchAbout()
    }, [])

    const handleSave = async () => {
        try {
            setSaving(true)
            const response = await fetch('/api/admin/about', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(about)
            })
            
            const data = await response.json()
            
            if (!response.ok) {
                const errorMessage = data.details || data.error || 'Failed to save settings'
                throw new Error(errorMessage)
            }
            
            toast.success('About page updated successfully')
        } catch (error) {
            console.error('Save error:', error)
            toast.error(error.message || 'Failed to save settings')
        } finally {
            setSaving(false)
        }
    }

    const handleChange = (field, value) => {
        setAbout(prev => ({ ...prev, [field]: value }))
    }

    const handleValueChange = (index, field, value) => {
        const newValues = [...about.values]
        newValues[index][field] = value
        setAbout(prev => ({ ...prev, values: newValues }))
    }

    const addValue = () => {
        setAbout(prev => ({
            ...prev,
            values: [...prev.values, { title: 'New Value', description: '', icon: 'Award' }]
        }))
    }

    const removeValue = (index) => {
        const newValues = about.values.filter((_, i) => i !== index)
        setAbout(prev => ({ ...prev, values: newValues }))
    }

    const handleWhyChooseUsChange = (index, field, value) => {
        const newItems = [...about.whyChooseUs]
        newItems[index][field] = value
        setAbout(prev => ({ ...prev, whyChooseUs: newItems }))
    }

    const addWhyChooseUs = () => {
        setAbout(prev => ({
            ...prev,
            whyChooseUs: [...prev.whyChooseUs, { title: 'New Feature', description: '' }]
        }))
    }

    const removeWhyChooseUs = (index) => {
        const newItems = about.whyChooseUs.filter((_, i) => i !== index)
        setAbout(prev => ({ ...prev, whyChooseUs: newItems }))
    }

    if (loading) return <Loading />
    
    if (!about) {
        return (
            <div className="max-w-6xl mx-auto pb-20 px-4">
                <div className="text-center py-20">
                    <p className="text-slate-500">Failed to load about page settings. Please refresh the page.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-6xl mx-auto pb-20 px-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">About Page Management</h1>
                    <p className="text-slate-500 mt-2 text-lg">Customize your website's about page content</p>
                </div>
                <button 
                    onClick={handleSave}
                    disabled={saving}
                    className="px-8 py-3 bg-slate-900 text-white font-medium rounded-xl hover:bg-slate-800 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                    {saving ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <SaveIcon size={20} />}
                    Save Changes
                </button>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                {/* Hero Section */}
                <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200/60 p-8 space-y-6">
                    <SectionHeader title="Hero Section" />
                    <InputGroup label="Hero Title">
                        <StyledInput
                            type="text"
                            value={about.heroTitle}
                            onChange={(e) => handleChange('heroTitle', e.target.value)}
                            placeholder="About ROYAL&LUXURY DECORE"
                        />
                    </InputGroup>
                    <InputGroup label="Hero Subtitle">
                        <StyledInput
                            type="text"
                            value={about.heroSubtitle}
                            onChange={(e) => handleChange('heroSubtitle', e.target.value)}
                            placeholder="Discover the art of timeless luxury"
                        />
                    </InputGroup>
                </div>

                {/* Mission Section */}
                <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200/60 p-8 space-y-6">
                    <SectionHeader title="Mission Section" />
                    <InputGroup label="Mission Title">
                        <StyledInput
                            type="text"
                            value={about.missionTitle || ''}
                            onChange={(e) => handleChange('missionTitle', e.target.value)}
                            placeholder="Our Mission"
                        />
                    </InputGroup>
                    <InputGroup label="Mission Content">
                        <StyledTextarea
                            value={about.missionContent}
                            onChange={(e) => handleChange('missionContent', e.target.value)}
                            rows={4}
                            placeholder="Enter mission content..."
                        />
                    </InputGroup>
                    <InputGroup label="Mission Quote">
                        <StyledTextarea
                            value={about.missionQuote}
                            onChange={(e) => handleChange('missionQuote', e.target.value)}
                            rows={2}
                            placeholder="Enter inspirational quote..."
                        />
                    </InputGroup>
                </div>

                {/* Values Section */}
                <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200/60 p-8 space-y-6">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-2">
                        <h2 className="text-xl font-bold text-slate-800">Values Section</h2>
                        <button 
                            onClick={addValue} 
                            className="text-sm font-medium text-blue-600 flex items-center gap-1.5 hover:text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
                        >
                            <PlusIcon size={16} /> Add Value
                        </button>
                    </div>
                    
                    <div className="space-y-4">
                        {about.values.map((value, index) => (
                            <div key={index} className="flex gap-3 items-start group p-4 bg-slate-50 rounded-lg border border-slate-200">
                                <div className="grid grid-cols-1 gap-3 flex-1">
                                    <StyledInput
                                        type="text"
                                        value={value.title || ''}
                                        onChange={(e) => handleValueChange(index, 'title', e.target.value)}
                                        placeholder="Value Title"
                                    />
                                    <StyledTextarea
                                        value={value.description || ''}
                                        onChange={(e) => handleValueChange(index, 'description', e.target.value)}
                                        rows={2}
                                        placeholder="Value Description"
                                    />
                                    <StyledInput
                                        type="text"
                                        value={value.icon || ''}
                                        onChange={(e) => handleValueChange(index, 'icon', e.target.value)}
                                        placeholder="Icon Name (e.g., Award, Heart, Users)"
                                    />
                                </div>
                                <button 
                                    onClick={() => removeValue(index)} 
                                    className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2.5 rounded-lg transition-all"
                                    title="Remove value"
                                >
                                    <TrashIcon size={18} />
                                </button>
                            </div>
                        ))}
                        {about.values.length === 0 && (
                            <p className="text-center text-slate-400 py-8 bg-slate-50/50 rounded-xl border-dashed border-2 border-slate-200">No values added yet</p>
                        )}
                    </div>
                </div>

                {/* Why Choose Us Section */}
                <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200/60 p-8 space-y-6">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-2">
                        <h2 className="text-xl font-bold text-slate-800">Why Choose Us Section</h2>
                        <button 
                            onClick={addWhyChooseUs} 
                            className="text-sm font-medium text-blue-600 flex items-center gap-1.5 hover:text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
                        >
                            <PlusIcon size={16} /> Add Feature
                        </button>
                    </div>
                    
                    <div className="space-y-4">
                        {about.whyChooseUs.map((item, index) => (
                            <div key={index} className="flex gap-3 items-start group p-4 bg-slate-50 rounded-lg border border-slate-200">
                                <div className="grid grid-cols-1 gap-3 flex-1">
                                    <StyledInput
                                        type="text"
                                        value={item.title || ''}
                                        onChange={(e) => handleWhyChooseUsChange(index, 'title', e.target.value)}
                                        placeholder="Feature Title"
                                    />
                                    <StyledTextarea
                                        value={item.description || ''}
                                        onChange={(e) => handleWhyChooseUsChange(index, 'description', e.target.value)}
                                        rows={2}
                                        placeholder="Feature Description"
                                    />
                                </div>
                                <button 
                                    onClick={() => removeWhyChooseUs(index)} 
                                    className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2.5 rounded-lg transition-all"
                                    title="Remove feature"
                                >
                                    <TrashIcon size={18} />
                                </button>
                            </div>
                        ))}
                        {about.whyChooseUs.length === 0 && (
                            <p className="text-center text-slate-400 py-8 bg-slate-50/50 rounded-xl border-dashed border-2 border-slate-200">No features added yet</p>
                        )}
                    </div>
                </div>

                {/* Location & Business Info */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-8 space-y-6">
                    <SectionHeader title="Location Information" />
                    <InputGroup label="Location">
                        <StyledInput
                            type="text"
                            value={about.location || ''}
                            onChange={(e) => handleChange('location', e.target.value)}
                            placeholder="MOI mall F11 Markz 1st Floor Near by EQUATOR"
                        />
                    </InputGroup>
                    <InputGroup label="Business Hours">
                        <StyledInput
                            type="text"
                            value={about.businessHours || ''}
                            onChange={(e) => handleChange('businessHours', e.target.value)}
                            placeholder="11:00 AM to 11:00 PM (Daily)"
                        />
                    </InputGroup>
                </div>

                {/* Map Embed */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-8 space-y-6">
                    <SectionHeader title="Map Embed" />
                    <InputGroup label="Google Maps Embed URL">
                        <StyledTextarea
                            value={about.mapEmbedUrl || ''}
                            onChange={(e) => handleChange('mapEmbedUrl', e.target.value)}
                            rows={3}
                            placeholder="https://www.google.com/maps/embed?pb=..."
                        />
                    </InputGroup>
                </div>
            </div>
        </div>
    )
}

