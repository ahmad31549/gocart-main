/** @type {import('next').NextConfig} */
const nextConfig = {
    // Production mode optimizations
    output: 'standalone', // Optimized for production deployment
    
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '**',
            },
        ],
        // Optimize image loading
        formats: ['image/webp'],
        deviceSizes: [640, 750, 828, 1080, 1200, 1920],
        imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
        // Disable image optimization in development for faster builds
        unoptimized: process.env.NODE_ENV === 'development',
    },
    
    // Performance optimizations
    compiler: {
        removeConsole: process.env.NODE_ENV === 'production',
    },
    
    // Optimize production builds
    productionBrowserSourceMaps: false,
    
    // Enable experimental features for better performance
    experimental: {
        optimizeCss: true,
        optimizePackageImports: ['lucide-react', 'react-hot-toast'],
    },
    
    // Production optimizations
    poweredByHeader: false, // Remove X-Powered-By header for security
    compress: true, // Enable gzip compression
    reactStrictMode: true, // Enable React strict mode
    
    // Dev Tools Configuration
    // To disable dev tools (current setting):
    devIndicators: false,
    
    // To re-enable dev tools, comment out the line above and uncomment below:
    // devIndicators: {
    //     buildActivity: true,
    //     buildActivityPosition: 'bottom-left',
    // },
};

export default nextConfig;