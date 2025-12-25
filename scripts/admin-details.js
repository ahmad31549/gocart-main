require('dotenv').config()
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
    try {
        console.log('\n' + '='.repeat(80))
        console.log('👤 COMPREHENSIVE ADMIN DETAILS')
        console.log('='.repeat(80) + '\n')

        // Get all admins
        const admins = await prisma.admin.findMany({
            orderBy: {
                createdAt: 'desc'
            },
            include: {
                _count: {
                    select: {
                        activities: true
                    }
                }
            }
        })

        if (admins.length === 0) {
            console.log('❌ No admins found in the database.')
            console.log('\n💡 To create an admin, run:')
            console.log('   node scripts/seed-admin.js')
            console.log('\n   Make sure you have ADMIN_EMAIL and ADMIN_PASSWORD set in your .env file.\n')
            return
        }

        // Display each admin with full details
        admins.forEach((admin, index) => {
            console.log(`\n${'─'.repeat(80)}`)
            console.log(`Admin #${index + 1}`)
            console.log('─'.repeat(80))
            console.log(`  ID:              ${admin.id}`)
            console.log(`  Name:            ${admin.name}`)
            console.log(`  Email:           ${admin.email}`)
            console.log(`  Role:            ${admin.role}`)
            console.log(`  Status:          ${admin.isActive ? '✅ Active' : '❌ Inactive'}`)
            console.log(`  Created:         ${admin.createdAt.toLocaleString()}`)
            console.log(`  Last Updated:    ${admin.updatedAt.toLocaleString()}`)
            console.log(`  Activities:      ${admin._count.activities} logged`)
            console.log('─'.repeat(80))
        })

        // Summary statistics
        console.log('\n' + '='.repeat(80))
        console.log('📊 SUMMARY STATISTICS')
        console.log('='.repeat(80))
        console.log(`  Total Admins:           ${admins.length}`)
        console.log(`  Active Admins:         ${admins.filter(a => a.isActive).length}`)
        console.log(`  Inactive Admins:      ${admins.filter(a => !a.isActive).length}`)
        console.log(`  Super Admins:         ${admins.filter(a => a.role === 'super_admin').length}`)
        console.log(`  Regular Admins:       ${admins.filter(a => a.role === 'admin').length}`)
        
        const totalActivities = admins.reduce((sum, admin) => sum + admin._count.activities, 0)
        console.log(`  Total Activities:      ${totalActivities}`)
        console.log('='.repeat(80))

        // Recent activities for each admin
        console.log('\n📝 RECENT ACTIVITIES (Last 5 per admin)')
        console.log('='.repeat(80))
        
        for (const admin of admins) {
            const recentActivities = await prisma.adminActivity.findMany({
                where: { adminId: admin.id },
                orderBy: { createdAt: 'desc' },
                take: 5
            })

            if (recentActivities.length > 0) {
                console.log(`\n${admin.name} (${admin.email}):`)
                recentActivities.forEach((activity, idx) => {
                    console.log(`  ${idx + 1}. ${activity.action} - ${activity.createdAt.toLocaleString()}`)
                })
            } else {
                console.log(`\n${admin.name} (${admin.email}): No activities logged`)
            }
        }

        // Environment variables status
        console.log('\n' + '='.repeat(80))
        console.log('📝 ENVIRONMENT VARIABLES STATUS')
        console.log('='.repeat(80))
        console.log(`  ADMIN_EMAIL:     ${process.env.ADMIN_EMAIL ? '✅ ' + process.env.ADMIN_EMAIL : '❌ Not set'}`)
        console.log(`  ADMIN_PASSWORD:  ${process.env.ADMIN_PASSWORD ? '✅ ' + '*'.repeat(process.env.ADMIN_PASSWORD.length) + ' (hidden)' : '❌ Not set'}`)
        console.log(`  ADMIN_NAME:      ${process.env.ADMIN_NAME ? '✅ ' + process.env.ADMIN_NAME : '⚠️  Not set (defaults to "Super Admin")'}`)
        console.log(`  ADMIN_ROLE:       ${process.env.ADMIN_ROLE ? '✅ ' + process.env.ADMIN_ROLE : '⚠️  Not set (defaults to "super_admin")'}`)
        console.log('='.repeat(80))

        // Quick commands
        console.log('\n💡 QUICK COMMANDS:')
        console.log('─'.repeat(80))
        console.log('  View admin details:     node scripts/reveal-admin.js')
        console.log('  Create/Update admin:    node scripts/seed-admin.js')
        console.log('  Full admin details:     node scripts/admin-details.js')
        console.log('─'.repeat(80) + '\n')

    } catch (error) {
        console.error('\n❌ Error fetching admin details:', error.message)
        if (error.code === 'P1001') {
            console.error('\n💡 Database connection failed. Make sure your database is running and DATABASE_URL is set correctly in .env file.')
        } else if (error.code === 'P2002') {
            console.error('\n💡 Unique constraint violation. An admin with this email already exists.')
        }
        process.exit(1)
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




