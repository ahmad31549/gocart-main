'use client'
import { useEffect, useState } from "react"
import { 
    ShieldCheckIcon, PlusIcon, TrashIcon, UserIcon, MailIcon, 
    LockIcon, CheckCircleIcon, XCircleIcon
} from "lucide-react"
import toast from "react-hot-toast"
import Loading from "@/components/Loading"

export default function AdminsPage() {
    const [loading, setLoading] = useState(true)
    const [admins, setAdmins] = useState([])
    const [showModal, setShowModal] = useState(false)
    const [currentAdmin, setCurrentAdmin] = useState(null) // For handling current user logic if needed

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'admin' // or super_admin
    })

    const fetchAdmins = async () => {
        try {
            const response = await fetch('/api/admin/admins')
            if (response.status === 403) {
                toast.error('Access Denied: Super Admin Area')
                // Redirect logic could be here, or just show error
                return
            }
            const data = await response.json()
            if (response.ok) {
                setAdmins(data.admins || [])
            }
        } catch (error) {
            console.error('Fetch admins error:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchAdmins()
        // Get current admin info from local storage for UI checks (e.g. don't delete yourself)
        const stored = localStorage.getItem('admin')
        if (stored) setCurrentAdmin(JSON.parse(stored))
    }, [])

    const handleCreate = async (e) => {
        e.preventDefault()
        try {
            const response = await fetch('/api/admin/admins', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            })
            const data = await response.json()
            
            if (response.ok) {
                toast.success('Admin created successfully')
                setAdmins([data.admin, ...admins])
                setShowModal(false)
                setFormData({ name: '', email: '', password: '', role: 'admin' })
            } else {
                toast.error(data.error || 'Failed to create admin')
            }
        } catch (error) {
            toast.error('Failed to create admin')
        }
    }

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this admin?')) return

        try {
            const response = await fetch(`/api/admin/admins/${id}`, {
                method: 'DELETE'
            })
            
            if (response.ok) {
                toast.success('Admin deleted successfully')
                setAdmins(admins.filter(a => a.id !== id))
            } else {
                const data = await response.json()
                toast.error(data.error || 'Failed to delete')
            }
        } catch (error) {
            toast.error('Failed to delete admin')
        }
    }

    const toggleStatus = async (admin) => {
        try {
            const newStatus = !admin.isActive
            const response = await fetch(`/api/admin/admins/${admin.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isActive: newStatus })
            })

            if (response.ok) {
                toast.success(`Admin ${newStatus ? 'activated' : 'deactivated'}`)
                setAdmins(admins.map(a => a.id === admin.id ? { ...a, isActive: newStatus } : a))
            }
        } catch (error) {
            toast.error('Failed to update status')
        }
    }

    if (loading) return <Loading />

    return (
        <div className="max-w-6xl mx-auto pb-20">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">User Management</h1>
                    <p className="text-slate-600">Manage team access and roles</p>
                </div>
                <button 
                    onClick={() => setShowModal(true)}
                    className="bg-slate-900 text-white px-6 py-2.5 rounded-xl hover:bg-slate-800 transition shadow-lg flex items-center gap-2 font-medium"
                >
                    <PlusIcon size={18} />
                    Add New Admin
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                            <th className="p-4 font-semibold text-slate-600 text-sm">Name</th>
                            <th className="p-4 font-semibold text-slate-600 text-sm">Email</th>
                            <th className="p-4 font-semibold text-slate-600 text-sm">Role</th>
                            <th className="p-4 font-semibold text-slate-600 text-sm">Status</th>
                            <th className="p-4 font-semibold text-slate-600 text-sm text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {admins.map(admin => (
                            <tr key={admin.id} className="hover:bg-slate-50/50 transition">
                                <td className="p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-sm">
                                            {admin.name.charAt(0).toUpperCase()}
                                        </div>
                                        <span className="font-medium text-slate-900">{admin.name}</span>
                                    </div>
                                </td>
                                <td className="p-4 text-slate-600">{admin.email}</td>
                                <td className="p-4">
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                                        admin.role === 'super_admin' 
                                        ? 'bg-indigo-50 text-indigo-700 border-indigo-100' 
                                        : 'bg-slate-100 text-slate-600 border-slate-200'
                                    }`}>
                                        {admin.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                                    </span>
                                </td>
                                <td className="p-4">
                                    <button 
                                        onClick={() => toggleStatus(admin)}
                                        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer border ${
                                            admin.isActive 
                                            ? 'bg-green-50 text-green-700 border-green-100 hover:bg-green-100' 
                                            : 'bg-red-50 text-red-700 border-red-100 hover:bg-red-100'
                                        }`}
                                    >
                                        {admin.isActive ? (
                                            <><CheckCircleIcon size={12} /> Active</>
                                        ) : (
                                            <><XCircleIcon size={12} /> Inactive</>
                                        )}
                                    </button>
                                </td>
                                <td className="p-4 text-right">
                                    {admin.id !== currentAdmin?.id && admin.role !== 'super_admin' && (
                                        <button 
                                            onClick={() => handleDelete(admin.id)}
                                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                                            title="Delete Admin"
                                        >
                                            <TrashIcon size={18} />
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {admins.length === 0 && (
                    <div className="p-12 text-center text-slate-500">
                        No admins found
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-slate-900">Add New Admin</h2>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                                <XCircleIcon size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleCreate} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                <div className="relative">
                                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input 
                                        type="text" 
                                        required
                                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                                        placeholder="John Doe"
                                        value={formData.name}
                                        onChange={e => setFormData({...formData, name: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                                <div className="relative">
                                    <MailIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input 
                                        type="email" 
                                        required
                                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                                        placeholder="john@example.com"
                                        value={formData.email}
                                        onChange={e => setFormData({...formData, email: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                                <div className="relative">
                                    <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input 
                                        type="password" 
                                        required
                                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                                        placeholder="Min 6 characters"
                                        value={formData.password}
                                        onChange={e => setFormData({...formData, password: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input 
                                            type="radio" 
                                            name="role" 
                                            value="admin"
                                            checked={formData.role === 'admin'}
                                            onChange={e => setFormData({...formData, role: e.target.value})}
                                            className="text-slate-900 focus:ring-slate-900"
                                        />
                                        <span className="text-sm text-slate-700">Admin</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input 
                                            type="radio" 
                                            name="role" 
                                            value="super_admin"
                                            checked={formData.role === 'super_admin'}
                                            onChange={e => setFormData({...formData, role: e.target.value})}
                                            className="text-slate-900 focus:ring-slate-900"
                                        />
                                        <span className="text-sm text-slate-700">Super Admin</span>
                                    </label>
                                </div>
                            </div>
                            <button 
                                type="submit" 
                                className="w-full bg-slate-900 text-white py-3 rounded-xl font-medium hover:bg-slate-800 transition shadow-lg mt-2"
                            >
                                Create Account
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
