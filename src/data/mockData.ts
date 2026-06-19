import { PreparationOrder, DEFAULT_MATERIALS } from '@/types/preparation';
import { generateId, getToday } from '@/utils';

const createMaterials = () =>
  DEFAULT_MATERIALS.map((m, idx) => ({
    id: generateId(),
    ...m,
    checked: false
  }));

const now = new Date();
const today = getToday();
const tomorrow = new Date(now.getTime() + 86400000).toISOString().slice(0, 10);
const yesterday = new Date(now.getTime() - 86400000).toISOString().slice(0, 10);

export const mockOrders: PreparationOrder[] = [
  {
    id: generateId(),
    caseNo: 'ZL-2024-0015',
    alignerStep: 12,
    planDate: today,
    doctorName: '王医生',
    assistantName: '李助理',
    instructionRemark: '13、23、33、43位附件粘接，注意模板对位',
    status: 'pending',
    createdAt: new Date(now.getTime() - 3600000).toISOString(),
    createdBy: '李助理',
    materials: createMaterials()
  },
  {
    id: generateId(),
    caseNo: 'ZL-2024-0018',
    alignerStep: 8,
    planDate: today,
    doctorName: '张医生',
    assistantName: '陈助理',
    instructionRemark: '上下颌附件共8颗',
    status: 'preparing',
    createdAt: new Date(now.getTime() - 7200000).toISOString(),
    createdBy: '陈助理',
    materials: [
      ...createMaterials().map((m, i) => ({ ...m, checked: i < 2 }))
    ]
  },
  {
    id: generateId(),
    caseNo: 'ZL-2024-0022',
    alignerStep: 15,
    planDate: today,
    doctorName: '刘医生',
    assistantName: '李助理',
    status: 'ready',
    createdAt: new Date(now.getTime() - 10800000).toISOString(),
    createdBy: '李助理',
    materials: [
      ...createMaterials().map(m => ({ ...m, checked: true }))
    ]
  },
  {
    id: generateId(),
    caseNo: 'ZL-2024-0010',
    alignerStep: 6,
    planDate: tomorrow,
    doctorName: '王医生',
    assistantName: '王助理',
    instructionRemark: '仅上颌4颗附件',
    status: 'pending',
    createdAt: new Date(now.getTime() - 1800000).toISOString(),
    createdBy: '王助理',
    materials: createMaterials()
  },
  {
    id: generateId(),
    caseNo: 'ZL-2024-0008',
    alignerStep: 20,
    planDate: yesterday,
    doctorName: '张医生',
    assistantName: '陈助理',
    status: 'handover',
    createdAt: new Date(now.getTime() - 86400000 - 3600000).toISOString(),
    createdBy: '陈助理',
    materials: [
      ...createMaterials().map(m => ({ ...m, checked: true }))
    ],
    handover: {
      handoverTime: new Date(now.getTime() - 86400000 + 7200000).toISOString(),
      handoverPerson: '赵技工',
      receiver: '孙护士',
      confirmed: true
    }
  },
  {
    id: generateId(),
    caseNo: 'ZL-2024-0005',
    alignerStep: 10,
    planDate: yesterday,
    doctorName: '刘医生',
    assistantName: '李助理',
    status: 'feedback',
    createdAt: new Date(now.getTime() - 86400000 - 7200000).toISOString(),
    createdBy: '李助理',
    materials: [
      ...createMaterials().map(m => ({ ...m, checked: true }))
    ],
    handover: {
      handoverTime: new Date(now.getTime() - 86400000 + 3600000).toISOString(),
      handoverPerson: '赵技工',
      receiver: '周护士',
      confirmed: true
    }
  },
  {
    id: generateId(),
    caseNo: 'ZL-2024-0001',
    alignerStep: 5,
    planDate: new Date(now.getTime() - 2 * 86400000).toISOString().slice(0, 10),
    doctorName: '王医生',
    assistantName: '陈助理',
    status: 'done',
    createdAt: new Date(now.getTime() - 2 * 86400000 - 3600000).toISOString(),
    createdBy: '陈助理',
    materials: [
      ...createMaterials().map(m => ({ ...m, checked: true }))
    ],
    handover: {
      handoverTime: new Date(now.getTime() - 2 * 86400000 + 3600000).toISOString(),
      handoverPerson: '赵技工',
      receiver: '孙护士',
      confirmed: true
    },
    feedback: {
      completedAsPlanned: true,
      adjustedTeeth: false,
      templateFit: true,
      feedbackTime: new Date(now.getTime() - 2 * 86400000 + 7200000).toISOString(),
      feedbackPerson: '孙护士'
    }
  },
  {
    id: generateId(),
    caseNo: 'ZL-2023-1289',
    alignerStep: 18,
    planDate: new Date(now.getTime() - 3 * 86400000).toISOString().slice(0, 10),
    doctorName: '张医生',
    assistantName: '王助理',
    instructionRemark: '需要增加2颗舌侧扣',
    status: 'done',
    createdAt: new Date(now.getTime() - 3 * 86400000 - 7200000).toISOString(),
    createdBy: '王助理',
    materials: [
      ...createMaterials().map(m => ({ ...m, checked: true }))
    ],
    handover: {
      handoverTime: new Date(now.getTime() - 3 * 86400000 + 3600000).toISOString(),
      handoverPerson: '钱技工',
      receiver: '周护士',
      confirmed: true
    },
    feedback: {
      completedAsPlanned: true,
      adjustedTeeth: true,
      adjustedTeethRemark: '临时增加了33位附件',
      templateFit: false,
      templateFitRemark: '33位模板略有不贴合，已手动调整',
      feedbackTime: new Date(now.getTime() - 3 * 86400000 + 10800000).toISOString(),
      feedbackPerson: '周护士'
    }
  }
];
