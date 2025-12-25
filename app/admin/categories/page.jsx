'use client'
import { useEffect, useState } from "react"
import { PlusIcon, EditIcon, TrashIcon, ImageIcon, XIcon, RefreshCwIcon } from "lucide-react"
import toast from "react-hot-toast"
import Loading from "@/components/Loading"

export default function AdminCategories() {
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [showCategoryModal, setShowCategoryModal] = useState(false)
    const [editingCategory, setEditingCategory] = useState(null)

    const [categoryData, setCategoryData] = useState({
        name: ''
    })

    const fetchCategories = async () => {
        try {
            setLoading(true)
            const response = await fetch('/api/admin/categories')
            const data = await response.json()
            
            if (!response.ok) {
                console.error('API Error:', data)
                toast.error(data.error || 'Failed to fetch categories')
                setCategories([])
                return
            }
            
            console.log('Fetched categories:', data.categories)
            setCategories(data.categories || [])
            
            if (data.categories && data.categories.length > 0) {
                console.log(`Loaded ${data.categories.length} categories`)
            }
        } catch (error) {
            console.error('Fetch categories error:', error)
            toast.error('Failed to fetch categories')
            setCategories([])
        } finally {
            setLoading(false)
        }
    }

    const handleCategorySubmit = async (e) => {
        e.preventDefault()
        try {
            const url = editingCategory 
                ? `/api/admin/categories/${editingCategory.id}`
                : '/api/admin/categories'
            
            const method = editingCategory ? 'PATCH' : 'POST'
            
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: categoryData.name
                })
            })

            const data = await response.json()

            if (!response.ok) {
                const errorMsg = data.error || data.message || `Failed to save category`
                
                if (response.status === 400) {
                    // Validation error - just warn
                    console.warn('Validation Error:', errorMsg)
                    toast.error(errorMsg)
                } else {
                    // Server error - log full details
                    console.error('API Error:', { status: response.status, data })
                    toast.error(errorMsg)
                }
                return
            }

            toast.success(data.message || (editingCategory ? 'Category updated' : 'Category added'))
            setShowCategoryModal(false)
            setEditingCategory(null)
            setCategoryData({ name: '' })
            fetchCategories()
        } catch (error) {
            console.error('Save category error:', error)
            toast.error(error.message || 'Failed to save category')
        }
    }

    const handleDeleteCategory = async (id) => {
        if (!confirm('Are you sure you want to delete this category?')) return
        
        try {
            const response = await fetch(`/api/admin/categories/${id}`, {
                method: 'DELETE'
            })

            const data = await response.json()

            if (!response.ok) {
                toast.error(data.error || 'Failed to delete category')
                return
            }

            toast.success(data.message || 'Category deleted')
            fetchCategories()
        } catch (error) {
            console.error('Delete category error:', error)
            toast.error('Failed to delete category')
        }
    }

    useEffect(() => {
        fetchCategories()
    }, [])

    if (loading) return <Loading />

    return (
        <div className="text-slate-500 mb-40">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">Category <span className="text-indigo-600">Management</span></h1>
                    <p className="text-slate-600">Add and manage product categories</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => {
                            setShowCategoryModal(true)
                            setEditingCategory(null)
                            setCategoryData({ name: '' })
                        }}
                        className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition shadow-lg hover:shadow-xl font-semibold"
                    >
                        <PlusIcon size={20} />
                        Add Category
                    </button>
                    <button
                        onClick={fetchCategories}
                        className="flex items-center gap-2 bg-slate-700 text-white px-4 py-3 rounded-lg hover:bg-slate-800 transition"
                        title="Refresh"
                    >
                        <RefreshCwIcon size={20} />
                    </button>
                </div>
            </div>

            {/* Categories List */}
            <div>
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loading />
                    </div>
                ) : categories.length === 0 ? (
                    <div className="bg-gradient-to-br from-slate-50 to-white rounded-xl border-2 border-dashed border-slate-300 p-16 text-center">
                        <ImageIcon className="mx-auto text-slate-400 mb-4" size={64} />
                        <p className="text-slate-600 font-semibold text-xl mb-2">
                            No categories yet
                        </p>
                        <p className="text-slate-400 text-sm mb-6">
                            Create your first category to get started
                        </p>
                        <button
                            onClick={() => {
                                setShowCategoryModal(true)
                                setEditingCategory(null)
                                setCategoryData({ name: '' })
                            }}
                            className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-3 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition shadow-lg font-semibold"
                        >
                            <PlusIcon size={20} />
                            Add Category
                        </button>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                        <div className="px-6 py-4 bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-bold text-slate-900">
                                    All Categories ({categories.length})
                                </h3>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="py-4 px-6 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">#</th>
                                        <th className="py-4 px-6 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Category Name</th>
                                        <th className="py-4 px-6 text-center text-xs font-bold text-slate-700 uppercase tracking-wider">Products</th>
                                        <th className="py-4 px-6 text-right text-xs font-bold text-slate-700 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200">
                                    {categories.map((category, index) => (
                                        <tr key={category.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="py-4 px-6 whitespace-nowrap">
                                                <span className="text-slate-500 font-medium">{index + 1}</span>
                                            </td>
                                            <td className="py-4 px-6 whitespace-nowrap">
                                                <span className="font-semibold text-lg text-slate-900">{category.name}</span>
                                            </td>
                                            <td className="py-4 px-6 whitespace-nowrap text-center">
                                                <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-semibold">
                                                    {category.productCount || 0}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 whitespace-nowrap text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button 
                                                        onClick={() => {
                                                            setEditingCategory(category)
                                                            setCategoryData({
                                                                name: category.name
                                                            })
                                                            setShowCategoryModal(true)
                                                        }} 
                                                        className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 p-2 rounded-lg transition"
                                                        title="Edit"
                                                    >
                                                        <EditIcon size={18} />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDeleteCategory(category.id)} 
                                                        className="text-red-600 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition"
                                                        title="Delete"
                                                    >
                                                        <TrashIcon size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* Category Modal */}
            {showCategoryModal && (
                <div 
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    style={{ 
                        background: 'rgba(0, 0, 0, 0.5)',
                        backdropFilter: 'blur(4px)',
                        WebkitBackdropFilter: 'blur(4px)'
                    }}
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setShowCategoryModal(false)
                            setEditingCategory(null)
                        }
                    }}
                >
                    <div 
                        className="bg-white rounded-2xl max-w-md w-full shadow-2xl transform transition-all"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="sticky top-0 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
                            <h2 className="text-2xl font-bold text-slate-900">
                                {editingCategory ? 'Edit' : 'Add'} Category
                            </h2>
                            <button 
                                onClick={() => {
                                    setShowCategoryModal(false)
                                    setEditingCategory(null)
                                }} 
                                className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1 rounded-lg transition"
                            >
                                <XIcon size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleCategorySubmit} className="p-6 space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">
                                    Category Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={categoryData.name}
                                    onChange={(e) => setCategoryData({ ...categoryData, name: e.target.value })}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-lg"
                                    placeholder="e.g., Electronics, Furniture"
                                    required
                                    autoFocus
                                />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button 
                                    type="submit" 
                                    className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold px-6 py-3 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition shadow-lg"
                                >
                                    {editingCategory ? 'Update' : 'Create'} Category
                                </button>
                                <button 
                                    type="button" 
                                    onClick={() => {
                                        setShowCategoryModal(false)
                                        setEditingCategory(null)
                                    }} 
                                    className="flex-1 bg-slate-200 text-slate-700 font-semibold px-6 py-3 rounded-lg hover:bg-slate-300 transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
