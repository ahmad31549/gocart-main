import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis

// Optimized Prisma configuration for better performance
const prisma = globalForPrisma.prisma || new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    datasources: {
        db: {
            url: process.env.DATABASE_URL,
        },
    },
})

// Enable connection pooling and optimize for MySQL
if (!globalForPrisma.prisma) {
    prisma.$connect()
        .then(() => {
            if (process.env.NODE_ENV === 'development') {
                console.log('✅ Database connected successfully')
            }
        })
        .catch((e) => console.error('❌ Database connection failed:', e))
}

if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = prisma
}

export default prisma


