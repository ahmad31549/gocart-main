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

const defaultFooter = {
    description: 'Discover curated luxury decor, statement furniture, and artisan finishes crafted for ROYAL&LUXURY DECORE homes.',
    socialFacebook: 'https://www.facebook.com/royal-luxury-decore',
    socialInstagram: 'https://www.instagram.com/royal.luxury.decore',
    socialTwitter: 'https://twitter.com/royal_lux_decore',
    socialLinkedin: 'https://www.linkedin.com/company/royal-luxury-decore',
    col1Title: 'COLLECTIONS',
    col1Links: [
        { text: 'Grand Living', path: '/' },
        { text: 'Signature Lighting', path: '/' },
        { text: 'Bespoke Furniture', path: '/' },
        { text: 'Textiles & Drapes', path: '/' }
    ],
    col2Title: 'ROYAL&LUXURY',
    col2Links: [
        { text: 'About the House', path: '/about' },
        { text: 'Contact Concierge', path: '/contact' },
        { text: 'Privacy & Policy', path: '/' },
        { text: 'Become Plus Member', path: '/pricing' },
        { text: 'Create Your Store', path: '/create-store' }
    ],
    col3Title: 'AT YOUR SERVICE',
    contactPhone: '+92 333 0542007',
    contactEmail: 'royalluxurydecor25@gmail.com',
    contactAddress: 'MOI Mall, F-11 Markaz, 1st Floor, Islamabad',
    copyright: 'Copyright 2025 © ROYAL&LUXURY DECORE. All Rights Reserved.'
}

const normalizeFooter = (data) => ({
    ...defaultFooter,
    ...(data || {}),
    col1Links: Array.isArray(data?.col1Links) ? data.col1Links : [],
    col2Links: Array.isArray(data?.col2Links) ? data.col2Links : []
})

export default function AdminFooter() {
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [footer, setFooter] = useState(defaultFooter)

    const fetchFooter = async () => {
        try {
            setLoading(true)
            const response = await fetch('/api/admin/footer')
            if (!response.ok) throw new Error('Failed to fetch footer')

            const data = await response.json()
            setFooter(normalizeFooter(data.footer))
        } catch (error) {
            console.error('Fetch footer error:', error)
            toast.error('Failed to load footer settings')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchFooter()
    }, [])

    const handleSave = async () => {
        try {
            setSaving(true)
            const response = await fetch('/api/admin/footer', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(footer)
            })
            
            if (!response.ok) throw new Error('Failed to save settings')
            
            toast.success('Footer updated successfully')
        } catch (error) {
            console.error('Save error:', error)
            toast.error('Failed to save settings')
        } finally {
            setSaving(false)
        }
    }

    const handleChange = (field, value) => {
        setFooter(prev => ({ ...prev, [field]: value }))
    }

    // Helper to manage dynamic link lists
    const handleLinkChange = (columnKey, index, field, value) => {
        const currentLinks = Array.isArray(footer[columnKey]) ? footer[columnKey] : []
        const newLinks = [...currentLinks]
        newLinks[index][field] = value
        setFooter(prev => ({ ...prev, [columnKey]: newLinks }))
    }

    const addLink = (columnKey) => {
        setFooter(prev => ({
            ...prev,
            [columnKey]: [...(Array.isArray(prev[columnKey]) ? prev[columnKey] : []), { text: 'New Link', path: '/' }]
        }))
    }

    const removeLink = (columnKey, index) => {
        const newLinks = footer[columnKey].filter((_, i) => i !== index)
        setFooter(prev => ({ ...prev, [columnKey]: newLinks }))
    }

    if (loading) return <Loading />

    return (
        <div className="max-w-6xl mx-auto pb-20 px-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Footer Management</h1>
                    <p className="text-slate-500 mt-2 text-lg">Customize your website's footer content and links</p>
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
                {/* Brand & Description */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-8 space-y-6">
                    <SectionHeader title="Brand Information" />
                    <InputGroup label="Description">
                        <textarea
                            value={footer.description}
                            onChange={(e) => handleChange('description', e.target.value)}
                            rows={4}
                            placeholder="Enter a short description about your brand..."
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-300 transition-all placeholder:text-slate-400 resize-none"
                        />
                    </InputGroup>
                    <InputGroup label="Copyright Text">
                        <StyledInput
                            type="text"
                            value={footer.copyright}
                            onChange={(e) => handleChange('copyright', e.target.value)}
                            placeholder="© 2025 Company Name. All rights reserved."
                        />
                    </InputGroup>
                </div>

                {/* Social Links */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-8 space-y-6">
                    <SectionHeader title="Social Media Links" />
                    <div className="grid gap-5">
                        {['Facebook', 'Instagram', 'Twitter', 'Linkedin'].map((platform) => {
                            const key = `social${platform}`
                            return (
                                <InputGroup key={key} label={platform}>
                                    <StyledInput
                                        type="text"
                                        value={footer[key] || ''}
                                        onChange={(e) => handleChange(key, e.target.value)}
                                        placeholder={`https://${platform.toLowerCase()}.com/your-profile`}
                                    />
                                </InputGroup>
                            )
                        })}
                    </div>
                </div>

                {/* Contact Info */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-8 space-y-6 xl:col-span-2">
                    <SectionHeader title="Contact Information" />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <InputGroup label="Section Title">
                            <StyledInput
                                type="text"
                                value={footer.col3Title}
                                onChange={(e) => handleChange('col3Title', e.target.value)}
                                placeholder="e.g. CONTACT US"
                            />
                        </InputGroup>
                        <InputGroup label="Phone Number">
                            <StyledInput
                                type="text"
                                value={footer.contactPhone || ''}
                                onChange={(e) => handleChange('contactPhone', e.target.value)}
                                placeholder="+1 (555) 000-0000"
                            />
                        </InputGroup>
                        <InputGroup label="Email Address">
                            <StyledInput
                                type="text"
                                value={footer.contactEmail || ''}
                                onChange={(e) => handleChange('contactEmail', e.target.value)}
                                placeholder="support@example.com"
                            />
                        </InputGroup>
                        <div className="md:col-span-3">
                            <InputGroup label="Physical Address">
                                <StyledInput
                                    type="text"
                                    value={footer.contactAddress || ''}
                                    onChange={(e) => handleChange('contactAddress', e.target.value)}
                                    placeholder="123 Business Avenue, Suite 100, City, Country"
                                />
                            </InputGroup>
                        </div>
                    </div>
                </div>

                {/* Column 1 Links */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-8 space-y-6">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-2">
                        <h2 className="text-xl font-bold text-slate-800">Column 1 Links</h2>
                        <button 
                            onClick={() => addLink('col1Links')} 
                            className="text-sm font-medium text-blue-600 flex items-center gap-1.5 hover:text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
                        >
                            <PlusIcon size={16} /> Add Link
                        </button>
                    </div>
                    
                    <InputGroup label="Column Title">
                        <StyledInput
                            type="text"
                            value={footer.col1Title}
                            onChange={(e) => handleChange('col1Title', e.target.value)}
                            placeholder="e.g. PRODUCTS"
                        />
                    </InputGroup>

                    <div className="space-y-3 mt-4">
                        {footer.col1Links.map((link, index) => (
                            <div key={index} className="flex gap-3 items-center group">
                                <div className="grid grid-cols-2 gap-3 flex-1">
                                    <StyledInput
                                        type="text"
                                        value={link.text}
                                        onChange={(e) => handleLinkChange('col1Links', index, 'text', e.target.value)}
                                        placeholder="Link Text"
                                    />
                                    <StyledInput
                                        type="text"
                                        value={link.path}
                                        onChange={(e) => handleLinkChange('col1Links', index, 'path', e.target.value)}
                                        placeholder="/path/to/page"
                                    />
                                </div>
                                <button 
                                    onClick={() => removeLink('col1Links', index)} 
                                    className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2.5 rounded-lg transition-all"
                                    title="Remove link"
                                >
                                    <TrashIcon size={18} />
                                </button>
                            </div>
                        ))}
                        {footer.col1Links.length === 0 && (
                            <p className="text-center text-slate-400 py-8 bg-slate-50/50 rounded-xl border-dashed border-2 border-slate-200">No links added yet</p>
                        )}
                    </div>
                </div>

                {/* Column 2 Links */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-8 space-y-6">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-2">
                        <h2 className="text-xl font-bold text-slate-800">Column 2 Links</h2>
                        <button 
                            onClick={() => addLink('col2Links')} 
                            className="text-sm font-medium text-blue-600 flex items-center gap-1.5 hover:text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
                        >
                            <PlusIcon size={16} /> Add Link
                        </button>
                    </div>

                    <InputGroup label="Column Title">
                        <StyledInput
                            type="text"
                            value={footer.col2Title}
                            onChange={(e) => handleChange('col2Title', e.target.value)}
                            placeholder="e.g. COMPANY"
                        />
                    </InputGroup>

                    <div className="space-y-3 mt-4">
                        {footer.col2Links.map((link, index) => (
                             <div key={index} className="flex gap-3 items-center group">
                                <div className="grid grid-cols-2 gap-3 flex-1">
                                    <StyledInput
                                        type="text"
                                        value={link.text}
                                        onChange={(e) => handleLinkChange('col2Links', index, 'text', e.target.value)}
                                        placeholder="Link Text"
                                    />
                                    <StyledInput
                                        type="text"
                                        value={link.path}
                                        onChange={(e) => handleLinkChange('col2Links', index, 'path', e.target.value)}
                                        placeholder="/path/to/page"
                                    />
                                </div>
                                <button 
                                    onClick={() => removeLink('col2Links', index)} 
                                    className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2.5 rounded-lg transition-all"
                                    title="Remove link"
                                >
                                    <TrashIcon size={18} />
                                </button>
                            </div>
                        ))}
                        {footer.col2Links.length === 0 && (
                            <p className="text-center text-slate-400 py-8 bg-slate-50/50 rounded-xl border-dashed border-2 border-slate-200">No links added yet</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
