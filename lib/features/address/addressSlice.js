import { createSlice } from '@reduxjs/toolkit'

// Helper to get user-specific localStorage key
const getUserAddressKey = () => {
    if (typeof window === 'undefined') return null
    const userStr = localStorage.getItem('user')
    if (!userStr) return null
    try {
        const user = JSON.parse(userStr)
        return `addresses_${user.id}`
    } catch {
        return null
    }
}

// Load addresses from localStorage for current user
const loadAddresses = () => {
    const key = getUserAddressKey()
    if (!key) return []
    try {
        const saved = localStorage.getItem(key)
        return saved ? JSON.parse(saved) : []
    } catch {
        return []
    }
}

// Save addresses to localStorage for current user
const saveAddresses = (addresses) => {
    const key = getUserAddressKey()
    if (!key) return
    try {
        localStorage.setItem(key, JSON.stringify(addresses))
    } catch (error) {
        console.error('Failed to save addresses:', error)
    }
}

const addressSlice = createSlice({
    name: 'address',
    initialState: {
        list: [], // Start empty, will be loaded via loadUserAddresses action
    },
    reducers: {
        addAddress: (state, action) => {
            state.list.push(action.payload)
            saveAddresses(state.list)
        },
        removeAddress: (state, action) => {
            state.list.splice(action.payload, 1)
            saveAddresses(state.list)
        },
        setAddressList: (state, action) => {
            state.list = action.payload
            saveAddresses(state.list)
        },
        loadUserAddresses: (state) => {
            state.list = loadAddresses()
        },
        clearAddresses: (state) => {
            state.list = []
            const key = getUserAddressKey()
            if (key) {
                localStorage.removeItem(key)
            }
        }
    }
})

export const { addAddress, removeAddress, setAddressList, loadUserAddresses, clearAddresses } = addressSlice.actions

export default addressSlice.reducer