import { createSlice, createSelector } from '@reduxjs/toolkit'
import { generateOrderNumber } from '../../utils/helpers.js'
import {
  cartCleared,
  selectCartLines,
  selectCartItemCount,
  selectCartSubtotal,
} from './cartSlice.js'

const initialState = {
  // The most recent order (a receipt). null until an order is placed.
  completedOrder: null,
}

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    // The order snapshot itself is built by the placeOrder thunk below; the
    // reducer only stores the finished receipt.
    orderRecorded(state, action) {
      state.completedOrder = action.payload
    },

    // Forgets the current receipt (for example when leaving the confirmation
    // page, so a refresh does not show a stale order forever)
    orderCleared(state) {
      state.completedOrder = null
    },
  },
})

export const { orderRecorded, orderCleared } = ordersSlice.actions

// Selectors
export const selectCompletedOrder = (state) => state.orders.completedOrder

// True while there is nothing to check out (cart is empty). The checkout page
// and the place-order flow both use this as a guard.
export const selectCartIsEmpty = createSelector(
  [selectCartItemCount],
  (itemCount) => itemCount === 0
)

// Thunk: turns the cart into an order and empties it.
//
// An order is a RECEIPT, so we COPY names and prices into it (a snapshot).
// The cart is "live" (it looks up current prices), but a receipt must never
// change even if a product's price or discount changes later.
//
// "customer" is the cleaned checkout form data: { fullName, email, phone, ... }
export function placeOrder(customer) {
  return (dispatch, getState) => {
    const state = getState()
    const cartLines = selectCartLines(state)
    const itemCount = selectCartItemCount(state)
    const subtotal = selectCartSubtotal(state)

    if (itemCount === 0) {
      return null // nothing to order
    }

    const order = {
      orderNumber: generateOrderNumber(),
      placedAt: new Date().toISOString(),
      customer,
      items: cartLines.map((line) => ({
        productId: line.product.id,
        name: line.product.name,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        lineTotal: line.lineTotal,
      })),
      itemCount,
      total: subtotal,
    }

    dispatch(orderRecorded(order))
    dispatch(cartCleared())

    return order
  }
}

export default ordersSlice.reducer
