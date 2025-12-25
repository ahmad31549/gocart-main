const { PrismaClient } = require('@prisma/client')
const fs = require('fs')
const path = require('path')

const prisma = new PrismaClient()

const CATEGORIES = [
    "Handmade Paintings", 
    "Home Decor", 
    "Mirror", 
    "Oil Painting", 
    "Tables", 
    "Vases", 
    "Antiques", 
    "Bowl", 
    "Decoration"
]

const ADJECTIVES = ["Vintage", "Modern", "Antique", "Handcrafted", "Luxury", "Elegant", "Minimalist", "Rustic", "Artistic"]
const MATERIALS = ["Wooden", "Ceramic", "Glass", "Metal", "Canvas", "Gold Plated", "Silver", "Brass", "Marble"]

function getRandomItem(arr) {
    return arr[Math.floor(Math.random() * arr.length)]
}

function generateProductName(category) {
    return `${getRandomItem(ADJECTIVES)} ${getRandomItem(MATERIALS)} ${category}`
}

async function main() {
    try {
        console.log("Starting product seed (v2 with real images)...")

        // 1. Get Images from public/uploads/products
        const uploadDir = path.join(__dirname, 'public', 'uploads', 'products')
        let realImages = []
        try {
            if (fs.existsSync(uploadDir)) {
                const files = fs.readdirSync(uploadDir)
                realImages = files
                    .filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f))
                    .map(f => `/uploads/products/${f}`)
            }
        } catch (e) {
            console.warn("Could not read upload dir:", e)
        }

        if (realImages.length === 0) {
            console.log("No real images found, falling back to default.")
            realImages = ['/default-product.png']
        } else {
            console.log(`Found ${realImages.length} real images to use.`)
        }


        // 3. Ensure Categories Exist & Get IDs
        const categoryMap = {}
        for (const catName of CATEGORIES) {
            let category = await prisma.category.findUnique({ where: { name: catName } })
            if (!category) {
                category = await prisma.category.create({ data: { name: catName } })
            }
            categoryMap[catName] = category.id
        }

        // 4. Create 5 Products for each Category
        let totalCreated = 0
        for (const catName of CATEGORIES) {
            const catId = categoryMap[catName]
            console.log(`Seeding 5 products for ${catName}...`)

            for (let i = 1; i <= 5; i++) {
                const name = generateProductName(catName)
                const price = Math.floor(Math.random() * (500 - 50) + 50)
                const mrp = Math.floor(price * 1.2)

                // Pick 2-4 random images
                const numImages = Math.floor(Math.random() * 3) + 2
                const selectedImages = []
                for(let j=0; j<numImages; j++) {
                     selectedImages.push(getRandomItem(realImages))
                }
                
                await prisma.product.create({
                    data: {
                        name: `${name} ${Math.floor(Math.random() * 1000)}`, // Uniqueish name
                        description: `This is a beautiful ${name.toLowerCase()}. Perfect for your home. High quality and authentic.`,
                        mrp: mrp,
                        price: price,
                        categoryId: catId,
                        images: JSON.stringify(selectedImages),
                        inStock: true,
                        stockQuantity: Math.floor(Math.random() * 50) + 1,
                        lowStockThreshold: 5
                    }
                })
                totalCreated++
            }
        }

        console.log(`Successfully seeded ${totalCreated} products with real images.`)

    } catch (e) {
        console.error("Seeding failed:", e)
    } finally {
        await prisma.$disconnect()
    }
}

main()
