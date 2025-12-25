require('dotenv').config()
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
    try {
        const admins = await prisma.admin.findMany({
            orderBy: {
                createdAt: 'desc'
            }
        })

        if (admins.length === 0) {
            console.log('\n❌ No admins found in the database.')
            console.log('\n💡 To create an admin, run:')
            console.log('   node scripts/seed-admin.js')
            console.log('\n   Make sure you have ADMIN_EMAIL and ADMIN_PASSWORD set in your .env file.\n')
            return
        }

        console.log('\n' + '='.repeat(80))
        console.log('📋 ADMIN DETAILS')
        console.log('='.repeat(80) + '\n')

        admins.forEach((admin, index) => {
            console.log(`Admin #${index + 1}:`)
            console.log('─'.repeat(80))
            console.log(`  ID:          ${admin.id}`)
            console.log(`  Name:        ${admin.name}`)
            console.log(`  Email:       ${admin.email}`)
            console.log(`  Role:        ${admin.role}`)
            console.log(`  Status:      ${admin.isActive ? '✅ Active' : '❌ Inactive'}`)
            console.log(`  Created:     ${admin.createdAt.toLocaleString()}`)
            console.log(`  Updated:     ${admin.updatedAt.toLocaleString()}`)
            console.log('─'.repeat(80))
            console.log('')
        })

        // Show activity count
        for (const admin of admins) {
            const activityCount = await prisma.adminActivity.count({
                where: { adminId: admin.id }
            })
            console.log(`📊 ${admin.name} (${admin.email}): ${activityCount} activities logged`)
        }

        console.log('\n' + '='.repeat(80))
        console.log('✅ Total Admins:', admins.length)
        console.log('='.repeat(80) + '\n')

        // Show .env file status
        console.log('📝 Environment Variables Status:')
        console.log('─'.repeat(80))
        if (process.env.ADMIN_EMAIL) {
            console.log(`  ✅ ADMIN_EMAIL:     ${process.env.ADMIN_EMAIL}`)
        } else {
            console.log(`  ❌ ADMIN_EMAIL:     Not set in .env file`)
        }
        
        if (process.env.ADMIN_PASSWORD) {
            console.log(`  ✅ ADMIN_PASSWORD:  ${'*'.repeat(process.env.ADMIN_PASSWORD.length)} (hidden)`)
        } else {
            console.log(`  ❌ ADMIN_PASSWORD:  Not set in .env file`)
        }
        console.log('─'.repeat(80) + '\n')

    } catch (error) {
        console.error('❌ Error fetching admin details:', error.message)
        if (error.code === 'P1001') {
            console.error('\n💡 Database connection failed. Make sure your database is running and DATABASE_URL is set correctly in .env file.')
        }
    }
}

main()
    .catch(e => {
        console.error('❌ Fatal error:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
