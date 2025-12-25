import { createSlice } from '@reduxjs/toolkit'

const wishlistSlice = createSlice({
    name: 'wishlist',
    initialState: {
        items: {}, // { productId: true } format for easy lookup
        total: 0,
    },
    reducers: {
        addToWishlist: (state, action) => {
            const { productId } = action.payload
            if (!state.items[productId]) {
                state.items[productId] = true
                state.total += 1
            }
        },
        removeFromWishlist: (state, action) => {
            const { productId } = action.payload
            if (state.items[productId]) {
                delete state.items[productId]
                state.total -= 1
            }
        },
        toggleWishlist: (state, action) => {
            const { productId } = action.payload
            if (state.items[productId]) {
                delete state.items[productId]
                state.total -= 1
            } else {
                state.items[productId] = true
                state.total += 1
            }
        },
        clearWishlist: (state) => {
            state.items = {}
            state.total = 0
        },
        setWishlist: (state, action) => {
            state.items = action.payload.items
            state.total = action.payload.total
        },
    }
})

export const { addToWishlist, removeFromWishlist, toggleWishlist, clearWishlist, setWishlist } = wishlistSlice.actions

export default wishlistSlice.reducer














