import { create } from 'zustand';
import Taro from '@tarojs/taro';
import {
  PreparationOrder,
  PrepStatus,
  MaterialItem,
  HandoverRecord,
  FeedbackRecord,
  FollowUpRemind,
  FollowUpStatus,
  FollowUpGroup,
  TimelineEvent,
  TimelineEventType,
  DEFAULT_MATERIALS
} from '@/types/preparation';
import { mockOrders, mockFollowUpReminds } from '@/data/mockData';
import { generateId } from '@/utils';

const STORAGE_KEY = 'ortho_prep_orders_v2';
const STORAGE_REMINDS_KEY = 'ortho_prep_reminds_v1';
const LEGACY_STORAGE_KEY = 'ortho_prep_orders_v1';

const getTodayStr = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const normalizeMaterials = (materials: MaterialItem[]): MaterialItem[] => {
  return materials.map((m) => {
    if (m.required !== undefined) return m;
    const def = DEFAULT_MATERIALS.find((d) => d.name === m.name);
    return { ...m, required: def?.required !== false };
  });
};

const ensureTimeline = (order: PreparationOrder): TimelineEvent[] => {
  if (order.timeline && order.timeline.length > 0) {
    return order.timeline;
  }
  const events: TimelineEvent[] = [];
  events.push({
    id: generateId(),
    type: 'create',
    time: order.createdAt,
    operator: order.createdBy,
    description: '创建准备单'
  });
  const checkedCount = order.materials.filter((m) => m.checked).length;
  if (checkedCount > 0) {
    events.push({
      id: generateId(),
      type: 'materialCheck',
      time: order.createdAt,
      operator: order.createdBy,
      description: `勾选物料 ${checkedCount}/${order.materials.length} 项`
    });
  }
  if (order.handover) {
    events.push({
      id: generateId(),
      type: 'handover',
      time: order.handover.handoverTime,
      operator: order.handover.handoverPerson,
      description: `交接给 ${order.handover.receiver}`
    });
  }
  if (order.feedback) {
    events.push({
      id: generateId(),
      type: 'feedback',
      time: order.feedback.feedbackTime,
      operator: order.feedback.feedbackPerson,
      description: order.feedback.completedAsPlanned ? '术后回填：一切顺利' : '术后回填：存在异常'
    });
  }
  if (order.followUpRemind) {
    events.push({
      id: generateId(),
      type: 'followUp',
      time: order.feedback?.feedbackTime || order.createdAt,
      operator: order.feedback?.feedbackPerson || order.createdBy,
      description: '生成复诊提醒'
    });
  }
  return events.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());
};

const normalizeOrder = (order: PreparationOrder): PreparationOrder => {
  return {
    ...order,
    materials: normalizeMaterials(order.materials),
    timeline: ensureTimeline(order)
  };
};

const loadOrdersFromStorage = (): PreparationOrder[] => {
  try {
    const raw = Taro.getStorageSync(STORAGE_KEY);
    if (raw && Array.isArray(raw) && raw.length > 0) {
      console.log('[PrepStore] loaded orders from storage, count:', raw.length);
      return raw.map(normalizeOrder);
    }
  } catch (e) {
    console.warn('[PrepStore] load orders from storage failed:', e);
  }
  return [...mockOrders].map(normalizeOrder);
};

const loadRemindsFromStorage = (): FollowUpRemind[] => {
  try {
    const raw = Taro.getStorageSync(STORAGE_REMINDS_KEY);
    if (raw && Array.isArray(raw) && raw.length > 0) {
      console.log('[PrepStore] loaded reminds from storage, count:', raw.length);
      return raw;
    }
  } catch (e) {
    console.warn('[PrepStore] load reminds from storage failed:', e);
  }
  return [...mockFollowUpReminds];
};

const saveOrdersToStorage = (orders: PreparationOrder[]) => {
  try {
    Taro.setStorageSync(STORAGE_KEY, orders);
    console.log('[PrepStore] saved orders to storage, count:', orders.length);
  } catch (e) {
    console.error('[PrepStore] save orders to storage failed:', e);
  }
};

const saveRemindsToStorage = (reminds: FollowUpRemind[]) => {
  try {
    Taro.setStorageSync(STORAGE_REMINDS_KEY, reminds);
    console.log('[PrepStore] saved reminds to storage, count:', reminds.length);
  } catch (e) {
    console.error('[PrepStore] save reminds to storage failed:', e);
  }
};

const isRequiredMaterialsAllChecked = (materials: MaterialItem[]): boolean => {
  return materials.filter((m) => m.required !== false).every((m) => m.checked);
};

const getFollowUpGroup = (remind: FollowUpRemind): FollowUpGroup => {
  if (remind.status === 'completed') return 'later';
  const today = getTodayStr();
  const expected = remind.expectedDate;
  if (expected < today) return 'overdue';
  if (expected === today) return 'today';
  const todayDate = new Date(today);
  const weekLater = new Date(todayDate);
  weekLater.setDate(todayDate.getDate() + 7);
  const expectedDate = new Date(expected);
  if (expectedDate <= weekLater) return 'thisWeek';
  return 'later';
};

const addTimelineEvent = (
  order: PreparationOrder,
  type: TimelineEventType,
  operator: string,
  description: string,
  detail?: Record<string, unknown>
): PreparationOrder => {
  const event: TimelineEvent = {
    id: generateId(),
    type,
    time: new Date().toISOString(),
    operator,
    description,
    detail
  };
  return { ...order, timeline: [...order.timeline, event] };
};

interface PrepState {
  orders: PreparationOrder[];
  followUpReminds: FollowUpRemind[];
  currentOrder: PreparationOrder | null;
  _hydrated: boolean;
  hydrate: () => void;
  persist: () => void;
  setCurrentOrder: (order: PreparationOrder | null) => void;
  addOrder: (order: Omit<PreparationOrder, 'id' | 'createdAt' | 'status' | 'timeline'>) => void;
  updateOrderStatus: (id: string, status: PrepStatus) => void;
  toggleMaterial: (orderId: string, materialId: string) => void;
  setHandover: (orderId: string, handover: HandoverRecord) => void;
  setFeedback: (orderId: string, feedback: FeedbackRecord) => void;
  addFollowUpRemind: (remind: Omit<FollowUpRemind, 'id' | 'createdAt' | 'status'>) => string;
  updateFollowUpStatus: (remindId: string, status: FollowUpStatus, operator: string) => void;
  getFollowUpsByGroup: () => Record<FollowUpGroup, FollowUpRemind[]>;
  getOrdersByStatus: (status: PrepStatus | 'all') => PreparationOrder[];
  getOrderById: (id: string) => PreparationOrder | undefined;
  getFollowUpById: (id: string) => FollowUpRemind | undefined;
}

export const usePrepStore = create<PrepState>((set, get) => ({
  orders: [],
  followUpReminds: [],
  currentOrder: null,
  _hydrated: false,

  hydrate: () => {
    if (get()._hydrated) return;
    let orders = loadOrdersFromStorage();
    if (orders.length === 0) {
      try {
        const legacyRaw = Taro.getStorageSync(LEGACY_STORAGE_KEY);
        if (legacyRaw && Array.isArray(legacyRaw) && legacyRaw.length > 0) {
          console.log('[PrepStore] migrating from v1 storage, count:', legacyRaw.length);
          orders = legacyRaw.map(normalizeOrder);
        }
      } catch (e) {
        console.warn('[PrepStore] migrate from v1 failed:', e);
      }
    }
    orders = orders.map(normalizeOrder);
    const reminds = loadRemindsFromStorage();
    set({ orders, followUpReminds: reminds, _hydrated: true });
    if (orders.length > 0) {
      saveOrdersToStorage(orders);
    }
  },

  persist: () => {
    saveOrdersToStorage(get().orders);
    saveRemindsToStorage(get().followUpReminds);
  },

  setCurrentOrder: (order) => {
    set({ currentOrder: order });
  },

  addOrder: (orderData) => {
    const newOrder: PreparationOrder = {
      ...orderData,
      id: generateId(),
      createdAt: new Date().toISOString(),
      status: 'pending' as PrepStatus,
      timeline: []
    };
    const withTimeline = addTimelineEvent(newOrder, 'create', newOrder.createdBy, '创建准备单');
    const newOrders = [withTimeline, ...get().orders];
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
      const normalizedMats = normalizeMaterials(o.materials);
      const newMaterials: MaterialItem[] = normalizedMats.map((m) =>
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
      const checkedCount = newMaterials.filter((m) => m.checked).length;
      let updated = { ...o, materials: newMaterials, status: newStatus };
      updated = addTimelineEvent(updated, 'materialCheck', o.assistantName, `勾选物料 ${checkedCount}/${newMaterials.length} 项`, {
        materialId,
        newChecked: !o.materials.find((m) => m.id === materialId)?.checked
      });
      return updated;
    });
    set({ orders: newOrders });
    get().persist();
  },

  setHandover: (orderId, handover) => {
    const newOrders = get().orders.map((o) => {
      if (o.id !== orderId) return o;
      let updated = { ...o, handover, status: 'handover' as PrepStatus };
      updated = addTimelineEvent(updated, 'handover', handover.handoverPerson, `交接给 ${handover.receiver}`);
      return updated;
    });
    set({ orders: newOrders });
    get().persist();
    console.log('[PrepStore] setHandover:', orderId);
  },

  setFeedback: (orderId, feedback) => {
    const newOrders = get().orders.map((o) => {
      if (o.id !== orderId) return o;
      let updated = { ...o, feedback, status: 'done' as PrepStatus };
      updated = addTimelineEvent(
        updated,
        'feedback',
        feedback.feedbackPerson,
        feedback.completedAsPlanned ? '术后回填：一切顺利' : '术后回填：存在异常'
      );
      return updated;
    });
    set({ orders: newOrders });
    get().persist();
    console.log('[PrepStore] setFeedback:', orderId);
  },

  addFollowUpRemind: (remindData) => {
    const newRemind: FollowUpRemind = {
      ...remindData,
      id: generateId(),
      createdAt: new Date().toISOString(),
      status: 'pending' as FollowUpStatus
    };
    const newReminds = [newRemind, ...get().followUpReminds];
    const newOrders = get().orders.map((o) => {
      if (o.id !== remindData.sourceOrderId) return o;
      const updatedFeedback = o.feedback
        ? { ...o.feedback, nextRemindGenerated: true }
        : undefined;
      let updated: PreparationOrder = {
        ...o,
        followUpRemind: remindData.followUpContent,
        nextVisitNotes: remindData.nextVisitNotes,
        followUpRemindId: newRemind.id,
        feedback: updatedFeedback
      };
      updated = addTimelineEvent(updated, 'followUp', remindData.createdBy, '生成复诊提醒', {
        expectedDate: remindData.expectedDate,
        owner: remindData.owner
      });
      return updated;
    });
    set({ followUpReminds: newReminds, orders: newOrders });
    get().persist();
    console.log('[PrepStore] addFollowUpRemind:', newRemind.caseNo);
    return newRemind.id;
  },

  updateFollowUpStatus: (remindId, status, operator) => {
    const newReminds = get().followUpReminds.map((r) => {
      if (r.id !== remindId) return r;
      return {
        ...r,
        status,
        completedTime: status === 'completed' ? new Date().toISOString() : undefined,
        completedBy: status === 'completed' ? operator : undefined
      };
    });
    set({ followUpReminds: newReminds });
    get().persist();
    console.log('[PrepStore] updateFollowUpStatus:', remindId, '->', status);
  },

  getFollowUpsByGroup: () => {
    const { followUpReminds } = get();
    const groups: Record<FollowUpGroup, FollowUpRemind[]> = {
      overdue: [],
      today: [],
      thisWeek: [],
      later: []
    };
    followUpReminds.forEach((r) => {
      const g = getFollowUpGroup(r);
      groups[g].push(r);
    });
    Object.keys(groups).forEach((key) => {
      groups[key as FollowUpGroup].sort((a, b) => new Date(a.expectedDate).getTime() - new Date(b.expectedDate).getTime());
    });
    return groups;
  },

  getOrdersByStatus: (status) => {
    const { orders } = get();
    if (status === 'all') return orders;
    return orders.filter((o) => o.status === status);
  },

  getOrderById: (id) => {
    return get().orders.find((o) => o.id === id);
  },

  getFollowUpById: (id) => {
    return get().followUpReminds.find((r) => r.id === id);
  }
}));

export { isRequiredMaterialsAllChecked };
