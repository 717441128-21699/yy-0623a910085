export type PrepStatus = 'pending' | 'preparing' | 'ready' | 'handover' | 'done';
export type FollowUpStatus = 'pending' | 'completed';
export type FollowUpGroup = 'overdue' | 'today' | 'thisWeek' | 'later';
export type TimelineEventType = 'create' | 'materialCheck' | 'handover' | 'feedback' | 'followUp';

export interface AttachmentPosition {
  id: string;
  tooth: string;
  quantity: number;
  remark?: string;
}

export interface MaterialItem {
  id: string;
  name: string;
  category: 'template' | 'reagent' | 'instrument';
  checked: boolean;
  required?: boolean;
  remark?: string;
}

export interface HandoverRecord {
  handoverTime: string;
  handoverPerson: string;
  receiver: string;
  confirmed: boolean;
}

export interface FeedbackRecord {
  completedAsPlanned: boolean;
  adjustedTeeth: boolean;
  adjustedTeethRemark?: string;
  templateFit: boolean;
  templateFitRemark?: string;
  otherRemark?: string;
  feedbackTime: string;
  feedbackPerson: string;
  nextRemindGenerated?: boolean;
}

export interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  time: string;
  operator: string;
  description: string;
  detail?: Record<string, unknown>;
}

export interface FollowUpRemind {
  id: string;
  caseNo: string;
  planDate: string;
  doctorName: string;
  assistantName: string;
  expectedDate: string;
  owner: string;
  followUpContent: string;
  nextVisitNotes?: string;
  sourceOrderId: string;
  sourceFeedback?: {
    adjustedTeeth: boolean;
    adjustedTeethRemark?: string;
    templateFit: boolean;
    templateFitRemark?: string;
    otherRemark?: string;
  };
  status: FollowUpStatus;
  completedTime?: string;
  completedBy?: string;
  createdAt: string;
  createdBy: string;
}

export interface PreparationOrder {
  id: string;
  caseNo: string;
  alignerStep: number;
  planDate: string;
  doctorName: string;
  assistantName: string;
  attachmentScreenshot?: string;
  instructionRemark?: string;
  attachmentPositions?: AttachmentPosition[];
  followUpRemind?: string;
  nextVisitNotes?: string;
  followUpRemindId?: string;
  status: PrepStatus;
  createdAt: string;
  createdBy: string;
  materials: MaterialItem[];
  handover?: HandoverRecord;
  feedback?: FeedbackRecord;
  timeline: TimelineEvent[];
}

export interface StatusOption {
  value: PrepStatus | 'all';
  label: string;
  color: string;
}

export const STATUS_OPTIONS: StatusOption[] = [
  { value: 'all', label: '全部', color: '#64748B' },
  { value: 'pending', label: '待准备', color: '#F59E0B' },
  { value: 'preparing', label: '准备中', color: '#3B82F6' },
  { value: 'ready', label: '待交接', color: '#8B5CF6' },
  { value: 'handover', label: '待回填', color: '#0EA5E9' },
  { value: 'done', label: '已完成', color: '#10B981' }
];

export const getStatusLabel = (status: PrepStatus): string => {
  const opt = STATUS_OPTIONS.find(o => o.value === status);
  return opt?.label || status;
};

export const getStatusColor = (status: PrepStatus): string => {
  const opt = STATUS_OPTIONS.find(o => o.value === status);
  return opt?.color || '#64748B';
};

export const DEFAULT_MATERIALS: Omit<MaterialItem, 'id' | 'checked'>[] = [
  { name: '附件模板', category: 'template', required: true },
  { name: '酸蚀剂', category: 'reagent', required: true },
  { name: '粘接剂', category: 'reagent', required: true },
  { name: '光固化灯', category: 'instrument', required: false },
  { name: '抛光器械', category: 'instrument', required: true }
];

export const TOOTH_OPTIONS = [
  '11', '12', '13', '14', '15', '16', '17', '18',
  '21', '22', '23', '24', '25', '26', '27', '28',
  '31', '32', '33', '34', '35', '36', '37', '38',
  '41', '42', '43', '44', '45', '46', '47', '48'
];
