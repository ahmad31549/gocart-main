'use client'
import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import Loading from '@/components/Loading'
import { SaveIcon } from 'lucide-react'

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

export default function AdminContact() {
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [contact, setContact] = useState(null)

    const fetchContact = async () => {
        try {
            setLoading(true)
            const response = await fetch('/api/admin/contact')
            if (!response.ok) {
                throw new Error('Failed to fetch contact data')
            }
            const data = await response.json()
            if (data.contact) {
                setContact(data.contact)
            } else {
                // Initialize with default values if API doesn't return data
                setContact({
                    id: "default",
                    heroTitle: "Contact Us",
                    heroSubtitle: "We'd love to hear from you. Get in touch with our team.",
                    address: "",
                    phone: "",
                    email: "",
                    businessHours: "",
                    mapEmbedUrl: ""
                })
            }
        } catch (error) {
            console.error('Fetch contact error:', error)
            // Initialize with default values on error - API should always return data now
            // but keep this as fallback for network errors
            setContact({
                id: "default",
                heroTitle: "Contact Us",
                heroSubtitle: "We'd love to hear from you. Get in touch with our team.",
                address: "",
                phone: "",
                email: "",
                businessHours: "",
                mapEmbedUrl: ""
            })
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchContact()
    }, [])

    const handleSave = async () => {
        try {
            setSaving(true)
            const response = await fetch('/api/admin/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(contact)
            })
            
            const data = await response.json()
            
            if (!response.ok) {
                const errorMessage = data.details || data.error || 'Failed to save settings'
                throw new Error(errorMessage)
            }
            
            toast.success('Contact page updated successfully')
        } catch (error) {
            console.error('Save error:', error)
            toast.error(error.message || 'Failed to save settings')
        } finally {
            setSaving(false)
        }
    }

    const handleChange = (field, value) => {
        setContact(prev => ({ ...prev, [field]: value }))
    }

    if (loading) return <Loading />
    
    if (!contact) {
        return (
            <div className="max-w-6xl mx-auto pb-20 px-4">
                <div className="text-center py-20">
                    <p className="text-slate-500">Failed to load contact page settings. Please refresh the page.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-6xl mx-auto pb-20 px-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Contact Page Management</h1>
                    <p className="text-slate-500 mt-2 text-lg">Customize your website's contact page content</p>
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
                            value={contact.heroTitle}
                            onChange={(e) => handleChange('heroTitle', e.target.value)}
                            placeholder="Contact Us"
                        />
                    </InputGroup>
                    <InputGroup label="Hero Subtitle">
                        <StyledInput
                            type="text"
                            value={contact.heroSubtitle}
                            onChange={(e) => handleChange('heroSubtitle', e.target.value)}
                            placeholder="We'd love to hear from you. Get in touch with our team."
                        />
                    </InputGroup>
                </div>

                {/* Contact Information */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-8 space-y-6">
                    <SectionHeader title="Contact Information" />
                    <InputGroup label="Address">
                        <StyledTextarea
                            value={contact.address || ''}
                            onChange={(e) => handleChange('address', e.target.value)}
                            rows={3}
                            placeholder="MOI mall F11 Markz 1st Floor Near by EQUATOR"
                        />
                    </InputGroup>
                    <InputGroup label="Phone Number">
                        <StyledInput
                            type="text"
                            value={contact.phone || ''}
                            onChange={(e) => handleChange('phone', e.target.value)}
                            placeholder="+92 333 0542007"
                        />
                    </InputGroup>
                    <InputGroup label="Email Address">
                        <StyledInput
                            type="email"
                            value={contact.email || ''}
                            onChange={(e) => handleChange('email', e.target.value)}
                            placeholder="royalluxurydecor25@gmail.com"
                        />
                    </InputGroup>
                    <InputGroup label="Business Hours">
                        <StyledTextarea
                            value={contact.businessHours || ''}
                            onChange={(e) => handleChange('businessHours', e.target.value)}
                            rows={3}
                            placeholder="Monday - Sunday&#10;11:00 AM - 11:00 PM"
                        />
                    </InputGroup>
                </div>

                {/* Map Embed */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-8 space-y-6">
                    <SectionHeader title="Map Embed" />
                    <InputGroup label="Google Maps Embed URL">
                        <StyledTextarea
                            value={contact.mapEmbedUrl || ''}
                            onChange={(e) => handleChange('mapEmbedUrl', e.target.value)}
                            rows={6}
                            placeholder="https://www.google.com/maps/embed?pb=..."
                        />
                    </InputGroup>
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                        <p className="text-sm text-blue-700">
                            <strong>Note:</strong> To get the embed URL, go to Google Maps, search for your location, click "Share", then "Embed a map", and copy the iframe src URL.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

