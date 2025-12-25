'use client'
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { User, Mail, Phone, MapPin, EditIcon, Lock, EyeIcon, EyeOffIcon, Camera, Upload } from "lucide-react"
import toast from "react-hot-toast"
import Image from "next/image"
import Loading from "@/components/Loading"

export default function ProfilePage() {
    const router = useRouter()
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [editing, setEditing] = useState(false)
    const [showPasswordSection, setShowPasswordSection] = useState(false)
    const [showCurrentPassword, setShowCurrentPassword] = useState(false)
    const [showNewPassword, setShowNewPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: ''
    })
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    })
    const [changingPassword, setChangingPassword] = useState(false)
    const [uploadingImage, setUploadingImage] = useState(false)
    const [previewImage, setPreviewImage] = useState(null)

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const userData = localStorage.getItem('user')
            if (userData) {
                try {
                    const userObj = JSON.parse(userData)
                    setUser(userObj)
                    setFormData({
                        name: userObj.name || '',
                        email: userObj.email || '',
                        phone: userObj.phone || ''
                    })
                } catch (error) {
                    console.error('Error parsing user data:', error)
                }
            } else {
                router.push('/login')
            }
        }
        setLoading(false)
    }, [router])

    const handleUpdate = async (e) => {
        e.preventDefault()
        try {
            // TODO: Update user API
            toast.success('Profile updated successfully')
            setEditing(false)
            // Update localStorage
            const updatedUser = { ...user, ...formData }
            localStorage.setItem('user', JSON.stringify(updatedUser))
            setUser(updatedUser)
            if (typeof window !== 'undefined') {
                window.dispatchEvent(new Event('userLogin'))
            }
        } catch (error) {
            toast.error('Failed to update profile')
        }
    }

    const handleImageUpload = async (e) => {
        const file = e.target.files[0]
        if (!file) return

        // Validate file type
        if (!file.type.startsWith('image/')) {
            toast.error('Please select an image file')
            return
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image size must be less than 5MB')
            return
        }

        // Show preview
        const reader = new FileReader()
        reader.onloadend = () => {
            setPreviewImage(reader.result)
        }
        reader.readAsDataURL(file)

        // Upload image
        setUploadingImage(true)
        const formData = new FormData()
        formData.append('file', file)
        formData.append('userId', user.id)

        try {
            const response = await fetch('/api/user/upload-avatar', {
                method: 'POST',
                body: formData
            })

            const data = await response.json()

            if (!response.ok) {
                toast.error(data.error || 'Failed to upload image')
                setPreviewImage(null)
                return
            }

            // Update user in localStorage
            const updatedUser = { ...user, image: data.imageUrl }
            localStorage.setItem('user', JSON.stringify(updatedUser))
            setUser(updatedUser)
            setPreviewImage(null)
            toast.success('Profile picture updated successfully!')
            
            // Notify other components
            if (typeof window !== 'undefined') {
                window.dispatchEvent(new Event('loginSuccess'))
            }
        } catch (error) {
            console.error('Upload error:', error)
            toast.error('Failed to upload image')
            setPreviewImage(null)
        } finally {
            setUploadingImage(false)
            // Reset file input
            e.target.value = ''
        }
    }

    const handlePasswordChange = async (e) => {
        e.preventDefault()
        
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error('New passwords do not match')
            return
        }

        if (passwordData.newPassword.length < 6) {
            toast.error('New password must be at least 6 characters')
            return
        }

        setChangingPassword(true)

        try {
            const response = await fetch('/api/auth/change-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user.id,
                    currentPassword: passwordData.currentPassword,
                    newPassword: passwordData.newPassword
                })
            })

            const data = await response.json()

            if (!response.ok) {
                toast.error(data.error || 'Failed to change password')
                setChangingPassword(false)
                return
            }

            toast.success('Password changed successfully')
            setPasswordData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            })
            setShowPasswordSection(false)
        } catch (error) {
            console.error('Password change error:', error)
            toast.error('Failed to change password')
        } finally {
            setChangingPassword(false)
        }
    }

    if (loading) return <Loading />

    if (!user) return null

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-slate-800 mb-8">My Profile</h1>

                <div className="bg-white rounded-lg shadow-lg p-8">
                    {/* Profile Picture Section */}
                    <div className="flex flex-col items-center mb-8 pb-6 border-b border-slate-200">
                        <div className="relative group">
                            {previewImage ? (
                                <img 
                                    src={previewImage} 
                                    alt="Preview" 
                                    className="w-32 h-32 rounded-full object-cover border-4 border-indigo-500 shadow-lg"
                                />
                            ) : user.image && user.image !== '/default-avatar.png' ? (
                                <Image 
                                    src={user.image} 
                                    alt={user.name} 
                                    width={128} 
                                    height={128} 
                                    className="w-32 h-32 rounded-full object-cover border-4 border-indigo-500 shadow-lg"
                                />
                            ) : (
                                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-5xl font-bold shadow-lg border-4 border-white">
                                    {user.name?.charAt(0).toUpperCase() || 'U'}
                                </div>
                            )}
                            
                            {/* Upload Overlay */}
                            <label 
                                className={`absolute inset-0 rounded-full bg-black bg-opacity-50 flex items-center justify-center cursor-pointer transition-opacity ${
                                    uploadingImage ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                                }`}
                            >
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    disabled={uploadingImage}
                                    className="hidden"
                                />
                                {uploadingImage ? (
                                    <div className="text-white">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
                                        <p className="text-xs mt-2">Uploading...</p>
                                    </div>
                                ) : (
                                    <div className="text-white text-center">
                                        <Camera size={24} className="mx-auto mb-1" />
                                        <p className="text-xs">Change Photo</p>
                                    </div>
                                )}
                            </label>
                        </div>
                        <div className="mt-4 text-center">
                            <h2 className="text-2xl font-semibold text-slate-800">{user.name}</h2>
                            <p className="text-slate-500">{user.email}</p>
                        </div>
                    </div>

                    {/* Edit Profile Button */}
                    <div className="flex justify-end mb-6">
                        <button
                            onClick={() => setEditing(!editing)}
                            className="flex items-center gap-2 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-800 transition"
                        >
                            <EditIcon size={18} />
                            {editing ? 'Cancel' : 'Edit Profile'}
                        </button>
                    </div>

                    <form onSubmit={handleUpdate} className="space-y-6">
                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                                <User size={16} />
                                Full Name
                            </label>
                            {editing ? (
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                                    required
                                />
                            ) : (
                                <p className="p-3 bg-slate-50 rounded-lg text-slate-800">{user.name}</p>
                            )}
                        </div>

                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                                <Mail size={16} />
                                Email Address
                            </label>
                            {editing ? (
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                                    required
                                />
                            ) : (
                                <p className="p-3 bg-slate-50 rounded-lg text-slate-800">{user.email}</p>
                            )}
                        </div>

                        {editing && (
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                                    <Phone size={16} />
                                    Phone Number
                                </label>
                                <input
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                                    placeholder="+1 234 567 8900"
                                />
                            </div>
                        )}

                        {editing && (
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="submit"
                                    className="px-6 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-800 transition"
                                >
                                    Save Changes
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditing(false)
                                        setFormData({
                                            name: user.name || '',
                                            email: user.email || '',
                                            phone: user.phone || ''
                                        })
                                    }}
                                    className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        )}
                    </form>

                    {/* Password Change Section */}
                    <div className="mt-8 pt-8 border-t border-slate-200">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <Lock size={20} className="text-slate-600" />
                                <h2 className="text-xl font-semibold text-slate-800">Change Password</h2>
                            </div>
                            <button
                                onClick={() => {
                                    setShowPasswordSection(!showPasswordSection)
                                    if (showPasswordSection) {
                                        setPasswordData({
                                            currentPassword: '',
                                            newPassword: '',
                                            confirmPassword: ''
                                        })
                                    }
                                }}
                                className="px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-800 transition text-sm"
                            >
                                {showPasswordSection ? 'Cancel' : 'Change Password'}
                            </button>
                        </div>

                        {showPasswordSection && (
                            <form onSubmit={handlePasswordChange} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Current Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showCurrentPassword ? "text" : "password"}
                                            value={passwordData.currentPassword}
                                            onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                            className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 pr-10"
                                            placeholder="Enter your current password"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                        >
                                            {showCurrentPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        New Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showNewPassword ? "text" : "password"}
                                            value={passwordData.newPassword}
                                            onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                            className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 pr-10"
                                            placeholder="Enter new password (min 6 characters)"
                                            required
                                            minLength={6}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowNewPassword(!showNewPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                        >
                                            {showNewPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Confirm New Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showConfirmPassword ? "text" : "password"}
                                            value={passwordData.confirmPassword}
                                            onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                            className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 pr-10"
                                            placeholder="Confirm new password"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                        >
                                            {showConfirmPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                                        </button>
                                    </div>
                                </div>

                                <div className="flex gap-3 pt-2">
                                    <button
                                        type="submit"
                                        disabled={changingPassword}
                                        className="px-6 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {changingPassword ? 'Changing...' : 'Change Password'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowPasswordSection(false)
                                            setPasswordData({
                                                currentPassword: '',
                                                newPassword: '',
                                                confirmPassword: ''
                                            })
                                        }}
                                        className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

