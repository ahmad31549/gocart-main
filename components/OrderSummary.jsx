import { PlusIcon, Trash2Icon, XIcon, CheckCircle2Icon } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react'
import AddressModal from './AddressModal';
import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { clearCart } from '@/lib/features/cart/cartSlice';
import { removeAddress } from '@/lib/features/address/addressSlice';

const OrderSummary = ({ totalPrice, items }) => {

    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || 'PKR ';
    const currencyFormatter = useMemo(() => new Intl.NumberFormat('en-PK', {
        style: 'currency',
        currency: 'PKR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }), [])
    const formatAmount = (value) => currencyFormatter.format(Number(value || 0))

    const router = useRouter();
    const dispatch = useDispatch();

    const addressList = useSelector(state => state.address.list);

    const [paymentMethod, setPaymentMethod] = useState('COD');
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [couponCodeInput, setCouponCodeInput] = useState('');
    const [coupon, setCoupon] = useState('');
    const [shippingCost, setShippingCost] = useState(0);
    const [shippingNote, setShippingNote] = useState('Free');
    const [isFirstOrder, setIsFirstOrder] = useState(true);
    const defaultOffers = useMemo(() => ({
        freeFirstOrder: true,
        flatPakistanEnabled: false,
        flatPakistanRate: 0
    }), [])

    const [offersConfig, setOffersConfig] = useState(defaultOffers)
    const [zones, setZones] = useState([])
    const [rates, setRates] = useState([])

    const loadFromStorage = (key, fallback = null) => {
        if (typeof window === 'undefined') return fallback
        try {
            const raw = localStorage.getItem(key)
            return raw ? JSON.parse(raw) : fallback
        } catch {
            return fallback
        }
    }

    const storageKeys = useMemo(() => ({
        zones: 'admin_shipping_zones',
        rates: 'admin_shipping_rates',
        offers: 'admin_shipping_offers',
        firstOrderFlag: 'hasPlacedOrder'
    }), [])

    const handleCouponCode = async (event) => {
        event.preventDefault();
        // Coupon logic implementation would go here
    }

    const handleRemoveAddress = (index, e) => {
        e.stopPropagation();
        dispatch(removeAddress(index));
        // Be careful with object equality here. Ideally use IDs, but sticking to logic.
        // If the removed address was selected, deselect it.
        // Since we don't have IDs, we might have an issue if we compare objects directly after array mutation
        // but for now let's just deselect if ANY address is removed to be safe or check if it matches in the old list.
        setSelectedAddress(null); 
        toast.success('Address removed');
    }

    const handlePlaceOrder = async (e) => {
        e.preventDefault();

        if (!selectedAddress) {
            toast.error('Please select a delivery address');
            return;
        }

        try {
            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    items,
                    address: selectedAddress,
                    totalPrice: coupon ? (totalPrice - (coupon.discount / 100 * totalPrice)) + shippingCost : totalPrice + shippingCost,
                    shippingCost,
                    paymentMethod
                }),
            });

            const data = await response.json();

            if (response.ok) {
                if (typeof window !== 'undefined') {
                    localStorage.setItem(storageKeys.firstOrderFlag, 'true')
                }
                dispatch(clearCart());
                toast.success('Your order has been placed successfully!');
                router.push('/orders');
            } else {
                toast.error(data.error || data.details || 'Failed to place order');
            }
        } catch (error) {
            console.error('Order placement error:', error);
            toast.error('Something went wrong. Please try again.');
        }
    }

    // Calculate final total
    const finalTotal = coupon ? (totalPrice - (coupon.discount / 100 * totalPrice)) + shippingCost : totalPrice + shippingCost;

    const resolveZone = (address) => {
        if (!address) return null
        const country = (address.country || '').toLowerCase().trim()
        return zones.find(z => (z.countries || []).some(c => (c || '').toLowerCase().trim() === country))
    }

    const resolveRate = (zoneId, subtotal) => {
        const zoneRates = rates.filter(r => r.zoneId === zoneId)
        const subtotalNum = Number(subtotal) || 0
        for (const rate of zoneRates) {
            const min = rate.minOrderValue === '' || rate.minOrderValue === null || rate.minOrderValue === undefined ? 0 : Number(rate.minOrderValue)
            const max = rate.maxOrderValue === '' || rate.maxOrderValue === null || rate.maxOrderValue === undefined || rate.maxOrderValue === '∞' ? Infinity : Number(rate.maxOrderValue)
            if (subtotalNum >= min && subtotalNum <= max) {
                return Number(rate.rate || 0)
            }
        }
        return null
    }

    useEffect(() => {
        const z = loadFromStorage(storageKeys.zones, [])
        const r = loadFromStorage(storageKeys.rates, [])
        const o = loadFromStorage(storageKeys.offers, defaultOffers)
        const firstFlag = loadFromStorage(storageKeys.firstOrderFlag, false)
        setZones(z || [])
        setRates(r || [])
        setOffersConfig({
            freeFirstOrder: o?.freeFirstOrder ?? defaultOffers.freeFirstOrder,
            flatPakistanEnabled: o?.flatPakistanEnabled ?? defaultOffers.flatPakistanEnabled,
            flatPakistanRate: o?.flatPakistanRate ?? defaultOffers.flatPakistanRate
        })
        setIsFirstOrder(!firstFlag)
    }, [storageKeys.offers, storageKeys.rates, storageKeys.zones, storageKeys.firstOrderFlag, defaultOffers])

    useEffect(() => {
        if (!selectedAddress) {
            setShippingCost(0)
            setShippingNote('Add an address to calculate shipping')
            return
        }

        if (offersConfig.freeFirstOrder && isFirstOrder) {
            setShippingCost(0)
            setShippingNote('Free shipping on your first order')
            return
        }

        const isPakistanAddress = (addr) => ((addr?.country || '').trim().toLowerCase() === 'pakistan')

        if (offersConfig.flatPakistanEnabled && isPakistanAddress(selectedAddress)) {
            const flatRate = Number(offersConfig.flatPakistanRate || 0)
            setShippingCost(flatRate)
            setShippingNote('Flat Pakistan rate applied')
            return
        }

        const zone = resolveZone(selectedAddress)
        if (!zone) {
            setShippingCost(0)
            setShippingNote('No zone match; shipping waived')
            return
        }

        const rate = resolveRate(zone.id, totalPrice)
        if (rate === null) {
            setShippingCost(0)
            setShippingNote('No rate configured; shipping waived')
            return
        }

        setShippingCost(rate)
        setShippingNote(`Rate applied for ${zone.name}`)
    }, [selectedAddress, totalPrice, zones, rates, offersConfig, isFirstOrder])

    return (
        <div className='w-full max-w-lg lg:max-w-[340px] bg-white border border-slate-200 text-slate-500 text-sm rounded-xl p-6 shadow-sm sticky top-24'>
            <h2 className='text-xl font-bold text-slate-800 mb-6'>Order Summary</h2>
            
            {/* Payment Method */}
            <div className="mb-6">
                <p className='text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3'>Payment Method</p>
                <div 
                    onClick={() => setPaymentMethod('COD')}
                    className={`border rounded-lg p-3 flex items-center justify-between cursor-pointer transition-all ${paymentMethod === 'COD' ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-200 hover:border-slate-300'}`}
                >
                    <div className="flex items-center gap-3">
                        <div className={`size-4 rounded-full border flex items-center justify-center ${paymentMethod === 'COD' ? 'border-indigo-600' : 'border-slate-300'}`}>
                            {paymentMethod === 'COD' && <div className="size-2 rounded-full bg-indigo-600" />}
                        </div>
                        <span className={`font-medium ${paymentMethod === 'COD' ? 'text-indigo-900' : 'text-slate-600'}`}>Cash on Delivery</span>
                    </div>
                    {paymentMethod === 'COD' && <CheckCircle2Icon size={18} className="text-indigo-600" />}
                </div>
            </div>
            
            {/* Address Selection with Enhanced UI */}
            <div className='mb-6'>
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2">
                        <div className="size-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </div>
                        <div>
                            <p className='text-sm font-bold text-slate-800'>Delivery Address</p>
                            <p className='text-xs text-slate-500'>Where should we deliver?</p>
                        </div>
                    </div>
                    {addressList.length > 0 && (
                        <button 
                            onClick={() => setShowAddressModal(true)} 
                            className="text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 flex items-center gap-1.5 transition-all px-3 py-2 rounded-lg shadow-md hover:shadow-lg active:scale-95"
                        >
                            <PlusIcon size={14} /> Add New
                        </button>
                    )}
                </div>

                <div className="space-y-3 max-h-[240px] overflow-y-auto custom-scrollbar pr-1">
                    {addressList.length === 0 ? (
                        <div 
                            onClick={() => setShowAddressModal(true)} 
                            className="relative border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center text-slate-500 cursor-pointer hover:border-indigo-400 hover:bg-gradient-to-br hover:from-indigo-50 hover:to-purple-50 transition-all group overflow-hidden"
                        >
                            {/* Background decoration */}
                            <div className="absolute inset-0 opacity-5">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500 rounded-full blur-3xl"></div>
                                <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500 rounded-full blur-3xl"></div>
                            </div>
                            
                            <div className="relative z-10 flex flex-col items-center">
                                <div className="size-16 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 group-hover:from-indigo-200 group-hover:to-purple-200 flex items-center justify-center mb-4 transition-all group-hover:scale-110 shadow-sm">
                                    <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                </div>
                                <p className="text-base font-bold text-slate-800 mb-1">Add Delivery Address</p>
                                <p className="text-xs text-slate-500 text-center max-w-[200px]">Click here to add where you want your order delivered</p>
                            </div>
                        </div>
                    ) : (
                        addressList.map((addr, index) => (
                            <div 
                                key={index}
                                onClick={() => setSelectedAddress(addr)}
                                className={`relative p-4 rounded-xl border-2 cursor-pointer group transition-all ${
                                    selectedAddress === addr 
                                        ? 'border-indigo-500 bg-gradient-to-br from-indigo-50 to-purple-50 shadow-md ring-2 ring-indigo-200' 
                                        : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50 hover:shadow-sm'
                                }`}
                            >
                                {/* Selected badge */}
                                {selectedAddress === addr && (
                                    <div className="absolute -top-2 -right-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg flex items-center gap-1">
                                        <CheckCircle2Icon size={10} />
                                        SELECTED
                                    </div>
                                )}
                                
                                <div className="flex items-start gap-3">
                                    <div className={`mt-1 rounded-full size-5 border-2 flex items-center justify-center shrink-0 transition-all ${
                                        selectedAddress === addr 
                                            ? 'border-indigo-600 bg-indigo-600' 
                                            : 'border-slate-300 group-hover:border-indigo-400'
                                    }`}>
                                        {selectedAddress === addr && (
                                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                            </svg>
                                        )}
                                    </div>
                                    <div className="flex-1 text-xs">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <p className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                                                    <svg className="w-3.5 h-3.5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                    </svg>
                                                    {addr.name}
                                                </p>
                                                <p className="text-indigo-600 font-mono text-xs mt-0.5 flex items-center gap-1">
                                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                                    </svg>
                                                    {addr.phone}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="bg-white/80 rounded-lg p-2 border border-slate-100">
                                            <p className="text-slate-600 leading-relaxed flex items-start gap-1.5">
                                                <svg className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                                <span>{addr.street}, {addr.city}, {addr.state} {addr.zip}</span>
                                            </p>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={(e) => handleRemoveAddress(index, e)}
                                        className="text-slate-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-all hover:scale-110 active:scale-95"
                                        title="Remove Address"
                                    >
                                        <Trash2Icon size={16} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Price Breakdown */}
            <div className='bg-slate-50 rounded-lg p-4 mb-6 space-y-2 border border-slate-100'>
                <div className='flex justify-between text-slate-500'>
                    <p>Subtotal</p>
                    <p className='font-medium text-slate-700'>{currency}{totalPrice.toLocaleString()}</p>
                </div>
                <div className='flex justify-between text-slate-500'>
                    <p>Shipping</p>
                    <div className="text-right">
                        <p className={`font-medium ${shippingCost === 0 ? 'text-green-600' : 'text-slate-700'}`}>
                            {shippingCost === 0 ? 'Free' : formatAmount(shippingCost)}
                        </p>
                        <p className="text-[11px] text-slate-400">{shippingNote}</p>
                    </div>
                </div>
                {coupon && (
                    <div className='flex justify-between text-green-600'>
                        <p>Discount</p>
                        <p>{`-${currency}${(coupon.discount / 100 * totalPrice).toFixed(2)}`}</p>
                    </div>
                )}
                <div className="h-px bg-slate-200 my-2" />
                <div className='flex justify-between text-base font-bold text-slate-900'>
                    <p>Total</p>
                    <p>{formatAmount(finalTotal)}</p>
                </div>
            </div>

            {/* Coupon */}
            <div className="mb-6">
                {
                    !coupon ? (
                        <form onSubmit={e => toast.promise(handleCouponCode(e), { loading: 'Checking Coupon...' })} className='flex gap-2'>
                            <input onChange={(e) => setCouponCodeInput(e.target.value)} value={couponCodeInput} type="text" placeholder='Coupon Code' className='border border-slate-300 p-2 rounded-lg w-full outline-none text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all' />
                            <button className='bg-slate-800 text-white px-4 rounded-lg text-xs font-semibold hover:bg-slate-900 active:scale-95 transition-all'>APPLY</button>
                        </form>
                    ) : (
                        <div className='w-full bg-green-50 border border-green-200 rounded-lg p-2 flex items-center justify-between text-xs text-green-700'>
                            <div className="flex items-center gap-2">
                                <CheckCircle2Icon size={14} />
                                <div>
                                    <p className="font-bold">{coupon.code.toUpperCase()}</p>
                                    <p className="text-[10px]">{coupon.description}</p>
                                </div>
                            </div>
                            <button onClick={() => setCoupon('')} className="p-1 hover:bg-green-100 rounded text-green-600">
                                <XIcon size={14} />
                            </button>
                        </div>
                    )
                }
            </div>

            <button onClick={handlePlaceOrder} className='w-full bg-slate-900 text-white py-3.5 rounded-xl font-bold hover:bg-slate-800 active:scale-95 transition-all shadow-lg shadow-slate-900/20 flex items-center justify-center gap-2'>
                PLACE ORDER
            </button>

            {showAddressModal && <AddressModal setShowAddressModal={setShowAddressModal} />}

        </div>
    )
}

export default OrderSummary