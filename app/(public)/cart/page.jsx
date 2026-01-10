'use client'
import Counter from "@/components/Counter";
import AddressModal from "@/components/AddressModal";
import { deleteItemFromCart } from "@/lib/features/cart/cartSlice";
import { setProduct } from "@/lib/features/product/productSlice";
import { clearCart } from "@/lib/features/cart/cartSlice";
import { loadUserAddresses } from "@/lib/features/address/addressSlice";
import { Trash2Icon, HelpCircleIcon, PlusIcon, CheckCircle2Icon, MapPinIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function Cart() {

    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || 'PKR ';
    
    const { cartItems } = useSelector(state => state.cart);
    const products = useSelector(state => state.product.list);
    const addressList = useSelector(state => state.address.list);

    const dispatch = useDispatch();
    const router = useRouter();

    const [cartArray, setCartArray] = useState([]);
    const [totalPrice, setTotalPrice] = useState(0);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);

    // Form states
    const [email, setEmail] = useState('');
    const [newsletter, setNewsletter] = useState(true);
    const [country, setCountry] = useState('Pakistan');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [address, setAddress] = useState('');
    const [city, setCity] = useState('');
    const [postalCode, setPostalCode] = useState('');
    const [phone, setPhone] = useState('');
    const [saveInfo, setSaveInfo] = useState(false);
    const [shippingMethod, setShippingMethod] = useState('Standard');
    const [paymentMethod, setPaymentMethod] = useState('COD');
    const [billingAddress, setBillingAddress] = useState('same');
    const [discountCode, setDiscountCode] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [shippingCost, setShippingCost] = useState(99);
    const [shippingNote, setShippingNote] = useState('');
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [useSavedAddress, setUseSavedAddress] = useState(false);
    const [isNewUser, setIsNewUser] = useState(true);
    const [shippingOffers, setShippingOffers] = useState({
        freeFirstOrder: true,
        flatPakistanEnabled: false,
        flatPakistanRate: 0
    });

    const createCartArray = () => {
        setTotalPrice(0);
        const cartArray = [];
        for (const [key, value] of Object.entries(cartItems)) {
            const product = products.find(product => product.id === key);
            if (product) {
                cartArray.push({
                    ...product,
                    quantity: value,
                });
                setTotalPrice(prev => prev + product.price * value);
            }
        }
        setCartArray(cartArray);
    }

    const handleDeleteItemFromCart = (productId) => {
        dispatch(deleteItemFromCart({ productId }))
        toast.success('Item removed from cart');
    }

    // Fetch products if not available in Redux
    useEffect(() => {
        const fetchProducts = async () => {
            if (products.length === 0) {
                setLoading(true);
                try {
                    const response = await fetch('/api/products');
                    if (response.ok) {
                        const data = await response.json();
                        if (data.products) {
                            dispatch(setProduct(data.products));
                        }
                    }
                } catch (error) {
                    console.error("Failed to fetch products for cart:", error);
                } finally {
                    setLoading(false);
                }
            } else {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [dispatch, products.length]);

    useEffect(() => {
        if (products.length > 0) {
            createCartArray();
        }
    }, [cartItems, products]);

    // Load shipping offers from localStorage
    const loadShippingOffers = () => {
        if (typeof window === 'undefined') return;
        try {
            const stored = localStorage.getItem('admin_shipping_offers');
            if (stored) {
                const offers = JSON.parse(stored);
                setShippingOffers({
                    freeFirstOrder: offers?.freeFirstOrder ?? true,
                    flatPakistanEnabled: offers?.flatPakistanEnabled ?? false,
                    flatPakistanRate: offers?.flatPakistanRate ?? 0
                });
            }
        } catch (e) {
            console.error('Error loading shipping offers:', e);
        }
    };

    // Load saved user info and addresses
    useEffect(() => {
        if (typeof window !== 'undefined') {
            dispatch(loadUserAddresses());
            loadShippingOffers();
            
            const userStr = localStorage.getItem('user');
            if (userStr) {
                try {
                    const userData = JSON.parse(userStr);
                    setUser(userData);
                    setEmail(userData.email || '');
                    const nameParts = (userData.name || '').split(' ');
                    setFirstName(nameParts[0] || '');
                    setLastName(nameParts.slice(1).join(' ') || '');
                } catch(e) {}
            }
            
            // Check if user has placed orders before
            const hasPlacedOrder = localStorage.getItem('hasPlacedOrder');
            setIsNewUser(!hasPlacedOrder);
        }
    }, [dispatch]);

    // Listen for localStorage changes (when admin updates shipping settings)
    useEffect(() => {
        if (typeof window === 'undefined') return;
        
        const handleStorageChange = (e) => {
            if (e.key === 'admin_shipping_offers') {
                loadShippingOffers();
            }
        };
        
        const handleCustomEvent = (e) => {
            if (e.detail) {
                setShippingOffers(e.detail);
            } else {
                loadShippingOffers();
            }
        };
        
        // Listen for storage events (from other tabs/windows)
        window.addEventListener('storage', handleStorageChange);
        
        // Listen for custom event (from same tab)
        window.addEventListener('shippingOffersUpdated', handleCustomEvent);
        
        // Poll for changes in same tab (fallback, since storage event doesn't fire in same tab)
        const interval = setInterval(() => {
            loadShippingOffers();
        }, 500); // Check every 500ms for instant updates
        
        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('shippingOffersUpdated', handleCustomEvent);
            clearInterval(interval);
        };
    }, []);

    // Auto-fill form when saved address is selected
    useEffect(() => {
        if (selectedAddress && useSavedAddress) {
            setFirstName(selectedAddress.name?.split(' ')[0] || '');
            setLastName(selectedAddress.name?.split(' ').slice(1).join(' ') || '');
            setAddress(selectedAddress.street || '');
            setCity(selectedAddress.city || '');
            setPostalCode(selectedAddress.zip || '');
            setPhone(selectedAddress.phone || '');
            setCountry(selectedAddress.country || 'Pakistan');
        }
    }, [selectedAddress, useSavedAddress]);

    // Calculate shipping cost based on offers and address
    useEffect(() => {
        const currentCountry = useSavedAddress && selectedAddress 
            ? selectedAddress.country 
            : country;
        
        const isPakistan = (currentCountry || '').toLowerCase().trim() === 'pakistan';
        
        // Priority 1: Free shipping on first order
        if (shippingOffers.freeFirstOrder && isNewUser) {
            setShippingCost(0);
            setShippingNote('Free shipping on your first order');
            return;
        }
        
        // Priority 2: Fixed rate for Pakistan
        if (shippingOffers.flatPakistanEnabled && isPakistan) {
            const flatRate = Number(shippingOffers.flatPakistanRate) || 0;
            setShippingCost(flatRate);
            setShippingNote('Fixed rate for Pakistan');
            return;
        }
        
        // Default shipping cost
        setShippingCost(99);
        setShippingNote('Standard shipping');
    }, [shippingOffers, isNewUser, country, useSavedAddress, selectedAddress]);

    const handleApplyDiscount = async (e) => {
        e.preventDefault();
        
        if (!discountCode.trim()) {
            toast.error('Please enter a discount code');
            return;
        }

        try {
            // Get user info for validation
            let userId = null;
            if (typeof window !== 'undefined') {
                const userStr = localStorage.getItem('user');
                if (userStr) {
                    try {
                        const user = JSON.parse(userStr);
                        userId = user.id;
                    } catch(e) {}
                }
                
                // Check if user has placed orders before
                const hasPlacedOrder = localStorage.getItem('hasPlacedOrder');
                setIsNewUser(!hasPlacedOrder);
            }

            const response = await fetch('/api/coupons/validate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    code: discountCode.trim(),
                    userId,
                    isNewUser
                }),
            });

            const data = await response.json();

            if (data.success && data.coupon) {
                setAppliedCoupon(data.coupon);
                toast.success(`Coupon "${data.coupon.code}" applied successfully!`);
            } else {
                setAppliedCoupon(null);
                toast.error(data.error || 'Invalid coupon code');
            }
        } catch (error) {
            console.error('Coupon validation error:', error);
            toast.error('Failed to validate coupon. Please try again.');
            setAppliedCoupon(null);
        }
    }

    const handleRemoveCoupon = () => {
        setAppliedCoupon(null);
        setDiscountCode('');
        toast.success('Coupon removed');
    }

    const handleCompleteOrder = async (e) => {
        if (!user) {
            toast.error('Please login or create an account to place an order', {
                icon: '🔒',
                duration: 4000
            });
            router.push('/login?redirect=/cart');
            return;
        }

        const nameRegex = /^[A-Za-z][A-Za-z\s]*$/;
        const phoneRegex = /^[0-9+]{7,15}$/;

        if (!email) {
            toast.error('Please enter your email address');
            return;
        }
        
        if (useSavedAddress && !selectedAddress) {
            toast.error('Please select a delivery address');
            return;
        }
        
        if (!useSavedAddress) {
            if (!firstName.trim() || !lastName.trim()) {
                toast.error('First and Last name are required');
                return;
            }

            if (!nameRegex.test(firstName)) {
                toast.error('First name must start with alphabets and contain only letters');
                return;
            }

            if (!nameRegex.test(lastName)) {
                toast.error('Last name must start with alphabets and contain only letters');
                return;
            }
            
            if (!address.trim() || !city.trim()) {
                toast.error('Complete delivery address and city are required');
                return;
            }
            
            if (!phone.trim()) {
                toast.error('Phone number is required');
                return;
            }

            if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
                toast.error('Please enter a valid phone number (numeric only)');
                return;
            }
        }

        const deliveryAddress = useSavedAddress && selectedAddress ? selectedAddress : {
            name: `${firstName} ${lastName}`,
            email,
            phone,
            street: address,
            city,
            zip: postalCode,
            country,
            state: ''
        };

        try {
            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    items: cartArray,
                    address: deliveryAddress,
                    totalPrice: finalTotal,
                    subtotal: totalPrice,
                    discount: discountAmount,
                    couponCode: appliedCoupon?.code || null,
                    shippingCost,
                    paymentMethod
                }),
            });

            const data = await response.json();

            if (response.ok) {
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

    // Calculate discount
    const calculateDiscount = () => {
        if (!appliedCoupon) return 0;
        
        if (appliedCoupon.discountType === 'percentage') {
            return (totalPrice * appliedCoupon.discount) / 100;
        } else {
            // Fixed amount discount
            return Math.min(appliedCoupon.discount, totalPrice);
        }
    }

    const discountAmount = calculateDiscount();
    const finalTotal = totalPrice - discountAmount + shippingCost;

    if (loading && products.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-900"></div>
            </div>
        );
    }

    return cartArray.length > 0 ? (
        <div className="min-h-screen bg-white">
            <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
                    {/* Left Column - Checkout Form */}
                    <div className="lg:col-span-2 space-y-6 sm:space-y-8">
                        {/* Contact Section */}
                        <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-base sm:text-lg font-semibold text-slate-900">Contact</h2>
                                {!user && (
                                    <Link href="/login" className="text-xs sm:text-sm text-slate-600 hover:text-slate-900 transition-colors">
                                        Sign in
                                    </Link>
                                )}
                            </div>
                            <div className="space-y-3 sm:space-y-4">
                                <input
                                    type="text"
                                    placeholder="Email or mobile phone number"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
                                />

                            </div>
                        </div>

                        {/* Delivery Section */}
                        <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-base sm:text-lg font-semibold text-slate-900">Delivery</h2>
                                {addressList.length > 0 && (
                                    <button
                                        onClick={() => setShowAddressModal(true)}
                                        className="text-xs sm:text-sm text-slate-600 hover:text-slate-900 flex items-center gap-1 transition-colors"
                                    >
                                        <PlusIcon size={14} />
                                        Add new
                                    </button>
                                )}
                            </div>

                            {/* Saved Addresses Selection */}
                            {addressList.length > 0 && (
                                <div className="mb-4">
                                    <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer mb-3">
                                        <input
                                            type="checkbox"
                                            checked={useSavedAddress}
                                            onChange={(e) => setUseSavedAddress(e.target.checked)}
                                            className="w-4 h-4 text-slate-600 border-slate-300 rounded focus:ring-slate-500"
                                        />
                                        <span>Use saved address</span>
                                    </label>
                                    {useSavedAddress && (
                                        <div className="space-y-2 max-h-48 overflow-y-auto">
                                            {addressList.map((addr, index) => (
                                                <div
                                                    key={index}
                                                    onClick={() => setSelectedAddress(addr)}
                                                    className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
                                                        selectedAddress === addr
                                                            ? 'border-slate-900 bg-slate-50'
                                                            : 'border-slate-200 hover:border-slate-300'
                                                    }`}
                                                >
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center gap-2 mb-1">
                                                                {selectedAddress === addr && (
                                                                    <CheckCircle2Icon size={16} className="text-slate-900 shrink-0" />
                                                                )}
                                                                <p className="text-sm font-medium text-slate-900 truncate">{addr.name}</p>
                                                            </div>
                                                            <p className="text-xs text-slate-600 truncate">{addr.street}, {addr.city}</p>
                                                            <p className="text-xs text-slate-500">{addr.phone}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {(!useSavedAddress || addressList.length === 0) && (
                                <>

                                    
                                    <div className="space-y-3 sm:space-y-4">
                                        <select
                                            value={country}
                                            onChange={(e) => setCountry(e.target.value)}
                                            className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent bg-white shadow-sm"
                                        >
                                            <option value="Pakistan">Pakistan</option>
                                            <option value="United Arab Emirates">United Arab Emirates</option>
                                            <option value="Saudi Arabia">Saudi Arabia</option>
                                            <option value="Qatar">Qatar</option>
                                            <option value="Oman">Oman</option>
                                            <option value="Kuwait">Kuwait</option>
                                            <option value="United Kingdom">United Kingdom</option>
                                            <option value="United States">United States</option>
                                            <option value="Canada">Canada</option>
                                            <option value="Australia">Australia</option>
                                            <option value="Germany">Germany</option>
                                            <option value="France">France</option>
                                        </select>
                                        
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                            <input
                                                type="text"
                                                placeholder="First name"
                                                value={firstName}
                                                onChange={(e) => setFirstName(e.target.value)}
                                                className="px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Last name"
                                                value={lastName}
                                                onChange={(e) => setLastName(e.target.value)}
                                                className="px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
                                            />
                                        </div>
                                        
                                        <input
                                            type="text"
                                            placeholder="Address"
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
                                        />
                                        
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                            <input
                                                type="text"
                                                placeholder="City"
                                                value={city}
                                                onChange={(e) => setCity(e.target.value)}
                                                className="px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Postal code (optional)"
                                                value={postalCode}
                                                onChange={(e) => setPostalCode(e.target.value)}
                                                className="px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
                                            />
                                        </div>
                                        
                                        <div className="relative">
                                            <input
                                                type="tel"
                                                placeholder="Phone"
                                                value={phone}
                                                onChange={(e) => setPhone(e.target.value)}
                                                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 pr-10 text-sm sm:text-base border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
                                            />
                                            <HelpCircleIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-slate-400" />
                                        </div>
                                        
                                        <label className="flex items-center gap-2 text-xs sm:text-sm text-slate-700 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={saveInfo}
                                                onChange={(e) => setSaveInfo(e.target.checked)}
                                                className="w-4 h-4 text-slate-600 border-slate-300 rounded focus:ring-slate-500"
                                            />
                                            <span>Save this information for next time</span>
                                        </label>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Shipping Method Section */}
                        <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-6">
                            <h2 className="text-base sm:text-lg font-semibold text-slate-900 mb-4">Shipping method</h2>
                            <div className="space-y-3">
                                <label className="flex items-center justify-between p-3 sm:p-4 border border-slate-300 rounded-md cursor-pointer hover:bg-slate-50 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="radio"
                                            name="shipping"
                                            value="Standard"
                                            checked={shippingMethod === 'Standard'}
                                            onChange={(e) => setShippingMethod(e.target.value)}
                                            className="w-4 h-4 text-slate-600 border-slate-300 focus:ring-slate-500"
                                        />
                                        <div className="flex flex-col">
                                            <span className="text-sm sm:text-base text-slate-900 font-medium">Standard</span>
                                            {shippingNote && (
                                                <span className="text-xs text-slate-500 mt-0.5">{shippingNote}</span>
                                            )}
                                        </div>
                                    </div>
                                    <span className={`text-sm sm:text-base font-medium ${shippingCost === 0 ? 'text-green-600' : 'text-slate-900'}`}>
                                        {shippingCost === 0 ? 'Free' : `${currency}${shippingCost.toFixed(2)}`}
                                    </span>
                                </label>
                            </div>
                        </div>

                        {/* Payment Section */}
                        <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-base sm:text-lg font-semibold text-slate-900">Payment</h2>
                            </div>
                            <p className="text-xs sm:text-sm text-slate-600 mb-4">All transactions are secure and encrypted.</p>
                            <div className="space-y-3">
                                <label className="flex items-center gap-3 p-3 sm:p-4 border border-slate-300 rounded-md cursor-pointer hover:bg-slate-50 transition-colors">
                                    <input
                                        type="radio"
                                        name="payment"
                                        value="COD"
                                        checked={paymentMethod === 'COD'}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                        className="w-4 h-4 text-slate-600 border-slate-300 focus:ring-slate-500"
                                    />
                                    <span className="text-sm sm:text-base text-slate-900 font-medium">Cash on Delivery (COD)</span>
                                </label>
                            </div>
                        </div>



                        {/* Complete Order Button */}
                        <button
                            onClick={handleCompleteOrder}
                            className={`w-full py-3 sm:py-4 rounded-md font-semibold transition-colors text-sm sm:text-base ${
                                !user 
                                ? 'bg-slate-200 text-slate-500 cursor-not-allowed' 
                                : 'bg-black text-white hover:bg-slate-800'
                            }`}
                        >
                            {!user ? 'Login to Complete Order' : 'Complete order'}
                        </button>
                    </div>

                    {/* Right Column - Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-6 lg:sticky lg:top-8">
                            <h2 className="text-base sm:text-lg font-semibold text-slate-900 mb-4 sm:mb-6">Order Summary</h2>
                            
                            {/* Product Summary - Enhanced */}
                            <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6 max-h-96 overflow-y-auto">
                                {cartArray.map((item, index) => (
                                    <div key={index} className="flex gap-3 sm:gap-4 pb-3 sm:pb-4 border-b border-slate-100 last:border-0">
                                        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-slate-100 rounded-md overflow-hidden shrink-0 border border-slate-200">
                                                <Image 
                                                    src={item.images && item.images.length > 0 
                                                        ? (Array.isArray(item.images) ? item.images[0] : JSON.parse(item.images)[0] || '/default-product.png') 
                                                        : '/default-product.png'} 
                                                    className="h-full w-full object-contain mix-blend-multiply p-2" 
                                                    alt={item.name} 
                                                    width={80} 
                                                    height={80} 
                                                    onError={(e) => { e.target.src='/default-product.png' }}
                                                />
                                            </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs sm:text-sm font-medium text-slate-900 line-clamp-2 mb-1">{item.name}</p>
                                            <div className="flex items-center gap-2 mb-2">
                                                <p className="text-xs sm:text-sm font-semibold text-slate-900">{currency}{item.price?.toLocaleString()}</p>
                                                <span className="text-xs text-slate-500">× {item.quantity}</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="text-xs sm:text-sm">
                                                    <Counter productId={item.id} />
                                                </div>
                                                <p className="text-xs sm:text-sm font-bold text-slate-900">{currency}{(item.price * item.quantity).toLocaleString()}</p>
                                            </div>
                                            <button
                                                onClick={() => handleDeleteItemFromCart(item.id)}
                                                className="mt-2 text-xs text-red-600 hover:text-red-700 flex items-center gap-1 transition-colors"
                                            >
                                                <Trash2Icon size={12} />
                                                <span>Remove</span>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Discount Code */}
                            <div className="mb-4 sm:mb-6">
                                {appliedCoupon ? (
                                    <div className="bg-green-50 border border-green-200 rounded-md p-3 sm:p-4">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-xs sm:text-sm font-bold text-green-800">{appliedCoupon.code}</span>
                                                    <span className="text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded">
                                                        {appliedCoupon.discountType === 'percentage' 
                                                            ? `${appliedCoupon.discount}% OFF` 
                                                            : `${currency}${appliedCoupon.discount} OFF`}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-green-700">{appliedCoupon.description}</p>
                                            </div>
                                            <button
                                                onClick={handleRemoveCoupon}
                                                className="text-green-600 hover:text-green-800 transition-colors shrink-0"
                                                title="Remove coupon"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <form onSubmit={handleApplyDiscount} className="flex gap-2">
                                        <input
                                            type="text"
                                            placeholder="Discount code"
                                            value={discountCode}
                                            onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                                            className="flex-1 px-3 sm:px-4 py-2 text-xs sm:text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent uppercase"
                                        />
                                        <button
                                            type="submit"
                                            className="px-3 sm:px-4 py-2 bg-slate-800 text-white rounded-md font-medium hover:bg-slate-900 transition-colors text-xs sm:text-sm whitespace-nowrap"
                                        >
                                            Apply
                                        </button>
                                    </form>
                                )}
                            </div>

                            {/* Price Breakdown */}
                            <div className="space-y-2 sm:space-y-3 border-t border-slate-200 pt-3 sm:pt-4">
                                <div className="flex justify-between text-xs sm:text-sm text-slate-700">
                                    <span>Subtotal</span>
                                    <span className="font-medium">{currency}{totalPrice.toLocaleString()}</span>
                                </div>
                                {appliedCoupon && discountAmount > 0 && (
                                    <div className="flex justify-between text-xs sm:text-sm text-green-600">
                                        <span>Discount ({appliedCoupon.code})</span>
                                        <span className="font-medium">-{currency}{discountAmount.toLocaleString()}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-xs sm:text-sm text-slate-700">
                                    <div className="flex items-center gap-1">
                                        <span>Shipping</span>
                                        <HelpCircleIcon className="w-3 h-3 sm:w-4 sm:h-4 text-slate-400" />
                                    </div>
                                    <div className="text-right">
                                        <span className={`font-medium ${shippingCost === 0 ? 'text-green-600' : ''}`}>
                                            {shippingCost === 0 ? 'Free' : `${currency}${shippingCost.toFixed(2)}`}
                                        </span>
                                        {shippingNote && (
                                            <p className="text-[10px] text-slate-400 mt-0.5">{shippingNote}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex justify-between text-base sm:text-lg font-bold text-slate-900 pt-2 sm:pt-3 border-t border-slate-200">
                                    <span>Total</span>
                                    <span>{currency} {finalTotal.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Address Modal */}
            {showAddressModal && <AddressModal setShowAddressModal={setShowAddressModal} />}
        </div>
    ) : (
        <div className="min-h-[80vh] px-4 sm:px-6 flex flex-col items-center justify-center text-slate-400">
             <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-dashed border-slate-200">
                 <Trash2Icon size={32} className="text-slate-300" />
            </div>
            <h1 className="text-xl sm:text-2xl md:text-4xl font-semibold mb-2 text-center">Your cart is empty</h1>
             <p className="text-sm sm:text-base text-slate-500 mb-6 text-center">Looks like you haven't added anything yet.</p>
             <Link href="/shop" className="px-6 py-3 bg-black hover:bg-slate-800 text-white rounded-full transition-colors font-medium text-sm sm:text-base">
                Start Shopping
            </Link>
        </div>
    )
}
