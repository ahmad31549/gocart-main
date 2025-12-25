import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { logAdminActivity } from '@/lib/adminActivityLogger'

// Update subcategory
export async function PATCH(request, { params }) {
    try {
        const { id } = params
        const { name, categoryId } = await request.json()

        const existingSubcategory = await prisma.subcategory.findUnique({
            where: { id }
        })

        if (!existingSubcategory) {
            return NextResponse.json(
                { error: 'Subcategory not found' },
                { status: 404 }
            )
        }

        // Check if name is being changed
        if (name && name !== existingSubcategory.name) {
            const nameConflict = await prisma.subcategory.findFirst({
                where: {
                    name: {
                        equals: name,
                        mode: 'insensitive'
                    },
                    categoryId: categoryId || existingSubcategory.categoryId,
                    NOT: {
                        id: id
                    }
                }
            })

            if (nameConflict) {
                return NextResponse.json(
                    { error: 'Subcategory with this name already exists in this category' },
                    { status: 400 }
                )
            }
        }

        // If categoryId is being changed, verify it exists
        if (categoryId && categoryId !== existingSubcategory.categoryId) {
            const category = await prisma.category.findUnique({
                where: { id: categoryId }
            })

            if (!category) {
                return NextResponse.json(
                    { error: 'Category not found' },
                    { status: 404 }
                )
            }
        }

        const updatedSubcategory = await prisma.subcategory.update({
            where: { id },
            data: {
                ...(name && { name: name.trim() }),
                ...(categoryId && { categoryId })
            },
            include: {
                category: {
                    select: {
                        name: true
                    }
                }
            }
        })

        await logAdminActivity({
            request,
            action: 'Updated subcategory',
            targetType: 'Subcategory',
            targetId: id,
            details: { name: updatedSubcategory.name, categoryId: updatedSubcategory.categoryId }
        })

        return NextResponse.json(
            { 
                message: 'Subcategory updated successfully',
                subcategory: {
                    id: updatedSubcategory.id,
                    name: updatedSubcategory.name,
                    categoryId: updatedSubcategory.categoryId,
                    categoryName: updatedSubcategory.category.name
                }
            },
            { status: 200 }
        )
    } catch (error) {
        console.error('Update subcategory error:', error)
        return NextResponse.json(
            { error: 'Failed to update subcategory' },
            { status: 500 }
        )
    }
}

// Delete subcategory
export async function DELETE(request, { params }) {
    try {
        const { id } = params

        const subcategory = await prisma.subcategory.findUnique({
            where: { id },
            include: {
                products: {
                    select: {
                        id: true
                    }
                }
            }
        })

        if (!subcategory) {
            return NextResponse.json(
                { error: 'Subcategory not found' },
                { status: 404 }
            )
        }

        if (subcategory.products.length > 0) {
            return NextResponse.json(
                { error: 'Cannot delete subcategory with existing products. Please remove or reassign products first.' },
                { status: 400 }
            )
        }

        await prisma.subcategory.delete({
            where: { id }
        })

        await logAdminActivity({
            request,
            action: 'Deleted subcategory',
            targetType: 'Subcategory',
            targetId: id,
            details: { name: subcategory.name, categoryId: subcategory.categoryId }
        })

        return NextResponse.json(
            { message: 'Subcategory deleted successfully' },
            { status: 200 }
        )
    } catch (error) {
        console.error('Delete subcategory error:', error)
        return NextResponse.json(
            { error: 'Failed to delete subcategory' },
            { status: 500 }
        )
    }
}








