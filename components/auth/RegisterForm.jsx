'use client'
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { UserPlusIcon, MailIcon, LockIcon, UserIcon, EyeIcon, EyeOffIcon, PhoneIcon } from "lucide-react"
import toast from "react-hot-toast"
import Image from "next/image"
import { useSiteSettings } from "@/hooks/useSiteSettings"

export default function RegisterForm({ initialSettings }) {
    const router = useRouter()
    const { settings } = useSiteSettings(initialSettings)

    // Preload logo to prevent flashing
    useEffect(() => {
        if (typeof window !== 'undefined' && settings.siteLogo) {
            const img = new window.Image()
            img.src = settings.siteLogo
        }
    }, [settings.siteLogo])
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
    })
    const [errors, setErrors] = useState({})

    // Validation functions
    const validateName = (name) => {
        if (!name.trim()) {
            return 'Name is required'
        }
        if (name.trim().length < 3) {
            return 'Name must be at least 3 characters'
        }
        if (!/^[a-zA-Z\s]+$/.test(name)) {
            return 'Name should only contain letters and spaces'
        }
        return ''
    }

    const validateEmail = (email) => {
        if (!email.trim()) {
            return 'Email is required'
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(email)) {
            return 'Please enter a valid email address'
        }
        return ''
    }

    const validatePhone = (phone) => {
        if (!phone.trim()) {
            return 'Phone number is required'
        }
        // Pakistani phone format: +92 followed by 10 digits
        const phoneRegex = /^\+92[0-9]{10}$/
        if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
            return 'Please enter a valid Pakistani phone number (e.g., +92 300 1234567)'
        }
        return ''
    }

    const validatePassword = (password) => {
        if (!password) {
            return 'Password is required'
        }
        if (password.length < 6) {
            return 'Password must be at least 6 characters'
        }
        if (!/(?=.*[a-z])/.test(password)) {
            return 'Password must contain at least one lowercase letter'
        }
        if (!/(?=.*[A-Z])/.test(password)) {
            return 'Password must contain at least one uppercase letter'
        }
        if (!/(?=.*\d)/.test(password)) {
            return 'Password must contain at least one number'
        }
        return ''
    }

    const validateConfirmPassword = (confirmPassword, password) => {
        if (!confirmPassword) {
            return 'Please confirm your password'
        }
        if (confirmPassword !== password) {
            return 'Passwords do not match'
        }
        return ''
    }

    // Handle input changes with validation
    const handleInputChange = (field, value) => {
        setFormData({ ...formData, [field]: value })
        
        // Clear error for this field when user starts typing
        if (errors[field]) {
            setErrors({ ...errors, [field]: '' })
        }
    }

    // Handle blur events for real-time validation
    const handleBlur = (field) => {
        let error = ''
        
        switch(field) {
            case 'name':
                error = validateName(formData.name)
                break
            case 'email':
                error = validateEmail(formData.email)
                break
            case 'phone':
                error = validatePhone(formData.phone)
                break
            case 'password':
                error = validatePassword(formData.password)
                break
            case 'confirmPassword':
                error = validateConfirmPassword(formData.confirmPassword, formData.password)
                break
        }
        
        if (error) {
            setErrors({ ...errors, [field]: error })
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        
        // Validate all fields
        const nameError = validateName(formData.name)
        const emailError = validateEmail(formData.email)
        const phoneError = validatePhone(formData.phone)
        const passwordError = validatePassword(formData.password)
        const confirmPasswordError = validateConfirmPassword(formData.confirmPassword, formData.password)
        
        const newErrors = {
            name: nameError,
            email: emailError,
            phone: phoneError,
            password: passwordError,
            confirmPassword: confirmPasswordError
        }
        
        setErrors(newErrors)
        
        // Check if there are any errors
        if (Object.values(newErrors).some(error => error !== '')) {
            toast.error('Please fix all validation errors')
            return
        }

        setLoading(true)
        
        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    password: formData.password
                })
            })
            
            const data = await response.json()
            
            if (!response.ok) {
                toast.error(data.error || 'Registration failed. Please try again.')
                setLoading(false)
                return
            }
            
            toast.success('Account created successfully!')
            
            // Auto login logic
            localStorage.setItem('user', JSON.stringify(data.user))
            
            // Dispatch custom event to update Navbar
            if (typeof window !== 'undefined') {
                window.dispatchEvent(new Event('userLogin'))
            }

            router.push('/')
            router.refresh()
        } catch (error) {
            console.error('Registration error:', error)
            toast.error('Registration failed. Please try again.')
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
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">Create Account</h1>
                    <p className="text-slate-500 text-sm">Sign up to start shopping</p>
                </div>

                {/* Register Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            <UserIcon size={16} className="inline mr-1" />
                            Full Name
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => handleInputChange('name', e.target.value)}
                            onBlur={() => handleBlur('name')}
                            className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition ${
                                errors.name ? 'border-red-500' : 'border-slate-200'
                            }`}
                            placeholder="John Doe"
                            required
                        />
                        {errors.name && (
                            <p className="text-red-500 text-xs mt-1">{errors.name}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            <MailIcon size={16} className="inline mr-1" />
                            Email Address
                        </label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => handleInputChange('email', e.target.value)}
                            onBlur={() => handleBlur('email')}
                            className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition ${
                                errors.email ? 'border-red-500' : 'border-slate-200'
                            }`}
                            placeholder="you@example.com"
                            required
                        />
                        {errors.email && (
                            <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            <PhoneIcon size={16} className="inline mr-1" />
                            Phone Number
                        </label>
                        <input
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => handleInputChange('phone', e.target.value)}
                            onBlur={() => handleBlur('phone')}
                            className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition ${
                                errors.phone ? 'border-red-500' : 'border-slate-200'
                            }`}
                            placeholder="+92 300 1234567"
                            required
                        />
                        {errors.phone && (
                            <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
                        )}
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
                                onChange={(e) => handleInputChange('password', e.target.value)}
                                onBlur={() => handleBlur('password')}
                                className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition pr-10 ${
                                    errors.password ? 'border-red-500' : 'border-slate-200'
                                }`}
                                placeholder="Must include uppercase, lowercase & number"
                                required
                                minLength={6}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                            >
                                {showPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                            </button>
                        </div>
                        {errors.password && (
                            <p className="text-red-500 text-xs mt-1">{errors.password}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            <LockIcon size={16} className="inline mr-1" />
                            Confirm Password
                        </label>
                        <div className="relative">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                value={formData.confirmPassword}
                                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                                onBlur={() => handleBlur('confirmPassword')}
                                className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition pr-10 ${
                                    errors.confirmPassword ? 'border-red-500' : 'border-slate-200'
                                }`}
                                placeholder="Confirm your password"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                            >
                                {showConfirmPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                            </button>
                        </div>
                        {errors.confirmPassword && (
                            <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>
                        )}
                    </div>

                    <div className="flex items-start gap-2 text-sm">
                        <input 
                            type="checkbox" 
                            className="mt-1 w-4 h-4 text-slate-600 border-slate-300 rounded focus:ring-slate-500" 
                            required
                        />
                        <label className="text-slate-600">
                            I agree to the{' '}
                            <Link href="/terms" className="text-slate-800 hover:underline font-medium">
                                Terms & Conditions
                            </Link>
                            {' '}and{' '}
                            <Link href="/privacy" className="text-slate-800 hover:underline font-medium">
                                Privacy Policy
                            </Link>
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 bg-slate-800 text-white py-3 rounded-lg hover:bg-slate-900 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                    >
                        {loading ? (
                            <>
                                <span className="animate-spin">⏳</span>
                                Creating account...
                            </>
                        ) : (
                            <>
                                <UserPlusIcon size={18} />
                                Create Account
                            </>
                        )}
                    </button>
                </form>

                {/* Social Login Note */}
                <div className="mt-6 text-center">
                    <p className="text-sm text-slate-500 bg-slate-50 py-2 px-4 rounded-lg border border-slate-100 italic">
                        Social login coming soon. Please register via email & password.
                    </p>
                </div>

                {/* Sign In Link */}
                <div className="text-center text-sm">
                    <span className="text-slate-600">Already have an account? </span>
                    <Link href="/login" className="text-slate-800 font-semibold hover:text-slate-900 transition">
                        Sign in
                    </Link>
                </div>
            </div>
        </div>
    )
}

