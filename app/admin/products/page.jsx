'use client'
import { useEffect, useState, useRef } from "react"
import { 
    PlusIcon, EditIcon, TrashIcon, ImageIcon, XIcon, RefreshCwIcon, 
    PackageIcon, DollarSignIcon, LayersIcon, VideoIcon,
    ArchiveIcon, UploadCloudIcon, ArrowLeftIcon, SaveIcon, CheckCircleIcon,
    SearchIcon, ChevronLeftIcon, ChevronRightIcon
} from "lucide-react"
import toast from "react-hot-toast"
import Loading from "@/components/Loading"

export default function AdminProducts() {
    // View state: 'list', 'create', 'edit'
    const [view, setView] = useState('list')
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [editingProduct, setEditingProduct] = useState(null)
    const [categories, setCategories] = useState([])
    
    // Media States
    const [imagePreviews, setImagePreviews] = useState([])
    const [videoPreview, setVideoPreview] = useState(null)
    
    const fileInputRef = useRef(null)
    const videoInputRef = useRef(null)


    const fetchProducts = async () => {
        try {
            setLoading(true)
            const response = await fetch('/api/admin/products')
            const data = await response.json()
            
            if (!response.ok) {
                toast.error(data.error || 'Failed to fetch products')
                setProducts([])
                return
            }
            
            setProducts(data.products || [])
        } catch (error) {
            console.error('Fetch products error:', error)
            toast.error('Failed to fetch products')
            setProducts([])
        } finally {
            setLoading(false)
        }
    }

    const fetchCategories = async () => {
        try {
            const response = await fetch('/api/admin/categories')
            const data = await response.json()
            if (response.ok) {
                setCategories(data.categories || [])
            }
        } catch (error) {
            console.error('Fetch categories error:', error)
        }
    }

    const [productData, setProductData] = useState({
        name: '',
        description: '',
        mrp: '',
        price: '',
        categoryId: '',
        stockQuantity: 10,
        lowStockThreshold: 10,
        images: [], // Existing image URLs
        imageFiles: [], // New image Files
        video: '', // Existing video URL
        videoFile: null, // New video File
        inStock: true
    })

    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files || [])
        if (files.length === 0) return

        // Validate files
        const validFiles = files.filter(file => {
            if (!file.type.startsWith('image/')) {
                toast.error(`${file.name} is not an image file`)
                return false
            }
            if (file.size > 5 * 1024 * 1024) {
                toast.error(`${file.name} is too large (max 5MB)`)
                return false
            }
            return true
        })

        if (validFiles.length === 0) return

        // Create preview URLs
        const newPreviews = validFiles.map(file => URL.createObjectURL(file))
        setImagePreviews(prev => [...prev, ...newPreviews])

        // Store files temporarily
        const newFiles = [...(productData.imageFiles || []), ...validFiles]
        setProductData(prev => ({ ...prev, imageFiles: newFiles }))
        
        toast.success(`${validFiles.length} image(s) added`)
    }

    const handleVideoUpload = (e) => {
        const file = e.target.files[0]
        if (!file) return

        if (!file.type.startsWith('video/')) {
            toast.error('Please select a valid video file')
            return
        }

        if (file.size > 50 * 1024 * 1024) {
            toast.error('Video size must be less than 50MB')
            return
        }

        const previewUrl = URL.createObjectURL(file)
        setVideoPreview(previewUrl)
        setProductData(prev => ({ ...prev, videoFile: file }))
        toast.success('Video selected')
    }

    const removeImage = (index) => {
        // Determine if it's a preview (new file) or existing image
        const isPreview = index < imagePreviews.length

        if (isPreview) {
            // Remove from previews and imageFiles
            const newPreviews = [...imagePreviews]
            newPreviews.splice(index, 1)
            setImagePreviews(newPreviews)
            
            const newFiles = [...(productData.imageFiles || [])]
            newFiles.splice(index, 1)
            setProductData(prev => ({ ...prev, imageFiles: newFiles }))
        } else {
            // Remove from existing images
            const newImages = [...productData.images]
            const imageIndex = index - imagePreviews.length
            newImages.splice(imageIndex, 1)
            setProductData(prev => ({ ...prev, images: newImages }))
        }
    }

    const removeVideo = () => {
        setVideoPreview(null)
        setProductData(prev => ({ ...prev, video: '', videoFile: null }))
        if (videoInputRef.current) videoInputRef.current.value = ''
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        
        // Validation
        const totalImages = productData.images.length + productData.imageFiles.length
        if (totalImages < 1) {
            toast.error('Minimum 1 image is required')
            return
        }

        try {
            const formData = new FormData()
            formData.append('name', productData.name)
            formData.append('description', productData.description)
            formData.append('mrp', productData.mrp)
            formData.append('price', productData.price)
            formData.append('categoryId', productData.categoryId)

            formData.append('stockQuantity', productData.stockQuantity)
            formData.append('lowStockThreshold', productData.lowStockThreshold)
            formData.append('inStock', productData.inStock ? 'true' : 'false')

            // Append new image files
            if (productData.imageFiles && productData.imageFiles.length > 0) {
                productData.imageFiles.forEach(file => {
                    formData.append('images', file)
                })
            }

            // Append existing image URLs
            productData.images.forEach(img => {
                formData.append('images', img)
            })

            // Append Video
            if (productData.videoFile) {
                formData.append('video', productData.videoFile)
            } else if (productData.video) {
                formData.append('video', productData.video)
            }

            const url = editingProduct 
                ? `/api/admin/products/${editingProduct.id}`
                : '/api/admin/products'
            
            const method = editingProduct ? 'PATCH' : 'POST'

            const loadingToast = toast.loading(editingProduct ? 'Updating product...' : 'Creating product...')

            const response = await fetch(url, {
                method,
                body: formData
            })

            const data = await response.json()
            toast.dismiss(loadingToast)

            if (!response.ok) {
                const errorMessage = data.message || data.error || `Failed to ${editingProduct ? 'update' : 'create'} product`
                toast.error(errorMessage)
                console.error('Server error:', errorMessage)
                return
            }

            toast.success(data.message || `Product ${editingProduct ? 'updated' : 'created'} successfully`)
            setView('list')
            setEditingProduct(null)
            resetForm()
            fetchProducts()
        } catch (error) {
            console.error('Save product error:', error)
            toast.error('Failed to save product')
        }
    }

    const handleEdit = (product) => {
        setEditingProduct(product)
        
        // Parse images if they're stored as JSON string
        let images = []
        try {
            if (product.images) {
                images = typeof product.images === 'string' 
                    ? JSON.parse(product.images) 
                    : product.images
                if (!Array.isArray(images)) images = []
            }
        } catch (e) {
            images = []
        }

        setProductData({
            name: product.name,
            description: product.description,
            mrp: product.mrp,
            price: product.price,
            categoryId: product.categoryId,
            stockQuantity: product.stockQuantity,
            lowStockThreshold: product.lowStockThreshold,
            images: images,
            imageFiles: [],
            video: product.video || '',
            videoFile: null,
            inStock: product.inStock
        })

        setImagePreviews([])
        setVideoPreview(null)
        setView('edit')
    }

    const handleDelete = async (id) => {
        console.log('Delete button clicked for product ID:', id)
        
        if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
            console.log('Delete cancelled by user')
            return
        }
        
        console.log('Delete confirmed, sending request...')
        const loadingToast = toast.loading('Deleting product...')
        
        try {
            const url = `/api/admin/products/${id}`
            console.log('DELETE request to:', url)
            
            const response = await fetch(url, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                }
            })

            console.log('Response status:', response.status)
            const data = await response.json()
            console.log('Response data:', data)

            toast.dismiss(loadingToast)

            if (!response.ok) {
                console.error('Delete failed:', data.error)
                toast.error(data.error || 'Failed to delete product')
                return
            }

            toast.success(data.message || 'Product deleted successfully')
            fetchProducts()
        } catch (error) {
            console.error('Delete product error:', error)
            toast.dismiss(loadingToast)
            toast.error('Failed to delete product: ' + error.message)
        }
    }

    const resetForm = () => {
        // Revoke object URLs to prevent memory leaks
        imagePreviews.forEach(url => URL.revokeObjectURL(url))
        if (videoPreview) URL.revokeObjectURL(videoPreview)
        
        setProductData({
            name: '',
            description: '',
            mrp: '',
            price: '',
            categoryId: '',
            stockQuantity: 10,
            lowStockThreshold: 10,
            images: [],
            imageFiles: [],
            video: '',
            videoFile: null,
            inStock: true
        })
        setImagePreviews([])
        setVideoPreview(null)
    }

    useEffect(() => {
        fetchProducts()
        fetchCategories()
    }, [])

    // Search & Pagination State
    const [searchTerm, setSearchTerm] = useState('')
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 20

    // Filter and Paginate
    const filteredProducts = products.filter(product => 
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product?.category?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage)
    const startIndex = (currentPage - 1) * itemsPerPage
    const displayedProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage)

    const handleSearch = (e) => {
        setSearchTerm(e.target.value)
        setCurrentPage(1) // Reset to page 1 on search
    }

    const goToNextPage = () => {
        if (currentPage < totalPages) setCurrentPage(prev => prev + 1)
    }

    const goToPrevPage = () => {
        if (currentPage > 1) setCurrentPage(prev => prev - 1)
    }

    if (loading && view === 'list') return <Loading />

    // VIEW: LIST
    if (view === 'list') {
        return (
            <div className="text-slate-500 mb-40">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 mb-2">Products</h1>
                        <p className="text-slate-600">Manage your store inventory</p>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                        <button
                            onClick={() => {
                                resetForm()
                                setEditingProduct(null)
                                setView('create')
                            }}
                            className="flex items-center gap-2 justify-center bg-slate-900 text-white px-6 py-3 rounded-xl hover:bg-slate-800 transition shadow-lg font-medium w-full sm:w-auto"
                        >
                            <PlusIcon size={20} />
                            Add Product
                        </button>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="mb-6 relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <SearchIcon className="text-slate-400" size={20} />
                    </div>
                    <input
                        type="text"
                        placeholder="Search products by name or category..."
                        value={searchTerm}
                        onChange={handleSearch}
                        className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition shadow-sm"
                    />
                </div>

                {products.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-16 text-center">
                        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <PackageIcon className="text-slate-500" size={40} />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-2">No products found</h3>
                        <p className="text-slate-500 mb-8 max-w-sm mx-auto">
                            Start building your catalog by adding your first product.
                        </p>
                        <button
                            onClick={() => {
                                resetForm()
                                setEditingProduct(null)
                                setView('create')
                            }}
                            className="inline-flex items-center gap-2 bg-slate-900 text-white px-8 py-3 rounded-xl hover:bg-slate-800 transition shadow-lg font-medium"
                        >
                            <PlusIcon size={20} />
                            Add Product
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-100">
                                    <thead className="bg-slate-50/50">
                                        <tr>
                                            <th className="py-4 px-6 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Product</th>
                                            <th className="py-4 px-6 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
                                            <th className="py-4 px-6 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Price</th>
                                            <th className="py-4 px-6 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">Stock</th>
                                            <th className="py-4 px-6 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-slate-100">
                                        {displayedProducts.length > 0 ? (
                                            displayedProducts.map((product) => {
                                                let productImages = []
                                                try {
                                                    productImages = typeof product.images === 'string' ? JSON.parse(product.images) : (product.images || [])
                                                } catch (e) { productImages = [] }

                                                return (
                                                    <tr key={product.id} className="hover:bg-slate-50/80 transition-colors">
                                                        <td className="py-4 px-6">
                                                            <div className="flex items-center gap-4">
                                                                <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0">
                                                                    {productImages[0] ? (
                                                                        <img src={productImages[0]} alt={product.name} className="w-full h-full object-cover" onError={(e) => e.target.src = '/default-product.png'} />
                                                                    ) : (
                                                                        <div className="flex items-center justify-center w-full h-full"><ImageIcon size={16} className="text-slate-400" /></div>
                                                                    )}
                                                                </div>
                                                                <div className="font-medium text-slate-900">{product.name}</div>
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-6"><span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-medium">{product.category?.name || 'Uncategorized'}</span></td>
                                                        <td className="py-4 px-6 font-medium text-slate-900">${product.price?.toFixed(2)}</td>
                                                        <td className="py-4 px-6 text-center">{product.stockQuantity}</td>
                                                        <td className="py-4 px-6 text-right">
                                                            <div className="flex justify-end gap-2">
                                                                <button onClick={() => handleEdit(product)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-lg"><EditIcon size={18} /></button>
                                                                <button onClick={() => handleDelete(product.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-slate-50 rounded-lg"><TrashIcon size={18} /></button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )
                                            })
                                        ) : (
                                            <tr>
                                                <td colSpan="5" className="py-12 text-center text-slate-500">
                                                    No products found matching "{searchTerm}"
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Pagination Controls */}
                        {filteredProducts.length > 0 && (
                            <div className="flex items-center justify-between mt-6 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                                <div className="text-sm text-slate-600">
                                    Showing <span className="font-semibold text-slate-900">{startIndex + 1}</span> to <span className="font-semibold text-slate-900">{Math.min(startIndex + itemsPerPage, filteredProducts.length)}</span> of <span className="font-semibold text-slate-900">{filteredProducts.length}</span> results
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={goToPrevPage}
                                        disabled={currentPage === 1}
                                        className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition hover:text-indigo-600"
                                    >
                                        <ChevronLeftIcon size={20} />
                                    </button>
                                    <span className="text-sm font-medium px-2">Page {currentPage} of {totalPages}</span>
                                    <button
                                        onClick={goToNextPage}
                                        disabled={currentPage === totalPages}
                                        className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition hover:text-indigo-600"
                                    >
                                        <ChevronRightIcon size={20} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        )
    }

    // Combine current images for grid
    // Logic: 0 -> Primary, 1 -> Video, 2+ -> Secondary
    const allImages = [...productData.images, ...imagePreviews]
    const hasVideo = !!productData.video || !!videoPreview
    const canSave = Boolean(
        (productData.name || '').trim() &&
        (productData.description || '').trim() &&
        productData.price !== '' &&
        productData.categoryId &&
        (productData.images.length + productData.imageFiles.length + imagePreviews.length) > 0
    )

    return (
        <div className="max-w-5xl mx-auto pb-20">
            {/* Action Header */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => {
                            setView('list')
                            resetForm()
                        }}
                        className="p-2 hover:bg-slate-100 rounded-full transition text-slate-500"
                    >
                        <ArrowLeftIcon size={24} />
                    </button>
                    <h1 className="text-2xl font-bold text-slate-900">
                        {editingProduct ? 'Edit Product' : 'Add New Product'}
                    </h1>
                </div>
                <div className="flex gap-3">
                    <button 
                         onClick={() => {
                            setView('list')
                            resetForm()
                        }}
                        className="px-6 py-2.5 bg-white border border-slate-300 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition"
                    >
                        Discard
                    </button>
                    <button 
                        onClick={handleSubmit}
                        disabled={!canSave}
                        className={`px-6 py-2.5 rounded-xl transition shadow-lg flex items-center gap-2 font-medium ${canSave ? 'bg-slate-900 text-white hover:bg-slate-800' : 'bg-slate-200 text-slate-500 cursor-not-allowed'}`}
                    >
                        <SaveIcon size={18} />
                        Save Product
                    </button>
                </div>
            </div>
            {!canSave && (
                <p className="text-sm text-red-500 mb-4">
                    Add name, description, price, category, store, and at least one image to enable saving.
                </p>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Column */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Basic Info Card */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <h2 className="text-lg font-semibold text-slate-900 mb-4">Basic Information</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                                <input
                                    type="text"
                                    value={productData.name}
                                    onChange={(e) => setProductData({ ...productData, name: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition"
                                    placeholder="Short sleeve t-shirt"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                                <textarea
                                    value={productData.description}
                                    onChange={(e) => setProductData({ ...productData, description: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition min-h-[150px]"
                                    placeholder="Product description..."
                                />
                            </div>
                        </div>
                    </div>

                    {/* Media Card - New Grid Layout */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <h2 className="text-lg font-semibold text-slate-900 mb-4">Media</h2>
                        
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            
                            {/* Slot 1: Primary Image */}
                            <div className="col-span-2 row-span-2 aspect-square relative rounded-xl border-2 border-dashed border-slate-200 overflow-hidden group bg-slate-50 flex flex-col items-center justify-center">
                                {allImages.length > 0 ? (
                                    <>
                                        <img src={allImages[0]} className="w-full h-full object-cover" alt="Primary" />
                                        <span className="absolute top-3 left-3 bg-slate-900/80 text-white text-xs px-2 py-1 rounded-md mb-2 z-10">Primary</span>
                                        <button 
                                            onClick={() => removeImage(0)}
                                            className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-sm text-red-500 hover:bg-red-50 transition z-10"
                                        >
                                            <TrashIcon size={16} />
                                        </button>
                                    </>
                                ) : (
                                    <div 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 transition"
                                    >
                                        <ImageIcon className="text-slate-400 mb-2" size={40} />
                                        <span className="text-slate-500 font-medium">Add Primary Image</span>
                                    </div>
                                )}
                            </div>

                            {/* Slot 2: Video */}
                            <div className="col-span-1 aspect-square relative rounded-xl border-2 border-dashed border-slate-200 overflow-hidden group bg-slate-50 flex flex-col items-center justify-center">
                                {hasVideo ? (
                                    <>
                                        <video 
                                            src={videoPreview || productData.video} 
                                            className="w-full h-full object-cover"
                                            controls={false}
                                        />
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                            <VideoIcon className="text-white drop-shadow-md" size={32} />
                                        </div>
                                        <button 
                                            onClick={removeVideo}
                                            className="absolute top-1 right-1 bg-white rounded-full p-1.5 shadow-sm text-red-500 hover:bg-red-50 transition z-10"
                                        >
                                            <XIcon size={14} />
                                        </button>
                                    </>
                                ) : (
                                    <div 
                                        onClick={() => videoInputRef.current?.click()}
                                        className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 transition"
                                    >
                                        <VideoIcon className="text-slate-400 mb-1" size={24} />
                                        <span className="text-xs text-slate-500 font-medium text-center px-1">Add Video</span>
                                    </div>
                                )}
                            </div>

                            {/* Slots 3-10: Additional Images */}
                            {Array.from({ length: 9 }).map((_, i) => {
                                const imageIndex = i + 1; // 0 is primary, start from 1
                                const image = allImages[imageIndex];
                                
                                return (
                                    <div key={i} className="col-span-1 aspect-square relative rounded-xl border-2 border-dashed border-slate-200 overflow-hidden group bg-slate-50 flex flex-col items-center justify-center">
                                        {image ? (
                                            <>
                                                <img src={image} className="w-full h-full object-cover" />
                                                <button 
                                                    onClick={() => removeImage(imageIndex)}
                                                    className="absolute top-1 right-1 bg-white rounded-full p-1.5 shadow-sm text-red-500 hover:bg-red-50 transition z-10 opacity-0 group-hover:opacity-100"
                                                >
                                                    <XIcon size={14} />
                                                </button>
                                            </>
                                        ) : (
                                            <div 
                                                onClick={() => fileInputRef.current?.click()}
                                                className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 transition"
                                            >
                                                <PlusIcon className="text-slate-300" size={24} />
                                            </div>
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                        
                        {/* Hidden Inputs */}
                        <input
                            type="file"
                            ref={fileInputRef}
                            multiple
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                        />
                         <input
                            type="file"
                            ref={videoInputRef}
                            accept="video/*"
                            onChange={handleVideoUpload}
                            className="hidden"
                        />
                    </div>

                    {/* Pricing Card */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <h2 className="text-lg font-semibold text-slate-900 mb-4">Pricing</h2>
                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Price</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                                    <input
                                        type="number"
                                        value={productData.price}
                                        onChange={(e) => {
                                            const val = e.target.value
                                            setProductData(prev => ({
                                                ...prev,
                                                price: val,
                                                mrp: prev.mrp ? prev.mrp : val
                                            }))
                                        }}
                                        className="w-full pl-8 pr-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Compare-at price</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                                    <input
                                        type="number"
                                        value={productData.mrp}
                                        onChange={(e) => setProductData({ ...productData, mrp: e.target.value })}
                                        className="w-full pl-8 pr-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Inventory Card */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <h2 className="text-lg font-semibold text-slate-900 mb-4">Inventory</h2>
                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Quantity</label>
                                <input
                                    type="number"
                                    value={productData.stockQuantity}
                                    onChange={(e) => setProductData({ ...productData, stockQuantity: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Low Stock Warning</label>
                                <input
                                    type="number"
                                    value={productData.lowStockThreshold}
                                    onChange={(e) => setProductData({ ...productData, lowStockThreshold: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Column */}
                <div className="space-y-6">
                    {/* Status Card */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <h2 className="text-lg font-semibold text-slate-900 mb-4">Status</h2>
                        <div className="flex items-center justify-between">
                             <span className="text-sm font-medium text-slate-700">Active</span>
                             <div 
                                onClick={() => setProductData({ ...productData, inStock: !productData.inStock })}
                                className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${productData.inStock ? 'bg-green-500' : 'bg-slate-300'}`}
                            >
                                <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${productData.inStock ? 'translate-x-6' : 'translate-x-0'}`}></div>
                             </div>
                        </div>
                        <p className="text-xs text-slate-500 mt-2">
                            {productData.inStock ? 'This product will be visible to customers.' : 'This product is hidden from customers.'}
                        </p>
                    </div>

                    {/* Organization Card */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <h2 className="text-lg font-semibold text-slate-900 mb-4">Organization</h2>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                            <select
                                value={productData.categoryId}
                                onChange={(e) => setProductData({ ...productData, categoryId: e.target.value })}
                                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition appearance-none"
                            >
                                <option value="">Select Category</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
