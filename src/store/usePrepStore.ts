import { create } from 'zustand';
import { PreparationOrder, PrepStatus, MaterialItem, HandoverRecord, FeedbackRecord } from '@/types/preparation';
import { mockOrders } from '@/data/mockData';
import { generateId } from '@/utils';

interface PrepState {
  orders: PreparationOrder[];
  currentOrder: PreparationOrder | null;
  setCurrentOrder: (order: PreparationOrder | null) => void;
  addOrder: (order: Omit<PreparationOrder, 'id' | 'createdAt' | 'status'>) => void;
  updateOrderStatus: (id: string, status: PrepStatus) => void;
  toggleMaterial: (orderId: string, materialId: string) => void;
  setHandover: (orderId: string, handover: HandoverRecord) => void;
  setFeedback: (orderId: string, feedback: FeedbackRecord) => void;
  getOrdersByStatus: (status: PrepStatus | 'all') => PreparationOrder[];
  getOrderById: (id: string) => PreparationOrder | undefined;
}

export const usePrepStore = create<PrepState>((set, get) => ({
  orders: [...mockOrders],
  currentOrder: null,

  setCurrentOrder: (order) => set({ currentOrder: order }),

  addOrder: (orderData) => {
    const newOrder: PreparationOrder = {
      ...orderData,
      id: generateId(),
      createdAt: new Date().toISOString(),
      status: 'pending' as PrepStatus
    };
    set((state) => ({ orders: [newOrder, ...state.orders] }));
    console.log('[PrepStore] addOrder:', newOrder.caseNo);
  },

  updateOrderStatus: (id, status) => {
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === id ? { ...o, status } : o
      )
    }));
    console.log('[PrepStore] updateOrderStatus:', id, '->', status);
  },

  toggleMaterial: (orderId, materialId) => {
    set((state) => ({
      orders: state.orders.map((o) => {
        if (o.id !== orderId) return o;
        const newMaterials: MaterialItem[] = o.materials.map((m) =>
          m.id === materialId ? { ...m, checked: !m.checked } : m
        );
        const allChecked = newMaterials.every((m) => m.checked);
        let newStatus = o.status;
        if (allChecked && (o.status === 'pending' || o.status === 'preparing')) {
          newStatus = 'ready';
        } else if (!allChecked && o.status === 'ready') {
          newStatus = 'preparing';
        } else if (!allChecked && o.status === 'pending') {
          newStatus = 'preparing';
        }
        return { ...o, materials: newMaterials, status: newStatus };
      })
    }));
  },

  setHandover: (orderId, handover) => {
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId
          ? { ...o, handover, status: 'feedback' as PrepStatus }
          : o
      )
    }));
    console.log('[PrepStore] setHandover:', orderId);
  },

  setFeedback: (orderId, feedback) => {
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId
          ? { ...o, feedback, status: 'done' as PrepStatus }
          : o
      )
    }));
    console.log('[PrepStore] setFeedback:', orderId);
  },

  getOrdersByStatus: (status) => {
    const { orders } = get();
    if (status === 'all') return orders;
    return orders.filter((o) => o.status === status);
  },

  getOrderById: (id) => {
    return get().orders.find((o) => o.id === id);
  }
}));
