import { create } from 'zustand';
import Taro from '@tarojs/taro';
import { PreparationOrder, PrepStatus, MaterialItem, HandoverRecord, FeedbackRecord } from '@/types/preparation';
import { mockOrders } from '@/data/mockData';
import { generateId } from '@/utils';

const STORAGE_KEY = 'ortho_prep_orders_v1';

const loadFromStorage = (): PreparationOrder[] => {
  try {
    const raw = Taro.getStorageSync(STORAGE_KEY);
    if (raw && Array.isArray(raw) && raw.length > 0) {
      console.log('[PrepStore] loaded from storage, count:', raw.length);
      return raw;
    }
  } catch (e) {
    console.warn('[PrepStore] load from storage failed:', e);
  }
  return [...mockOrders];
};

const saveToStorage = (orders: PreparationOrder[]) => {
  try {
    Taro.setStorageSync(STORAGE_KEY, orders);
    console.log('[PrepStore] saved to storage, count:', orders.length);
  } catch (e) {
    console.error('[PrepStore] save to storage failed:', e);
  }
};

const isRequiredMaterialsAllChecked = (materials: MaterialItem[]): boolean => {
  return materials.filter((m) => m.required !== false).every((m) => m.checked);
};

interface PrepState {
  orders: PreparationOrder[];
  currentOrder: PreparationOrder | null;
  _hydrated: boolean;
  hydrate: () => void;
  persist: () => void;
  setCurrentOrder: (order: PreparationOrder | null) => void;
  addOrder: (order: Omit<PreparationOrder, 'id' | 'createdAt' | 'status'>) => void;
  updateOrderStatus: (id: string, status: PrepStatus) => void;
  toggleMaterial: (orderId: string, materialId: string) => void;
  setHandover: (orderId: string, handover: HandoverRecord) => void;
  setFeedback: (orderId: string, feedback: FeedbackRecord) => void;
  generateNextRemind: (orderId: string, followUpRemind: string, nextVisitNotes: string) => void;
  getOrdersByStatus: (status: PrepStatus | 'all') => PreparationOrder[];
  getOrderById: (id: string) => PreparationOrder | undefined;
}

export const usePrepStore = create<PrepState>((set, get) => ({
  orders: [],
  currentOrder: null,
  _hydrated: false,

  hydrate: () => {
    if (get()._hydrated) return;
    const data = loadFromStorage();
    set({ orders: data, _hydrated: true });
  },

  persist: () => {
    saveToStorage(get().orders);
  },

  setCurrentOrder: (order) => {
    set({ currentOrder: order });
  },

  addOrder: (orderData) => {
    const newOrder: PreparationOrder = {
      ...orderData,
      id: generateId(),
      createdAt: new Date().toISOString(),
      status: 'pending' as PrepStatus
    };
    const newOrders = [newOrder, ...get().orders];
    set({ orders: newOrders });
    get().persist();
    console.log('[PrepStore] addOrder:', newOrder.caseNo);
  },

  updateOrderStatus: (id, status) => {
    const newOrders = get().orders.map((o) =>
      o.id === id ? { ...o, status } : o
    );
    set({ orders: newOrders });
    get().persist();
    console.log('[PrepStore] updateOrderStatus:', id, '->', status);
  },

  toggleMaterial: (orderId, materialId) => {
    const newOrders = get().orders.map((o) => {
      if (o.id !== orderId) return o;
      const newMaterials: MaterialItem[] = o.materials.map((m) =>
        m.id === materialId ? { ...m, checked: !m.checked } : m
      );
      const requiredAllChecked = isRequiredMaterialsAllChecked(newMaterials);
      let newStatus = o.status;
      if (requiredAllChecked && (o.status === 'pending' || o.status === 'preparing')) {
        newStatus = 'ready';
      } else if (!requiredAllChecked && o.status === 'ready') {
        newStatus = 'preparing';
      } else if (!requiredAllChecked && o.status === 'pending') {
        newStatus = 'preparing';
      }
      return { ...o, materials: newMaterials, status: newStatus };
    });
    set({ orders: newOrders });
    get().persist();
  },

  setHandover: (orderId, handover) => {
    const newOrders = get().orders.map((o) =>
      o.id === orderId
        ? { ...o, handover, status: 'handover' as PrepStatus }
        : o
    );
    set({ orders: newOrders });
    get().persist();
    console.log('[PrepStore] setHandover:', orderId);
  },

  setFeedback: (orderId, feedback) => {
    const newOrders = get().orders.map((o) =>
      o.id === orderId
        ? { ...o, feedback, status: 'done' as PrepStatus }
        : o
    );
    set({ orders: newOrders });
    get().persist();
    console.log('[PrepStore] setFeedback:', orderId);
  },

  generateNextRemind: (orderId, followUpRemind, nextVisitNotes) => {
    const newOrders = get().orders.map((o) => {
      if (o.id !== orderId) return o;
      const updatedFeedback = o.feedback
        ? { ...o.feedback, nextRemindGenerated: true }
        : undefined;
      return {
        ...o,
        followUpRemind,
        nextVisitNotes,
        feedback: updatedFeedback
      };
    });
    set({ orders: newOrders });
    get().persist();
    console.log('[PrepStore] generateNextRemind:', orderId);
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

export { isRequiredMaterialsAllChecked };
