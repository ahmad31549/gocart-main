// Assets configuration file
// Placeholder image for file uploads
export const assets = {
    upload_area: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%23f3f4f6' stroke='%23d1d5db' stroke-width='2'/%3E%3Cpath d='M100 70v60M70 100h60' stroke='%239ca3af' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E"
}

// Dummy store dashboard data
export const dummyStoreDashboardData = {
    totalProducts: 0,
    totalEarnings: 0,
    totalOrders: 0,
    ratings: []
}

// Dummy store data
export const dummyStoreData = {
    id: 'default',
    name: 'ROYAL&LUXURY DECORE',
    username: 'royalluxurydecore',
    description: '',
    email: '',
    contact: '',
    address: '',
    image: '',
    logo: '/uploads/default-store-logo.png'
}

// Default categories for the marquee
export const categories = [
    'Electronics',
    'Clothing',
    'Home & Kitchen',
    'Beauty & Health',
    'Toys & Games',
    'Sports & Outdoors',
    'Books & Media',
    'Food & Drink',
    'Hobbies & Crafts',
    'Furniture',
    'Jewelry',
    'Automotive'
]

// Our specifications data
// Icons will be imported and mapped in the component
export const ourSpecsData = [
    {
        title: 'Fast Delivery',
        description: 'Get your orders delivered quickly and safely',
        accent: '#3b82f6', // blue-500
        iconName: 'Truck'
    },
    {
        title: 'Secure Payment',
        description: 'Your payments are protected with industry-standard security',
        accent: '#10b981', // emerald-500
        iconName: 'Shield'
    },
    {
        title: '24/7 Support',
        description: 'Our customer service team is always here to help',
        accent: '#f59e0b', // amber-500
        iconName: 'Headphones'
    },
    {
        title: 'Easy Returns',
        description: 'Hassle-free return process within 30 days',
        accent: '#8b5cf6', // violet-500
        iconName: 'RotateCcw'
    },
    {
        title: 'Quality Guarantee',
        description: 'We ensure the highest quality products for our customers',
        accent: '#ef4444', // red-500
        iconName: 'Award'
    },
    {
        title: 'Best Prices',
        description: 'Competitive pricing with exclusive deals and offers',
        accent: '#06b6d4', // cyan-500
        iconName: 'Tag'
    }
]

export const couponDummyData = [
    {
        code: 'WELCOME10', 
        description: 'Welcome discount for new users',
        discount: 10,
        discountType: 'percentage',
        forNewUser: true,
        forMember: false,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
    },
    {
        code: 'SUMMER25', 
        description: 'Summer sale discount',
        discount: 25,
        discountType: 'percentage',
        forNewUser: false,
        forMember: false,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
    }
]
