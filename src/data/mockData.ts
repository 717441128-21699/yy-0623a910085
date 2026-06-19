import { PreparationOrder, DEFAULT_MATERIALS, AttachmentPosition } from '@/types/preparation';
import { generateId, getToday } from '@/utils';

const createMaterials = () =>
  DEFAULT_MATERIALS.map((m) => ({
    id: generateId(),
    ...m,
    checked: false
  }));

const createPositions = (data: Array<[string, number] | [string, number, string]>): AttachmentPosition[] =>
  data.map((d) => ({
    id: generateId(),
    tooth: d[0],
    quantity: d[1],
    remark: (d[2] as string) || undefined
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
    instructionRemark: '注意模板对位，粘接前吹干隔湿',
    attachmentPositions: createPositions([
      ['13', 1, '常规附件'],
      ['23', 1, '常规附件'],
      ['33', 1, '扣型附件'],
      ['43', 1, '扣型附件']
    ]),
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
    attachmentPositions: createPositions([
      ['14', 1], ['15', 1], ['24', 1], ['25', 1],
      ['34', 1], ['35', 1], ['44', 1], ['45', 1]
    ]),
    status: 'preparing',
    createdAt: new Date(now.getTime() - 7200000).toISOString(),
    createdBy: '陈助理',
    materials: createMaterials().map((m, i) => ({ ...m, checked: i < 2 }))
  },
  {
    id: generateId(),
    caseNo: 'ZL-2024-0022',
    alignerStep: 15,
    planDate: today,
    doctorName: '刘医生',
    assistantName: '李助理',
    attachmentPositions: createPositions([
      ['11', 1, '侧切牙位'],
      ['21', 1, '侧切牙位'],
      ['16', 1, '带环'],
      ['26', 1, '带环']
    ]),
    status: 'ready',
    createdAt: new Date(now.getTime() - 10800000).toISOString(),
    createdBy: '李助理',
    materials: createMaterials().map((m) => ({ ...m, checked: true }))
  },
  {
    id: generateId(),
    caseNo: 'ZL-2024-0010',
    alignerStep: 6,
    planDate: tomorrow,
    doctorName: '王医生',
    assistantName: '王助理',
    instructionRemark: '仅上颌4颗附件',
    attachmentPositions: createPositions([
      ['13', 1], ['14', 1], ['23', 1], ['24', 1]
    ]),
    followUpRemind: '上次33位扣型附件脱落，本次注意粘接强度',
    nextVisitNotes: '33位改用光固化复合树脂加强粘接',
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
    attachmentPositions: createPositions([
      ['13', 1], ['14', 1], ['23', 1], ['24', 1],
      ['33', 1], ['43', 1]
    ]),
    status: 'handover',
    createdAt: new Date(now.getTime() - 86400000 - 3600000).toISOString(),
    createdBy: '陈助理',
    materials: createMaterials().map((m) => ({ ...m, checked: true })),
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
    attachmentPositions: createPositions([
      ['12', 1], ['13', 1], ['22', 1], ['23', 1]
    ]),
    status: 'handover',
    createdAt: new Date(now.getTime() - 86400000 - 7200000).toISOString(),
    createdBy: '李助理',
    materials: createMaterials().map((m) => ({ ...m, checked: true })),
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
    attachmentPositions: createPositions([
      ['14', 1], ['15', 1], ['24', 1], ['25', 1]
    ]),
    status: 'done',
    createdAt: new Date(now.getTime() - 2 * 86400000 - 3600000).toISOString(),
    createdBy: '陈助理',
    materials: createMaterials().map((m) => ({ ...m, checked: true })),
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
    instructionRemark: '原计划6颗，需要注意33位模板',
    attachmentPositions: createPositions([
      ['13', 1], ['23', 1], ['33', 1], ['43', 1], ['16', 1], ['26', 1]
    ]),
    status: 'done',
    createdAt: new Date(now.getTime() - 3 * 86400000 - 7200000).toISOString(),
    createdBy: '王助理',
    materials: createMaterials().map((m) => ({ ...m, checked: true })),
    handover: {
      handoverTime: new Date(now.getTime() - 3 * 86400000 + 3600000).toISOString(),
      handoverPerson: '钱技工',
      receiver: '周护士',
      confirmed: true
    },
    feedback: {
      completedAsPlanned: true,
      adjustedTeeth: true,
      adjustedTeethRemark: '临时增加了33位附件，共完成7颗',
      templateFit: false,
      templateFitRemark: '33位模板略有不贴合，已手动热塑调整',
      feedbackTime: new Date(now.getTime() - 3 * 86400000 + 10800000).toISOString(),
      feedbackPerson: '周护士',
      nextRemindGenerated: true
    },
    followUpRemind: '33位模板不贴合，下次备料时准备热塑模板',
    nextVisitNotes: '33位需提前热塑调整模板，准备备用模板'
  }
];
