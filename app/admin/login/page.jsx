'use client'
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { LogInIcon, ShieldIcon } from "lucide-react"
import toast from "react-hot-toast"
import Image from "next/image"
import { assets } from "@/assets/assets"

export default function AdminLogin() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    })

    const [siteSettings, setSiteSettings] = useState({
        siteTitle: 'ROYAL&LUXURY DECORE',
        siteLogo: '/logo.png'
    })

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await fetch('/api/settings')
                const data = await res.json()
                if (data.settings) {
                    setSiteSettings({
                        siteTitle: data.settings.siteTitle || 'ROYAL&LUXURY DECORE',
                        siteLogo: data.settings.siteLogo || '/logo.png'
                    })
                }
            } catch (e) {
                console.error(e)
            }
        }
        fetchSettings()
    }, [])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        
        try {
            const response = await fetch('/api/admin/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            })
            
            const data = await response.json()
            
            if (!response.ok) {
                toast.error(data.error || 'Login failed. Please check your credentials.')
                setLoading(false)
                return
            }
            
            // Store admin data in localStorage
            localStorage.setItem('admin', JSON.stringify(data.admin))
            
            toast.success('Login successful')
            router.push('/admin')
        } catch (error) {
            console.error('Admin login error:', error)
            toast.error('Login failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
            <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
                <div className="flex flex-col items-center mb-6">
                    <Image 
                        src={siteSettings.siteLogo} 
                        alt={siteSettings.siteTitle} 
                        width={80} 
                        height={80} 
                        className="w-auto h-20 object-contain mb-2" 
                        onError={(e) => { e.currentTarget.src = '/logo.png' }}
                    />
                    <h2 className="text-lg font-bold text-slate-700 uppercase tracking-wider mb-4">{siteSettings.siteTitle}</h2>
                    
                    <div className="flex items-center gap-2 mb-2">
                        <ShieldIcon size={24} className="text-slate-700" />
                        <h1 className="text-2xl font-semibold text-slate-800">Admin Login</h1>
                    </div>
                    <p className="text-sm text-slate-500">Enter your credentials to access the admin panel</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                            placeholder="Royalluxurydecor25@gmail.com"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                        <input
                            type="password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                            placeholder="Enter your password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 bg-slate-700 text-white py-3 rounded-lg hover:bg-slate-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <span className="animate-spin">⏳</span>
                        ) : (
                            <>
                                <LogInIcon size={18} />
                                Login
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <p className="text-xs text-slate-400">
                        Forgot password? Contact super admin
                    </p>
                </div>
            </div>
        </div>
    )
}


