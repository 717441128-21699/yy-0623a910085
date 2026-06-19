import { PreparationOrder, DEFAULT_MATERIALS, AttachmentPosition, FollowUpRemind } from '@/types/preparation';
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
const dayBefore = new Date(now.getTime() - 2 * 86400000).toISOString().slice(0, 10);
const threeDaysAgo = new Date(now.getTime() - 3 * 86400000).toISOString().slice(0, 10);

const orderId1 = generateId();
const orderId2 = generateId();
const orderId3 = generateId();
const orderId4 = generateId();
const orderId5 = generateId();
const orderId6 = generateId();
const orderId7 = generateId();
const orderId8 = generateId();

const remindId1 = generateId();
const remindId2 = generateId();
const remindId3 = generateId();
const remindId4 = generateId();

const createTimeline = (order: PreparationOrder): PreparationOrder => {
  const events = [];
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
  if (order.followUpRemindId && order.followUpRemind) {
    events.push({
      id: generateId(),
      type: 'followUp',
      time: order.feedback?.feedbackTime || order.createdAt,
      operator: order.feedback?.feedbackPerson || order.createdBy,
      description: '生成复诊提醒'
    });
  }
  return { ...order, timeline: events.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime()) };
};

export const mockOrders: PreparationOrder[] = [
  createTimeline({
    id: orderId1,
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
    materials: createMaterials(),
    timeline: []
  }),
  createTimeline({
    id: orderId2,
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
    materials: createMaterials().map((m, i) => ({ ...m, checked: i < 2 })),
    timeline: []
  }),
  createTimeline({
    id: orderId3,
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
    materials: createMaterials().map((m) => ({ ...m, checked: true })),
    timeline: []
  }),
  createTimeline({
    id: orderId4,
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
    followUpRemindId: remindId2,
    status: 'pending',
    createdAt: new Date(now.getTime() - 1800000).toISOString(),
    createdBy: '王助理',
    materials: createMaterials(),
    timeline: []
  }),
  createTimeline({
    id: orderId5,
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
    },
    timeline: []
  }),
  createTimeline({
    id: orderId6,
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
    },
    timeline: []
  }),
  createTimeline({
    id: orderId7,
    caseNo: 'ZL-2024-0001',
    alignerStep: 5,
    planDate: dayBefore,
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
    },
    timeline: []
  }),
  createTimeline({
    id: orderId8,
    caseNo: 'ZL-2023-1289',
    alignerStep: 18,
    planDate: threeDaysAgo,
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
    nextVisitNotes: '33位需提前热塑调整模板，准备备用模板',
    followUpRemindId: remindId1,
    timeline: []
  })
];

export const mockFollowUpReminds: FollowUpRemind[] = [
  {
    id: remindId1,
    caseNo: 'ZL-2023-1289',
    planDate: threeDaysAgo,
    doctorName: '张医生',
    assistantName: '王助理',
    expectedDate: new Date(now.getTime() - 2 * 86400000).toISOString().slice(0, 10),
    owner: '王助理',
    followUpContent: '33位模板不贴合，下次备料时准备热塑模板',
    nextVisitNotes: '33位需提前热塑调整模板，准备备用模板',
    sourceOrderId: orderId8,
    sourceFeedback: {
      adjustedTeeth: true,
      adjustedTeethRemark: '临时增加了33位附件，共完成7颗',
      templateFit: false,
      templateFitRemark: '33位模板略有不贴合，已手动热塑调整',
      otherRemark: ''
    },
    status: 'pending',
    createdAt: new Date(now.getTime() - 3 * 86400000 + 10800000).toISOString(),
    createdBy: '周护士'
  },
  {
    id: remindId2,
    caseNo: 'ZL-2024-0010',
    planDate: tomorrow,
    doctorName: '王医生',
    assistantName: '王助理',
    expectedDate: today,
    owner: '李助理',
    followUpContent: '上次33位扣型附件脱落，本次注意粘接强度',
    nextVisitNotes: '33位改用光固化复合树脂加强粘接',
    sourceOrderId: orderId4,
    sourceFeedback: {
      adjustedTeeth: false,
      templateFit: true,
      otherRemark: '33位扣型附件脱落'
    },
    status: 'pending',
    createdAt: new Date(now.getTime() - 1800000).toISOString(),
    createdBy: '王助理'
  },
  {
    id: remindId3,
    caseNo: 'ZL-2024-0001',
    planDate: dayBefore,
    doctorName: '王医生',
    assistantName: '陈助理',
    expectedDate: new Date(now.getTime() + 3 * 86400000).toISOString().slice(0, 10),
    owner: '陈助理',
    followUpContent: '常规复诊检查附件粘接情况',
    nextVisitNotes: '关注24、25位附件边缘密合性',
    sourceOrderId: orderId7,
    sourceFeedback: {
      adjustedTeeth: false,
      templateFit: true
    },
    status: 'pending',
    createdAt: new Date(now.getTime() - 2 * 86400000 + 7200000).toISOString(),
    createdBy: '孙护士'
  },
  {
    id: remindId4,
    caseNo: 'ZL-2024-0005',
    planDate: yesterday,
    doctorName: '刘医生',
    assistantName: '李助理',
    expectedDate: new Date(now.getTime() + 10 * 86400000).toISOString().slice(0, 10),
    owner: '周护士',
    followUpContent: '前牙区附件位置确认',
    nextVisitNotes: '患者反映12位略有异物感，下次检查附件边缘',
    sourceOrderId: orderId6,
    status: 'completed',
    completedTime: new Date(now.getTime() - 3600000).toISOString(),
    completedBy: '周护士',
    createdAt: new Date(now.getTime() - 86400000 + 3600000).toISOString(),
    createdBy: '赵技工'
  }
];
