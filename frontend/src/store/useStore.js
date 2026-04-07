import { create } from 'zustand';

const useStore = create((set) => ({
  user: null,
  role: null, // 'customer', 'driver', 'admin'
  cart: {
    fuelType: null,
    quantity: 0,
    pricePerLiter: 0,
    address: '',
    coordinates: null
  },
  setUser: (user, role) => set({ user, role }),
  updateCart: (updates) => set((state) => ({ cart: { ...state.cart, ...updates } })),
  clearCart: () => set({ cart: { fuelType: null, quantity: 0, pricePerLiter: 0, address: '', coordinates: null } }),
}));

export default useStore;
