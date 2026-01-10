/** @type {import('next').NextConfig} */
const nextConfig = {
    // Production mode optimizations
    // Removed standalone to support local uploads better in standard next start mode
    
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '**',
            },
        ],
        // Optimize image loading
        // Disable image optimization to ensure local uploads work correctly
        unoptimized: true, 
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