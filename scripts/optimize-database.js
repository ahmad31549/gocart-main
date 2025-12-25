/**
 * Database Optimization Script
 * Run this to add indexes and optimize MySQL for better performance
 * 
 * Usage: node scripts/optimize-database.js
 */

import prisma from '../lib/prisma.js'

async function optimizeDatabase() {
    console.log('🚀 Starting database optimization...\n')

    try {
        // Add indexes for frequently queried columns
        console.log('📊 Adding database indexes...')
        
        await prisma.$executeRaw`
            CREATE INDEX IF NOT EXISTS idx_product_category ON Product(categoryId);
        `
        console.log('✅ Added index on Product.categoryId')

        await prisma.$executeRaw`
            CREATE INDEX IF NOT EXISTS idx_product_store ON Product(storeId);
        `
        console.log('✅ Added index on Product.storeId')

        await prisma.$executeRaw`
            CREATE INDEX IF NOT EXISTS idx_product_instock ON Product(inStock);
        `
        console.log('✅ Added index on Product.inStock')

        await prisma.$executeRaw`
            CREATE INDEX IF NOT EXISTS idx_product_created ON Product(createdAt);
        `
        console.log('✅ Added index on Product.createdAt')

        await prisma.$executeRaw`
            CREATE INDEX IF NOT EXISTS idx_order_user ON \`Order\`(userId);
        `
        console.log('✅ Added index on Order.userId')

        await prisma.$executeRaw`
            CREATE INDEX IF NOT EXISTS idx_order_status ON \`Order\`(status);
        `
        console.log('✅ Added index on Order.status')

        await prisma.$executeRaw`
            CREATE INDEX IF NOT EXISTS idx_banner_active ON Banner(isActive);
        `
        console.log('✅ Added index on Banner.isActive')

        console.log('\n✨ Database optimization completed successfully!')
        console.log('\n💡 Tips for better performance:')
        console.log('   - Keep XAMPP MySQL running')
        console.log('   - Restart Next.js dev server after optimization')
        console.log('   - Clear browser cache for best results')
        
    } catch (error) {
        console.error('\n❌ Error during optimization:', error.message)
        console.log('\n💡 Note: Some indexes may already exist, which is fine!')
    } finally {
        await prisma.$disconnect()
    }
}

optimizeDatabase()