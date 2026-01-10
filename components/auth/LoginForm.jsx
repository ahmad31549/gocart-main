'use client'
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { LogInIcon, MailIcon, LockIcon, EyeIcon, EyeOffIcon } from "lucide-react"
import toast from "react-hot-toast"
import Image from "next/image"
import { useSiteSettings } from "@/hooks/useSiteSettings"

export default function LoginForm({ initialSettings }) {
    const router = useRouter()
    const { settings, loading: settingsLoading } = useSiteSettings(initialSettings)

    // Preload logo to prevent flashing
    useEffect(() => {
        if (typeof window !== 'undefined' && settings.siteLogo) {
            const img = new window.Image()
            img.src = settings.siteLogo
        }
    }, [settings.siteLogo])
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    })

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        
        try {
            const response = await fetch('/api/auth/login', {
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
            
            // Store user data in localStorage
            localStorage.setItem('user', JSON.stringify(data.user))
            
            // Dispatch custom event to update Navbar
            if (typeof window !== 'undefined') {
                window.dispatchEvent(new Event('userLogin'))
            }
            
            toast.success('Login successful!')
            router.push('/')
            router.refresh() // Refresh to update Navbar
        } catch (error) {
            console.error('Login error:', error)
            toast.error('Login failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4 py-12">
            <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
                {/* Logo */}
                <div className="flex flex-col items-center mb-8">
                    <Image 
                        src={settings.siteLogo} 
                        alt={settings.siteTitle} 
                        width={80} 
                        height={80} 
                        className="w-20 h-20 object-contain mb-4" 
                        priority
                        fetchPriority="high"
                        loading="eager"
                        onError={(e) => { e.currentTarget.src = '/logo.png' }}
                    />
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">Welcome Back</h1>
                    <p className="text-slate-500 text-sm">Sign in to your account to continue</p>
                </div>

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            <MailIcon size={16} className="inline mr-1" />
                            Email Address
                        </label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition"
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            <LockIcon size={16} className="inline mr-1" />
                            Password
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition pr-10"
                                placeholder="Enter your password"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                            >
                                {showPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" className="w-4 h-4 text-slate-600 border-slate-300 rounded focus:ring-slate-500" />
                            <span className="text-slate-600">Remember me</span>
                        </label>
                        <Link href="/forgot-password" className="text-slate-700 hover:text-slate-900 font-medium transition">
                            Forgot password?
                        </Link>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 bg-slate-800 text-white py-3 rounded-lg hover:bg-slate-900 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                    >
                        {loading ? (
                            <>
                                <span className="animate-spin">⏳</span>
                                Signing in...
                            </>
                        ) : (
                            <>
                                <LogInIcon size={18} />
                                Sign In
                            </>
                        )}
                    </button>
                </form>

                {/* Social Login Note */}
                <div className="mt-6 text-center">
                    <p className="text-sm text-slate-500 bg-slate-50 py-2 px-4 rounded-lg border border-slate-100 italic">
                        Social login coming soon. Please login via email & password.
                    </p>
                </div>

                {/* Sign Up Link */}
                <div className="text-center text-sm">
                    <span className="text-slate-600">Don't have an account? </span>
                    <Link href="/register" className="text-slate-800 font-semibold hover:text-slate-900 transition">
                        Sign up
                    </Link>
                </div>
            </div>
        </div>
    )
}

