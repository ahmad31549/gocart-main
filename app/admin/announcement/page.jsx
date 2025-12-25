'use client';
import { useState, useEffect } from 'react';
import { MegaphoneIcon, SaveIcon, LinkIcon, TypeIcon, PaletteIcon, EyeIcon, EyeOffIcon } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AnnouncementPage() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        message: '',
        buttonText: '',
        buttonLink: '',
        bgColor: '#a855f7',
        textColor: '#ffffff',
        isVisible: true
    });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const res = await fetch('/api/admin/announcement');
            if (res.ok) {
                const data = await res.json();
                setFormData(data);
            }
        } catch (error) {
            toast.error('Failed to load settings');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await fetch('/api/admin/announcement', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                toast.success('Announcement settings updated!');
            } else {
                throw new Error('Failed to update');
            }
        } catch (error) {
            toast.error('Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8">Loading...</div>;

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8">
                <div className="flex items-center justify-between mb-6 lg:mb-8">
                    <div>
                        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 flex items-center gap-2">
                            <MegaphoneIcon className="text-purple-600" />
                            Announcement Bar
                        </h1>
                        <p className="text-slate-500 mt-1">Manage the top announcement bar on your website</p>
                    </div>
                    <span className="hidden sm:inline-flex items-center gap-2 text-xs font-semibold text-slate-500 bg-white border border-slate-200 rounded-full px-3 py-1 shadow-sm">
                        <EyeIcon size={14} className="text-green-600" />
                        Live Preview Enabled
                    </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-6 lg:gap-10">
                    {/* Settings Form */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 lg:p-6">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Visibility Toggle */}
                            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-full ${formData.isVisible ? 'bg-green-100 text-green-600' : 'bg-slate-200 text-slate-500'}`}>
                                        {formData.isVisible ? <EyeIcon size={20} /> : <EyeOffIcon size={20} />}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-900">Show Announcement</p>
                                        <p className="text-xs text-slate-500">Toggle visibility on the website</p>
                                    </div>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={formData.isVisible}
                                        onChange={(e) => setFormData({ ...formData, isVisible: e.target.checked })}
                                    />
                                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                                </label>
                            </div>

                            {/* Message Input */}
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-slate-700">Announcement Message</label>
                                <div className="relative">
                                    <TypeIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input
                                        type="text"
                                        value={formData.message}
                                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                                        placeholder="Get 20% OFF on Your First Order!"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Button Text & Link */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="block text-sm font-semibold text-slate-700">Button Text</label>
                                    <input
                                        type="text"
                                        value={formData.buttonText}
                                        onChange={(e) => setFormData({ ...formData, buttonText: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                                        placeholder="Claim Offer"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-semibold text-slate-700">Button Link</label>
                                    <div className="relative">
                                        <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                        <input
                                            type="text"
                                            value={formData.buttonLink}
                                            onChange={(e) => setFormData({ ...formData, buttonLink: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                                            placeholder="/shop"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Colors */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="block text-sm font-semibold text-slate-700">Background Color</label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="color"
                                            value={formData.bgColor}
                                            onChange={(e) => setFormData({ ...formData, bgColor: e.target.value })}
                                            className="w-10 h-10 rounded cursor-pointer border-0 p-0"
                                        />
                                        <input
                                            type="text"
                                            value={formData.bgColor}
                                            onChange={(e) => setFormData({ ...formData, bgColor: e.target.value })}
                                            className="flex-1 px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 text-sm uppercase focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-semibold text-slate-700">Text Color</label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="color"
                                            value={formData.textColor}
                                            onChange={(e) => setFormData({ ...formData, textColor: e.target.value })}
                                            className="w-10 h-10 rounded cursor-pointer border-0 p-0"
                                        />
                                        <input
                                            type="text"
                                            value={formData.textColor}
                                            onChange={(e) => setFormData({ ...formData, textColor: e.target.value })}
                                            className="flex-1 px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 text-sm uppercase focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-slate-100">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="w-full bg-slate-900 text-white py-3 rounded-xl font-medium hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {saving ? (
                                        <>Updating...</>
                                    ) : (
                                        <>
                                            <SaveIcon size={18} /> Save Changes
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Live Preview */}
                    <div className="space-y-5 lg:space-y-6">
                        <div className="bg-slate-900 rounded-2xl p-5 lg:p-6 text-white overflow-hidden relative">
                            <div className="flex items-center gap-2 mb-4 text-slate-200 font-semibold text-sm">
                                <PaletteIcon size={18} /> Live Preview
                            </div>
                            
                            {/* Browser Mockup */}
                            <div className="bg-white rounded-xl overflow-hidden shadow-2xl relative min-h-[320px]">
                                {/* Browser Header */}
                                <div className="bg-slate-100 border-b border-slate-200 px-4 py-2 flex items-center gap-2">
                                    <div className="flex gap-1.5">
                                        <div className="w-3 h-3 rounded-full bg-red-400"></div>
                                        <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                                        <div className="w-3 h-3 rounded-full bg-green-400"></div>
                                    </div>
                                    <div className="flex-1 bg-white h-6 rounded px-2 text-[10px] text-slate-400 flex items-center ml-4">
                                        royalandluxurydecor.com
                                    </div>
                                </div>

                                {/* Website Content */}
                                <div className="relative">
                                    {/* The Announcement Bar */}
                                    {formData.isVisible && (
                                        <div
                                            className="px-4 py-2.5 flex items-center justify-between text-sm sm:text-base font-medium relative"
                                            style={{ backgroundColor: formData.bgColor, color: formData.textColor }}
                                        >
                                            <span className="flex-1 text-center truncate pr-8">
                                                {formData.message || 'Announcement Message'}
                                            </span>
                                            {formData.buttonText && (
                                                <span
                                                    className="hidden sm:inline-block px-4 py-1 bg-white text-slate-900 text-xs font-bold rounded-full shadow-sm hover:scale-105 transition-transform cursor-pointer"
                                                >
                                                    {formData.buttonText}
                                                </span>
                                            )}
                                            <button className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-black/10 rounded-full transition-colors">
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <line x1="18" y1="6" x2="6" y2="18"></line>
                                                    <line x1="6" y1="6" x2="18" y2="18"></line>
                                                </svg>
                                            </button>
                                        </div>
                                    )}

                                    {/* Mock Header */}
                                    <div className="border-b px-6 py-4 flex items-center justify-between bg-white">
                                        <div className="font-serif font-bold text-slate-900">ROYAL DECOR</div>
                                        <div className="flex gap-4 text-xs text-slate-500">
                                            <span>Home</span>
                                            <span>Shop</span>
                                            <span>About</span>
                                        </div>
                                    </div>
                                    
                                    {/* Mock Hero */}
                                    <div className="bg-slate-50 h-44 flex items-center justify-center text-slate-300 text-sm">
                                        Hero Section
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-blue-50 text-blue-800 p-4 rounded-xl border border-blue-100 text-sm">
                            <h4 className="font-semibold mb-1 flex items-center gap-2">
                                <MegaphoneIcon size={16} /> Pro Tip
                            </h4>
                            <p>
                                Use high-contrast colors for your announcement bar to ensure it grabs attention. Short, urgent messages like "Limited Time Offer" work best!
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
