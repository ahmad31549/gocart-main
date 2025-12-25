'use client'
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { 
    UserIcon, MailIcon, LockIcon, SaveIcon, ShieldCheckIcon, 
    CheckCircleIcon, AlertCircleIcon, CameraIcon
} from "lucide-react"
import toast from "react-hot-toast"
import Image from "next/image"
import { assets } from "@/assets/assets"
import Loading from "@/components/Loading"

export default function AdminProfile() {
    const router = useRouter()
    const [loading, setLoading] = useState(true)
    const [admin, setAdmin] = useState(null)
    const [saving, setSaving] = useState(false)
    const [uploadingImage, setUploadingImage] = useState(false)
    const [previewImage, setPreviewImage] = useState(null)
    
    // Form States
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    })

    const fetchProfile = async () => {
        try {
            // Get ID from local storage
            const storedAdmin = JSON.parse(localStorage.getItem('admin') || '{}')
            if (!storedAdmin.id) {
                router.push('/admin/login')
                return
            }

            const response = await fetch(`/api/admin/profile?id=${storedAdmin.id}`)
            const data = await response.json()

            if (response.ok) {
                const mergedAdmin = {
                    ...data.admin,
                    image: storedAdmin.image || data.admin.image
                }

                setAdmin(mergedAdmin)
                setFormData(prev => ({
                    ...prev,
                    name: mergedAdmin.name,
                    email: mergedAdmin.email
                }))
            } else {
                if (response.status === 404) {
                    toast.error('Session expired. Please log in again.')
                    localStorage.removeItem('admin')
                    router.push('/admin/login')
                } else {
                    toast.error(data.error || 'Failed to load profile')
                }
            }
        } catch (error) {
            console.error('Fetch profile error:', error)
            toast.error('Failed to load profile')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchProfile()
    }, [])

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        
        // Validations
        if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
            toast.error('New passwords do not match')
            return
        }
        if (formData.newPassword && formData.newPassword.length < 6) {
             toast.error('Password must be at least 6 characters')
             return
        }
        if (!formData.currentPassword) {
            toast.error('Please enter your current password to save changes')
            return
        }

        setSaving(true)

        try {
            const storedAdmin = JSON.parse(localStorage.getItem('admin') || '{}')
            if (!storedAdmin.id) {
                toast.error('Session expired. Please log in again.')
                router.push('/admin/login')
                return
            }
            
            const response = await fetch('/api/admin/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: storedAdmin.id,
                    name: formData.name,
                    email: formData.email,
                    currentPassword: formData.currentPassword,
                    newPassword: formData.newPassword || undefined
                })
            })

            const data = await response.json()

            if (!response.ok) {
                if (response.status === 404) {
                    localStorage.removeItem('admin')
                    router.push('/admin/login')
                }
                throw new Error(data.error || 'Failed to update profile')
            }

            toast.success('Profile updated successfully')
            
            // Update local storage
            localStorage.setItem('admin', JSON.stringify({
                ...storedAdmin,
                name: data.admin.name,
                email: data.admin.email,
                image: storedAdmin.image || admin?.image
            }))

            // Dispatch event to update sidebar
            window.dispatchEvent(new Event('admin-data-updated'))

            // Reset password fields
            setFormData(prev => ({
                ...prev,
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            }))
            
            setAdmin(prev => ({
                ...data.admin,
                image: prev?.image
            }))

        } catch (error) {
            console.error('Update profile error:', error)
            toast.error(error.message)
        } finally {
            setSaving(false)
        }
    }

    const handleImageUpload = async (e) => {
        const file = e.target.files?.[0]
        if (!file) return

        if (!file.type.startsWith('image/')) {
            toast.error('Please select an image file')
            return
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image size must be less than 5MB')
            return
        }

        // Local preview
        const previewUrl = URL.createObjectURL(file)
        setPreviewImage(previewUrl)
        setUploadingImage(true)

        const formDataUpload = new FormData()
        formDataUpload.append('image', file)

        try {
            const res = await fetch('/api/upload', {
                method: 'POST',
                body: formDataUpload
            })
            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.error || 'Failed to upload image')
            }

            // Persist image in localStorage and state
            const storedAdmin = JSON.parse(localStorage.getItem('admin') || '{}')
            const updatedAdmin = { ...(admin || {}), image: data.imageUrl }
            setAdmin(updatedAdmin)
            localStorage.setItem('admin', JSON.stringify({ ...storedAdmin, ...updatedAdmin }))
            window.dispatchEvent(new Event('admin-data-updated'))
            toast.success('Profile picture updated')
        } catch (err) {
            console.error('Upload error:', err)
            toast.error(err.message)
            setPreviewImage(null)
        } finally {
            setUploadingImage(false)
            if (e.target) e.target.value = ''
        }
    }

    if (loading) return <Loading />

    return (
        <div className="max-w-4xl mx-auto pb-20">
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Profile Settings</h1>
            <p className="text-slate-600 mb-8">Manage your account information and security</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                
                {/* Profile Card */}
                <div className="md:col-span-1">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col items-center text-center">
                        <div className="relative mb-4 group cursor-pointer">
                            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-slate-50 relative">
                                {previewImage ? (
                                    <img src={previewImage} alt="Preview" className="object-cover w-full h-full" />
                                ) : (
                                    admin?.image ? (
                                    <Image src={admin.image} alt="Profile" fill className="object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-slate-100 flex items-center justify-center">
                                        <UserIcon className="text-slate-400" size={48} />
                                    </div>
                                )
                                )}
                            </div>
                            <label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition cursor-pointer">
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    onChange={handleImageUpload} 
                                    disabled={uploadingImage}
                                    className="hidden"
                                />
                                {uploadingImage ? (
                                    <div className="text-white text-xs flex flex-col items-center gap-1">
                                        <div className="w-6 h-6 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
                                        <span>Uploading...</span>
                                    </div>
                                ) : (
                                    <CameraIcon className="text-white" size={24} />
                                )}
                            </label>
                        </div>
                        <h2 className="text-xl font-bold text-slate-900">{admin?.name}</h2>
                        <p className="text-slate-500 text-sm mb-4">{admin?.role === 'super_admin' ? 'Super Administrator' : 'Administrator'}</p>
                        
                        <div className="w-full pt-4 border-t border-slate-100">
                            <div className="flex items-center justify-between text-sm mb-2">
                                <span className="text-slate-500">Status</span>
                                <span className="flex items-center gap-1 text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded-full text-xs">
                                    <CheckCircleIcon size={12} /> Active
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-slate-500">Joined</span>
                                <span className="text-slate-900 font-medium">
                                    {new Date(admin?.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Edit Form */}
                <div className="md:col-span-2">
                    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sm:p-8">
                        <h3 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
                            <UserIcon size={20} className="text-slate-400" />
                            Personal Information
                        </h3>
                        
                        <div className="space-y-4 mb-8">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                        <UserIcon size={18} />
                                    </span>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition"
                                        placeholder="Your Name"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                        <MailIcon size={18} />
                                    </span>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition"
                                        placeholder="admin@example.com"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="h-px bg-slate-100 my-6"></div>

                        <h3 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
                            <ShieldCheckIcon size={20} className="text-slate-400" />
                            Security
                        </h3>
                        
                        <div className="space-y-4 mb-8">
                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">New Password (Optional)</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                            <LockIcon size={18} />
                                        </span>
                                        <input
                                            type="password"
                                            name="newPassword"
                                            value={formData.newPassword}
                                            onChange={handleChange}
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition"
                                            placeholder="Min 6 chars"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Confirm New Password</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                            <LockIcon size={18} />
                                        </span>
                                        <input
                                            type="password"
                                            name="confirmPassword"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition"
                                            placeholder="Retype password"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-4 mb-6">
                            <div className="flex gap-3">
                                <AlertCircleIcon className="text-yellow-600 shrink-0" size={20} />
                                <div>
                                    <h4 className="text-sm font-medium text-yellow-800 mb-1">Verification Required</h4>
                                    <p className="text-xs text-yellow-700 mb-3">To ensure it's you, please enter your current password to save these changes.</p>
                                    <div className="relative max-w-sm">
                                        <input
                                            type="password"
                                            name="currentPassword"
                                            value={formData.currentPassword}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 bg-white border border-yellow-200 rounded-lg text-sm text-yellow-900 placeholder:text-yellow-400 focus:outline-none focus:ring-2 focus:ring-yellow-500/20 focus:border-yellow-500"
                                            placeholder="Enter Current Password"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={saving}
                                className="bg-slate-900 text-white px-8 py-3 rounded-xl hover:bg-slate-800 transition shadow-lg flex items-center gap-2 font-medium disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {saving ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        <SaveIcon size={18} />
                                        Save Changes
                                    </>
                                )}
                            </button>
                        </div>

                    </form>
                </div>
            </div>
        </div>
    )
}
