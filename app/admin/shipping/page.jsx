'use client'
import { useEffect, useMemo, useState } from "react"
import { PlusIcon, EditIcon, TrashIcon, MapPinIcon } from "lucide-react"
import toast from "react-hot-toast"
import Loading from "@/components/Loading"

export default function AdminShipping() {
    const currencySymbol = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || 'PKR'
    const currencyFormatter = new Intl.NumberFormat('en-PK', {
        style: 'currency',
        currency: 'PKR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    })

    const formatAmount = (value, { allowUnlimited = false } = {}) => {
        if (value === '' || value === null || value === undefined) {
            return '—'
        }
        const num = Number(value)
        if (Number.isNaN(num)) {
            return allowUnlimited && value === '∞' ? 'No cap' : `${currencySymbol} ${value}`
        }
        return currencyFormatter.format(num)
    }
    const [zones, setZones] = useState([])
    const [rates, setRates] = useState([])
    const [loading, setLoading] = useState(true)
    const [showZoneModal, setShowZoneModal] = useState(false)
    const [showRateModal, setShowRateModal] = useState(false)
    const [editingZone, setEditingZone] = useState(null)
    const [editingRate, setEditingRate] = useState(null)

    const [zoneData, setZoneData] = useState({
        name: '',
        countries: [],
        isActive: true
    })

    const [rateData, setRateData] = useState({
        zoneId: '',
        name: '',
        minOrderValue: '',
        maxOrderValue: '',
        rate: '',
        estimatedDays: '',
        isActive: true
    })

    const storageKeys = useMemo(() => ({
        zones: 'admin_shipping_zones',
        rates: 'admin_shipping_rates',
        offers: 'admin_shipping_offers'
    }), [])

    const loadFromStorage = (key, fallback = []) => {
        if (typeof window === 'undefined') return fallback
        try {
            const raw = localStorage.getItem(key)
            return raw ? JSON.parse(raw) : fallback
        } catch {
            return fallback
        }
    }

    const saveToStorage = (key, data) => {
        if (typeof window === 'undefined') return
        try {
            localStorage.setItem(key, JSON.stringify(data))
        } catch {
            // ignore quota errors
        }
    }

    const fetchZones = async () => {
        const stored = loadFromStorage(storageKeys.zones, [])
        setZones(stored)
        setLoading(false)
    }

    const fetchRates = async () => {
        const stored = loadFromStorage(storageKeys.rates, [])
        setRates(stored)
    }

    const defaultOffers = useMemo(() => ({
        freeFirstOrder: true,
        flatPakistanEnabled: false,
        flatPakistanRate: ''
    }), [])

    const [offers, setOffers] = useState(() => {
        const stored = loadFromStorage(storageKeys.offers, defaultOffers)
        return {
            freeFirstOrder: stored?.freeFirstOrder ?? defaultOffers.freeFirstOrder,
            flatPakistanEnabled: stored?.flatPakistanEnabled ?? defaultOffers.flatPakistanEnabled,
            flatPakistanRate: stored?.flatPakistanRate ?? defaultOffers.flatPakistanRate
        }
    })

    const handleSaveOffers = () => {
        const normalized = {
            ...offers,
            flatPakistanRate: offers.flatPakistanRate === '' ? '' : Number(offers.flatPakistanRate)
        }
        saveToStorage(storageKeys.offers, normalized)
        
        // Dispatch custom event for instant updates in cart page
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('shippingOffersUpdated', { detail: normalized }))
        }
        
        toast.success('Offers updated')
    }

    const handleZoneSubmit = async (e) => {
        e.preventDefault()
        try {
            const newZones = editingZone
                ? zones.map(z => z.id === editingZone.id ? { ...editingZone, ...zoneData } : z)
                : [...zones, { ...zoneData, id: editingZone?.id || `zone_${Date.now()}` }]

            saveToStorage(storageKeys.zones, newZones)
            setZones(newZones)
            toast.success(editingZone ? 'Shipping zone updated' : 'Shipping zone added')
            setShowZoneModal(false)
            setEditingZone(null)
            setZoneData({ name: '', countries: [], isActive: true })
            fetchZones()
        } catch (error) {
            toast.error('Failed to save zone')
        }
    }

    const handleRateSubmit = async (e) => {
        e.preventDefault()
        try {
            if (!rateData.zoneId) {
                toast.error('Select a zone first')
                return
            }

            const newRates = editingRate
                ? rates.map(r => r.id === editingRate.id ? { ...editingRate, ...rateData } : r)
                : [...rates, { ...rateData, id: editingRate?.id || `rate_${Date.now()}` }]

            saveToStorage(storageKeys.rates, newRates)
            setRates(newRates)
            toast.success(editingRate ? 'Shipping rate updated' : 'Shipping rate added')
            setShowRateModal(false)
            setEditingRate(null)
            setRateData({ zoneId: '', name: '', minOrderValue: '', maxOrderValue: '', rate: '', estimatedDays: '', isActive: true })
            fetchRates()
        } catch (error) {
            toast.error('Failed to save rate')
        }
    }

    const handleDeleteZone = async (id) => {
        if (!confirm('Delete this shipping zone? All rates will be deleted too.')) return
        try {
            const filteredZones = zones.filter(z => z.id !== id)
            const filteredRates = rates.filter(r => r.zoneId !== id)
            saveToStorage(storageKeys.zones, filteredZones)
            saveToStorage(storageKeys.rates, filteredRates)
            setZones(filteredZones)
            setRates(filteredRates)
            toast.success('Zone deleted')
        } catch (error) {
            toast.error('Failed to delete zone')
        }
    }

    const handleDeleteRate = async (id) => {
        if (!confirm('Delete this shipping rate?')) return
        try {
            const filteredRates = rates.filter(r => r.id !== id)
            saveToStorage(storageKeys.rates, filteredRates)
            setRates(filteredRates)
            toast.success('Rate deleted')
        } catch (error) {
            toast.error('Failed to delete rate')
        }
    }

    useEffect(() => {
        fetchZones()
        fetchRates()
    }, [])

    if (loading) return <Loading />

    return (
        <div className="relative min-h-full bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-700 pb-16">
            <div className="relative z-10 mx-auto max-w-6xl">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between mb-10">
                    <div className="space-y-2">
                        <p className="text-xs uppercase tracking-[0.35em] text-slate-400 font-semibold">Logistics Control</p>
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl md:text-4xl font-bold text-slate-900">Shipping & Delivery</h1>
                            <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700 border border-green-100">Live</span>
                        </div>
                        <p className="text-slate-500 max-w-2xl">Orchestrate global delivery with precise zones, tiered rates, and predictable SLAs for every market you serve.</p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <button
                            onClick={() => { setShowZoneModal(true); setEditingZone(null); setZoneData({ name: '', countries: [], isActive: true }) }}
                            className="inline-flex items-center gap-2 rounded-full bg-slate-900 text-white px-4 py-2.5 text-sm font-semibold shadow-lg shadow-slate-900/10 hover:-translate-y-0.5 transition"
                        >
                            <PlusIcon size={18} /> Add Zone
                        </button>
                        <button
                            onClick={() => { setShowRateModal(true); setEditingRate(null); setRateData({ zoneId: '', name: '', minOrderValue: '', maxOrderValue: '', rate: '', estimatedDays: '', isActive: true }) }}
                            className="inline-flex items-center gap-2 rounded-full bg-blue-600 text-white px-4 py-2.5 text-sm font-semibold shadow-lg shadow-blue-600/20 hover:-translate-y-0.5 transition"
                        >
                            <PlusIcon size={18} /> Add Rate
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    <div className="col-span-1 lg:col-span-1 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                        <p className="text-sm font-semibold text-slate-900 mb-1">Active Zones</p>
                        <p className="text-3xl font-bold text-slate-900">{zones.length || '—'}</p>
                        <p className="text-xs text-slate-500 mt-1">Regions ready to route orders.</p>
                    </div>
                    <div className="col-span-1 lg:col-span-1 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                        <p className="text-sm font-semibold text-slate-900 mb-1">Defined Rates</p>
                        <p className="text-3xl font-bold text-slate-900">{rates.length || '—'}</p>
                        <p className="text-xs text-slate-500 mt-1">Pricing tiers available to customers.</p>
                    </div>
                    <div className="col-span-1 lg:col-span-1 bg-gradient-to-r from-blue-600 to-slate-900 rounded-2xl shadow-sm p-6 text-white">
                        <p className="text-sm font-semibold mb-1">Global Coverage</p>
                        <p className="text-lg font-semibold opacity-90">Design zones per market. Apply rate ladders that align with your SLAs and compliance policies.</p>
                        <p className="text-xs text-blue-100 mt-3">Tip: create regional zones (NA / EU / APAC) to keep ETAs predictable.</p>
                    </div>
                </div>

                {/* Offers */}
                <div className="mb-8 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h2 className="text-xl font-semibold text-slate-900">Shipping Offers</h2>
                            <p className="text-sm text-slate-500">Control first-order free shipping and custom promos.</p>
                        </div>
                        <button
                            onClick={handleSaveOffers}
                            className="inline-flex items-center gap-2 rounded-full bg-slate-900 text-white px-4 py-2 text-sm font-semibold shadow-sm hover:-translate-y-0.5 transition"
                        >
                            Save Offers
                        </button>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div className="flex items-center gap-3 p-4 rounded-xl border border-slate-100 bg-slate-50/80">
                            <input
                                id="freeFirstOrder"
                                type="checkbox"
                                checked={offers.freeFirstOrder}
                                onChange={(e) => setOffers({ ...offers, freeFirstOrder: e.target.checked })}
                                className="w-4 h-4"
                            />
                            <label htmlFor="freeFirstOrder" className="text-sm text-slate-800">
                                Free shipping on first order
                                <p className="text-xs text-slate-500">Automatically waives shipping for a customer’s first checkout.</p>
                            </label>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl border border-slate-100 bg-slate-50/80">
                            <div className="flex items-center gap-2 sm:col-span-2">
                                <input
                                    id="flatPakistanEnabled"
                                    type="checkbox"
                                    checked={offers.flatPakistanEnabled}
                                    onChange={(e) => setOffers({ ...offers, flatPakistanEnabled: e.target.checked })}
                                    className="w-4 h-4"
                                />
                                <label htmlFor="flatPakistanEnabled" className="text-sm text-slate-800">
                                    Fixed rate for all Pakistan orders
                                    <p className="text-xs text-slate-500">Applies one flat fee regardless of zone.</p>
                                </label>
                            </div>
                            <div className="sm:col-span-2">
                                <label className="text-sm font-semibold text-slate-800">Flat rate amount ({currencySymbol})</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={offers.flatPakistanRate}
                                    onChange={(e) => setOffers({ ...offers, flatPakistanRate: e.target.value })}
                                    disabled={!offers.flatPakistanEnabled}
                                    className="mt-1 w-full p-3 border border-slate-200 rounded-xl focus:border-slate-400 focus:ring-2 focus:ring-slate-100 outline-none transition disabled:bg-slate-100 disabled:text-slate-400"
                                    placeholder="e.g. 250"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Shipping Zones */}
                <div className="mb-8 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h2 className="text-xl font-semibold text-slate-900">Shipping Zones</h2>
                            <p className="text-sm text-slate-500">Group destinations to streamline eligibility and lead times.</p>
                        </div>
                        <button
                            onClick={() => { setShowZoneModal(true); setEditingZone(null); setZoneData({ name: '', countries: [], isActive: true }) }}
                            className="hidden sm:inline-flex items-center gap-2 rounded-full bg-slate-900 text-white px-4 py-2 text-sm font-semibold shadow-sm hover:-translate-y-0.5 transition"
                        >
                            <PlusIcon size={16} /> Add Zone
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {zones.length === 0 ? (
                            <div className="col-span-full text-center py-10">
                                <div className="mx-auto mb-3 h-10 w-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center">
                                    <MapPinIcon size={20} />
                                </div>
                                <p className="text-sm text-slate-500">No shipping zones yet. Start with your primary regions.</p>
                            </div>
                        ) : (
                            zones.map((zone) => (
                                <div key={zone.id} className="border border-slate-100 rounded-xl p-4 bg-slate-50/60">
                                    <div className="flex items-start justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            <MapPinIcon size={18} className="text-slate-500" />
                                            <h3 className="font-semibold text-slate-900">{zone.name}</h3>
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={() => { setEditingZone(zone); setZoneData(zone); setShowZoneModal(true) }} className="text-blue-600 hover:text-blue-700">
                                                <EditIcon size={16} />
                                            </button>
                                            <button onClick={() => handleDeleteZone(zone.id)} className="text-red-500 hover:text-red-600">
                                                <TrashIcon size={16} />
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-sm text-slate-600 mb-2">
                                        Countries: {zone.countries?.join(', ') || 'None'}
                                    </p>
                                    <span className={`text-xs px-2 py-1 rounded-full font-semibold ${zone.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {zone.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Shipping Rates */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h2 className="text-xl font-semibold text-slate-900">Shipping Rates</h2>
                            <p className="text-sm text-slate-500">Price bands mapped to zones and cart totals.</p>
                        </div>
                        <button
                            onClick={() => { setShowRateModal(true); setEditingRate(null); setRateData({ zoneId: '', name: '', minOrderValue: '', maxOrderValue: '', rate: '', estimatedDays: '', isActive: true }) }}
                            className="hidden sm:inline-flex items-center gap-2 rounded-full bg-blue-600 text-white px-4 py-2 text-sm font-semibold shadow-sm hover:-translate-y-0.5 transition"
                        >
                            <PlusIcon size={16} /> Add Rate
                        </button>
                    </div>
                    <div className="overflow-x-auto rounded-xl border border-slate-100">
                        <table className="min-w-full bg-white text-sm">
                            <thead className="bg-slate-50/60">
                                <tr>
                                    <th className="py-3 px-4 text-left font-semibold text-slate-600">Name</th>
                                    <th className="py-3 px-4 text-left font-semibold text-slate-600">Zone</th>
                                    <th className="py-3 px-4 text-left font-semibold text-slate-600">Order Value Range</th>
                                    <th className="py-3 px-4 text-left font-semibold text-slate-600">Rate</th>
                                    <th className="py-3 px-4 text-left font-semibold text-slate-600">Est. Days</th>
                                    <th className="py-3 px-4 text-left font-semibold text-slate-600">Status</th>
                                    <th className="py-3 px-4 text-left font-semibold text-slate-600">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {rates.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="py-8 text-center text-slate-400">
                                            No shipping rates yet. Add your first rate to go live.
                                        </td>
                                    </tr>
                                ) : (
                                    rates.map((rate) => (
                                        <tr key={rate.id} className="hover:bg-slate-50/60">
                                            <td className="py-3 px-4 font-medium text-slate-900">{rate.name}</td>
                                            <td className="py-3 px-4 text-slate-800">
                                                {zones.find(z => z.id === rate.zoneId)?.name || '-'}
                                            </td>
                                            <td className="py-3 px-4 text-slate-800">
                                                {formatAmount(rate.minOrderValue ?? 0)} - {formatAmount(rate.maxOrderValue ?? '∞', { allowUnlimited: true })}
                                            </td>
                                            <td className="py-3 px-4 font-semibold text-slate-900">{formatAmount(rate.rate)}</td>
                                            <td className="py-3 px-4 text-slate-800">{rate.estimatedDays} days</td>
                                            <td className="py-3 px-4">
                                                <span className={`text-xs px-2 py-1 rounded-full font-semibold ${rate.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                    {rate.isActive ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="flex gap-2">
                                                    <button onClick={() => { setEditingRate(rate); setRateData(rate); setShowRateModal(true) }} className="text-blue-600 hover:text-blue-700">
                                                        <EditIcon size={18} />
                                                    </button>
                                                    <button onClick={() => handleDeleteRate(rate.id)} className="text-red-500 hover:text-red-600">
                                                        <TrashIcon size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Zone Modal */}
            {showZoneModal && (
                <div className="fixed inset-0 bg-white/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-xl w-full p-6">
                        <h2 className="text-2xl font-semibold text-slate-900 mb-1">{editingZone ? 'Edit' : 'Add'} Shipping Zone</h2>
                        <p className="text-sm text-slate-500 mb-4">Name the region and add the markets it covers.</p>
                        <form onSubmit={handleZoneSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Zone Name</label>
                                <input
                                    type="text"
                                    value={zoneData.name}
                                    onChange={(e) => setZoneData({ ...zoneData, name: e.target.value })}
                                    className="w-full p-3 border border-slate-200 rounded-xl focus:border-slate-400 focus:ring-2 focus:ring-slate-100 outline-none transition"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Countries (comma separated)</label>
                                <input
                                    type="text"
                                    value={zoneData.countries?.join(', ')}
                                    onChange={(e) => setZoneData({ ...zoneData, countries: e.target.value.split(',').map(c => c.trim()) })}
                                    placeholder="US, CA, UK"
                                    className="w-full p-3 border border-slate-200 rounded-xl focus:border-slate-400 focus:ring-2 focus:ring-slate-100 outline-none transition"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={zoneData.isActive}
                                    onChange={(e) => setZoneData({ ...zoneData, isActive: e.target.checked })}
                                    className="w-4 h-4"
                                />
                                <label className="text-sm text-slate-700">Active</label>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3 pt-2">
                                <button type="submit" className="flex-1 bg-slate-900 text-white px-4 py-3 rounded-xl font-semibold shadow-sm hover:-translate-y-0.5 transition">
                                    {editingZone ? 'Update Zone' : 'Add Zone'}
                                </button>
                                <button type="button" onClick={() => { setShowZoneModal(false); setEditingZone(null) }} className="flex-1 bg-slate-100 text-slate-700 px-4 py-3 rounded-xl font-semibold hover:bg-slate-200 transition">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Rate Modal */}
            {showRateModal && (
                <div className="fixed inset-0 bg-white/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-2xl w-full p-6">
                        <h2 className="text-2xl font-semibold text-slate-900 mb-1">{editingRate ? 'Edit' : 'Add'} Shipping Rate</h2>
                        <p className="text-sm text-slate-500 mb-4">Attach rate logic to a zone with thresholds and ETAs.</p>
                        <form onSubmit={handleRateSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Rate Name</label>
                                <input
                                    type="text"
                                    value={rateData.name}
                                    onChange={(e) => setRateData({ ...rateData, name: e.target.value })}
                                    className="w-full p-3 border border-slate-200 rounded-xl focus:border-slate-400 focus:ring-2 focus:ring-slate-100 outline-none transition"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Zone</label>
                                <select
                                    value={rateData.zoneId}
                                    onChange={(e) => setRateData({ ...rateData, zoneId: e.target.value })}
                                    className="w-full p-3 border border-slate-200 rounded-xl focus:border-slate-400 focus:ring-2 focus:ring-slate-100 outline-none transition"
                                    required
                                >
                                    <option value="">Select Zone</option>
                                    {zones.map(zone => (
                                        <option key={zone.id} value={zone.id}>{zone.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Min Order Value</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={rateData.minOrderValue}
                                        onChange={(e) => setRateData({ ...rateData, minOrderValue: e.target.value })}
                                        className="w-full p-3 border border-slate-200 rounded-xl focus:border-slate-400 focus:ring-2 focus:ring-slate-100 outline-none transition"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Max Order Value</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={rateData.maxOrderValue}
                                        onChange={(e) => setRateData({ ...rateData, maxOrderValue: e.target.value })}
                                        className="w-full p-3 border border-slate-200 rounded-xl focus:border-slate-400 focus:ring-2 focus:ring-slate-100 outline-none transition"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Shipping Rate ({currencySymbol})</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={rateData.rate}
                                        onChange={(e) => setRateData({ ...rateData, rate: e.target.value })}
                                        className="w-full p-3 border border-slate-200 rounded-xl focus:border-slate-400 focus:ring-2 focus:ring-slate-100 outline-none transition"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Est. Delivery Days</label>
                                    <input
                                        type="number"
                                        value={rateData.estimatedDays}
                                        onChange={(e) => setRateData({ ...rateData, estimatedDays: e.target.value })}
                                        className="w-full p-3 border border-slate-200 rounded-xl focus:border-slate-400 focus:ring-2 focus:ring-slate-100 outline-none transition"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={rateData.isActive}
                                    onChange={(e) => setRateData({ ...rateData, isActive: e.target.checked })}
                                    className="w-4 h-4"
                                />
                                <label className="text-sm text-slate-700">Active</label>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3 pt-2">
                                <button type="submit" className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-xl font-semibold shadow-sm hover:-translate-y-0.5 transition">
                                    {editingRate ? 'Update Rate' : 'Add Rate'}
                                </button>
                                <button type="button" onClick={() => { setShowRateModal(false); setEditingRate(null) }} className="flex-1 bg-slate-100 text-slate-700 px-4 py-3 rounded-xl font-semibold hover:bg-slate-200 transition">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}









