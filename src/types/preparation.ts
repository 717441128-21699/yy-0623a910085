export type PrepStatus = 'pending' | 'preparing' | 'ready' | 'handover' | 'feedback' | 'done';

export interface MaterialItem {
  id: string;
  name: string;
  category: 'template' | 'reagent' | 'instrument';
  checked: boolean;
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
  status: PrepStatus;
  createdAt: string;
  createdBy: string;
  materials: MaterialItem[];
  handover?: HandoverRecord;
  feedback?: FeedbackRecord;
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
  { value: 'handover', label: '已交接', color: '#0EA5E9' },
  { value: 'feedback', label: '待回填', color: '#EC4899' },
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
  { name: '附件模板', category: 'template' },
  { name: '酸蚀剂', category: 'reagent' },
  { name: '粘接剂', category: 'reagent' },
  { name: '光固化灯', category: 'instrument' },
  { name: '抛光器械', category: 'instrument' }
];
