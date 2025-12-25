import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { logAdminActivity } from '@/lib/adminActivityLogger'

// Update category
export async function PATCH(request, { params }) {
    try {
        const { id } = params
        const body = await request.json()
        const { name, description, image } = body

        // Check if category exists
        const existingCategory = await prisma.category.findUnique({
            where: { id }
        })

        if (!existingCategory) {
            return NextResponse.json(
                { error: 'Category not found' },
                { status: 404 }
            )
        }

        // Check if name is being changed and if it conflicts
        if (name && name !== existingCategory.name) {
            const nameConflict = await prisma.category.findFirst({
                where: {
                    name: {
                        equals: name,
                        mode: 'insensitive'
                    },
                    NOT: {
                        id: id
                    }
                }
            })

            if (nameConflict) {
                return NextResponse.json(
                    { error: 'Category with this name already exists' },
                    { status: 400 }
                )
            }
        }

        const updatedCategory = await prisma.category.update({
            where: { id },
            data: {
                ...(name && { name: name.trim() }),
                ...(description !== undefined && { description: description.trim() }),
                ...(image !== undefined && { image })
            },
            include: {
                subcategories: true,
                products: {
                    select: {
                        id: true
                    }
                }
            }
        })

        await logAdminActivity({
            request,
            action: 'Updated category',
            targetType: 'Category',
            targetId: id,
            details: { name: updatedCategory.name }
        })

        return NextResponse.json(
            { 
                message: 'Category updated successfully',
                category: {
                    id: updatedCategory.id,
                    name: updatedCategory.name,
                    description: updatedCategory.description,
                    image: updatedCategory.image,
                    subcategoryCount: updatedCategory.subcategories.length,
                    productCount: updatedCategory.products.length
                }
            },
            { status: 200 }
        )
    } catch (error) {
        console.error('Update category error:', error)
        return NextResponse.json(
            { error: 'Failed to update category' },
            { status: 500 }
        )
    }
}

// Delete category
export async function DELETE(request, { params }) {
    try {
        const { id } = params

        // Check if category exists
        const category = await prisma.category.findUnique({
            where: { id },
            include: {
                products: {
                    select: {
                        id: true
                    }
                }
            }
        })

        if (!category) {
            return NextResponse.json(
                { error: 'Category not found' },
                { status: 404 }
            )
        }

        // Check if category has products
        if (category.products.length > 0) {
            return NextResponse.json(
                { error: 'Cannot delete category with existing products. Please remove or reassign products first.' },
                { status: 400 }
            )
        }

        await prisma.category.delete({
            where: { id }
        })

        await logAdminActivity({
            request,
            action: 'Deleted category',
            targetType: 'Category',
            targetId: id,
            details: { name: category.name }
        })

        return NextResponse.json(
            { message: 'Category deleted successfully' },
            { status: 200 }
        )
    } catch (error) {
        console.error('Delete category error:', error)
        return NextResponse.json(
            { error: 'Failed to delete category' },
            { status: 500 }
        )
    }
}








