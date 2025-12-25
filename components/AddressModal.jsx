'use client'
import { XIcon, MapPinIcon, UserIcon, PhoneIcon, HomeIcon } from "lucide-react"
import { useState, useCallback } from "react"
import { toast } from "react-hot-toast"
import { useDispatch } from "react-redux"
import { addAddress } from "@/lib/features/address/addressSlice"

// Move InputField outside to prevent re-creation on every render
const InputField = ({ name, type = "text", placeholder, label, icon: Icon, helpText, value, onChange, error }) => (
    <div className="flex flex-col gap-1.5 w-full">
        <label className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
            {Icon && <Icon size={16} className="text-slate-500" />}
            {label}
        </label>
        <input 
            name={name} 
            onChange={onChange} 
            value={value} 
            className={`p-3 px-4 outline-none border ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'} focus:ring-2 rounded-lg text-sm transition-all`}
            type={type} 
            placeholder={placeholder}
        />
        {error && (
            <p className="text-xs text-red-500 flex items-center gap-1">
                <span className="font-medium">⚠</span> {error}
            </p>
        )}
        {helpText && !error && (
            <p className="text-xs text-slate-400">{helpText}</p>
        )}
    </div>
)

const AddressModal = ({ setShowAddressModal }) => {

    const [address, setAddress] = useState(() => {
        let initialData = {
            name: '',
            email: '',
            street: '',
            city: '',
            state: '',
            zip: '',
            country: 'Pakistan',
            phone: ''
        }
        
        if (typeof window !== 'undefined') {
            const userStr = localStorage.getItem('user')
            if (userStr) {
                try {
                    const user = JSON.parse(userStr)
                    initialData.name = user.name || ''
                    initialData.email = user.email || ''
                } catch(e) {}
            }
        }
        return initialData
    })

    const [errors, setErrors] = useState({})

    const handleAddressChange = useCallback((e) => {
        const { name, value } = e.target
        setAddress(prev => ({
            ...prev,
            [name]: value
        }))
        // Clear error when user starts typing
        setErrors(prev => {
            if (prev[name]) {
                const newErrors = { ...prev }
                delete newErrors[name]
                return newErrors
            }
            return prev
        })
    }, [])

    const dispatch = useDispatch()

    const validateForm = () => {
        const newErrors = {}
        
        if (!address.name.trim()) {
            newErrors.name = 'Name is required'
        }
        
        if (!address.phone.trim()) {
            newErrors.phone = 'Phone number is required'
        } else if (!/^[\d\s\+\-\(\)]+$/.test(address.phone)) {
            newErrors.phone = 'Invalid phone number'
        }
        
        if (!address.street.trim()) {
            newErrors.street = 'Complete address is required'
        }
        
        if (!address.city.trim()) {
            newErrors.city = 'City is required'
        }
        
        if (!address.state) {
            newErrors.state = 'Please select a province'
        }
        
        return newErrors
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        
        const formErrors = validateForm()
        if (Object.keys(formErrors).length > 0) {
            setErrors(formErrors)
            toast.error('Please fill all required fields correctly')
            return
        }
        
        dispatch(addAddress(address))
        setShowAddressModal(false)
        toast.success("✅ Address saved successfully!")
    }

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-blue-50">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                            <MapPinIcon size={22} className="text-indigo-600" />
                            Add Delivery Address
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">Fill in your delivery details below</p>
                    </div>
                    <button 
                        type="button" 
                        onClick={() => setShowAddressModal(false)}
                        className="p-2 text-slate-400 hover:text-slate-600 hover:bg-white rounded-full transition-colors"
                    >
                        <XIcon size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto custom-scrollbar">
                    
                    {/* Contact Info Section */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide border-b pb-2">Contact Information</h3>
                        
                        <InputField 
                            name="name" 
                            label="Full Name *" 
                            placeholder="e.g. Ahmed Khan" 
                            icon={UserIcon}
                            helpText="Enter your complete name"
                            value={address.name}
                            onChange={handleAddressChange}
                            error={errors.name}
                        />
                        
                        <InputField 
                            name="phone" 
                            type="tel" 
                            label="Phone Number *" 
                            placeholder="+92 300 1234567" 
                            icon={PhoneIcon}
                            helpText="We'll call you for delivery confirmation"
                            value={address.phone}
                            onChange={handleAddressChange}
                            error={errors.phone}
                        />
                    </div>

                    {/* Address Section */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide border-b pb-2">Delivery Location</h3>
                        
                        <InputField 
                            name="street" 
                            label="Complete Address *" 
                            placeholder="House # 123, Street 5, F-11 Markaz" 
                            icon={HomeIcon}
                            helpText="Include house/flat number, street, and area"
                            value={address.street}
                            onChange={handleAddressChange}
                            error={errors.street}
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <InputField 
                                name="city" 
                                label="City *" 
                                placeholder="e.g. Islamabad"
                                icon={MapPinIcon}
                                value={address.city}
                                onChange={handleAddressChange}
                                error={errors.city}
                            />
                            <InputField 
                                name="zip" 
                                label="Postal Code" 
                                placeholder="e.g. 44000"
                                value={address.zip}
                                onChange={handleAddressChange}
                                error={errors.zip}
                            />
                        </div>

                        <div className="flex flex-col gap-2 w-full">
                            <label className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                                <MapPinIcon size={16} className="text-slate-500" />
                                Province / State *
                            </label>
                            <select 
                                name="state" 
                                value={address.state} 
                                onChange={handleAddressChange}
                                className={`p-3 px-4 outline-none border ${errors.state ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'} focus:ring-2 rounded-lg text-sm transition-all bg-white`}
                            >
                                <option value="">-- Select Your Province --</option>
                                <option value="Punjab">Punjab</option>
                                <option value="Sindh">Sindh</option>
                                <option value="KPK">Khyber Pakhtunkhwa (KPK)</option>
                                <option value="Balochistan">Balochistan</option>
                                <option value="Islamabad">Islamabad Capital Territory</option>
                                <option value="Gilgit-Baltistan">Gilgit-Baltistan</option>
                                <option value="AJK">Azad Jammu & Kashmir (AJK)</option>
                            </select>
                            {errors.state && (
                                <p className="text-xs text-red-500 flex items-center gap-1">
                                    <span className="font-medium">⚠</span> {errors.state}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-5 border-t border-slate-100 bg-slate-50 flex gap-3 justify-between items-center">
                    <p className="text-xs text-slate-500">* Required fields</p>
                    <div className="flex gap-3">
                        <button 
                            type="button" 
                            onClick={() => setShowAddressModal(false)}
                            className="px-5 py-2.5 text-slate-600 font-medium hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors text-sm"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="px-8 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 active:scale-95 transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-2"
                        >
                            <MapPinIcon size={16} />
                            Save Address
                        </button>
                    </div>
                </div>
            </form>
        </div>
    )
}

export default AddressModal