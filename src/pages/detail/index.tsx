import React, { useState, useEffect } from 'react';
import { View, Text, Image, Button, Input, Textarea } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import { isRequiredMaterialsAllChecked } from '@/store/usePrepStore';
import { PreparationOrder, HandoverRecord, FeedbackRecord, getStatusLabel, TimelineEvent, TimelineEventType } from '@/types/preparation';
import { usePrepStore } from '@/store/usePrepStore';
import { formatDate, formatDateTime } from '@/utils';
import styles from './index.module.scss';

const categoryMap: Record<string, string> = {
  template: '模板',
  reagent: '试剂',
  instrument: '器械'
};

const DetailPage: React.FC = () => {
  const router = useRouter();
  const id = router.params.id as string;
  const getOrderById = usePrepStore((s) => s.getOrderById);
  const toggleMaterial = usePrepStore((s) => s.toggleMaterial);
  const setHandover = usePrepStore((s) => s.setHandover);
  const setFeedback = usePrepStore((s) => s.setFeedback);

  const [order, setOrder] = useState<PreparationOrder | undefined>();

  const [showHandoverForm, setShowHandoverForm] = useState(false);
  const [handoverPerson, setHandoverPerson] = useState('');
  const [receiver, setReceiver] = useState('');

  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [completedAsPlanned, setCompletedAsPlanned] = useState<boolean | null>(null);
  const [adjustedTeeth, setAdjustedTeeth] = useState<boolean | null>(null);
  const [adjustedTeethRemark, setAdjustedTeethRemark] = useState('');
  const [templateFit, setTemplateFit] = useState<boolean | null>(null);
  const [templateFitRemark, setTemplateFitRemark] = useState('');
  const [otherRemark, setOtherRemark] = useState('');
  const [feedbackPerson, setFeedbackPerson] = useState('');

  const [timelineFilter, setTimelineFilter] = useState<TimelineEventType | 'all'>('all');

  const TIMELINE_FILTERS: { value: TimelineEventType | 'all'; label: string; icon: string }[] = [
    { value: 'all', label: '全部', icon: '📋' },
    { value: 'create', label: '创建', icon: '📝' },
    { value: 'materialCheck', label: '物料', icon: '✅' },
    { value: 'handover', label: '交接', icon: '🤝' },
    { value: 'feedback', label: '回填', icon: '📋' },
    { value: 'followUp', label: '提醒', icon: '🔔' }
  ];

  useEffect(() => {
    const o = getOrderById(id);
    if (o) {
      setOrder(o);
      console.log('[DetailPage] loaded order:', o.caseNo);
    } else {
      Taro.showToast({ title: '准备单不存在', icon: 'none' });
    }
  }, [id, getOrderById]);

  useEffect(() => {
    const interval = setInterval(() => {
      const o = getOrderById(id);
      if (o) setOrder(o);
    }, 500);
    return () => clearInterval(interval);
  }, [id, getOrderById]);

  if (!order) {
    return (
      <View className={styles.container}>
        <Text>加载中...</Text>
      </View>
    );
  }

  const handleToggleMaterial = (materialId: string) => {
    toggleMaterial(order.id, materialId);
  };

  const handleConfirmHandover = () => {
    if (!handoverPerson.trim()) {
      Taro.showToast({ title: '请输入交接人', icon: 'none' });
      return;
    }
    if (!receiver.trim()) {
      Taro.showToast({ title: '请输入接收人', icon: 'none' });
      return;
    }
    const record: HandoverRecord = {
      handoverTime: new Date().toISOString(),
      handoverPerson: handoverPerson.trim(),
      receiver: receiver.trim(),
      confirmed: true
    };
    setHandover(order.id, record);
    setShowHandoverForm(false);
    Taro.showToast({ title: '交接确认成功', icon: 'success' });
    console.log('[DetailPage] handover confirmed');
  };

  const handleSubmitFeedback = () => {
    if (completedAsPlanned === null) {
      Taro.showToast({ title: '请选择是否按计划完成', icon: 'none' });
      return;
    }
    if (adjustedTeeth === null) {
      Taro.showToast({ title: '请选择是否调整牙位', icon: 'none' });
      return;
    }
    if (templateFit === null) {
      Taro.showToast({ title: '请选择模板是否贴合', icon: 'none' });
      return;
    }
    if (!feedbackPerson.trim()) {
      Taro.showToast({ title: '请输入回填人姓名', icon: 'none' });
      return;
    }
    const record: FeedbackRecord = {
      completedAsPlanned,
      adjustedTeeth,
      adjustedTeethRemark: adjustedTeethRemark.trim() || undefined,
      templateFit,
      templateFitRemark: templateFitRemark.trim() || undefined,
      otherRemark: otherRemark.trim() || undefined,
      feedbackTime: new Date().toISOString(),
      feedbackPerson: feedbackPerson.trim()
    };
    setFeedback(order.id, record);
    setShowFeedbackForm(false);
    Taro.showToast({ title: '回填提交成功', icon: 'success' });
    console.log('[DetailPage] feedback submitted');
  };

  const renderActionButtons = () => {
    const status = order.status;

    if (status === 'pending' || status === 'preparing') {
      return (
        <View className={styles.footerBar}>
          <Button
            className={styles.btnPrimary}
            onClick={() => {
              if (!isRequiredMaterialsAllChecked(order.materials)) {
                Taro.showToast({ title: '请先确认必选物料齐备', icon: 'none' });
                return;
              }
              setShowHandoverForm(true);
            }}
          >
            确认交接
          </Button>
        </View>
      );
    }

    if (status === 'ready') {
      return (
        <View className={styles.footerBar}>
          <Button className={styles.btnPrimary} onClick={() => setShowHandoverForm(true)}>
            确认交接给护士
          </Button>
        </View>
      );
    }

    if (status === 'handover') {
      return (
        <View className={styles.footerBar}>
          <Button className={styles.btnPrimary} onClick={() => setShowFeedbackForm(true)}>
            填写术后回填
          </Button>
        </View>
      );
    }

    return null;
  };

  return (
    <View className={styles.container}>
      <View className={styles.headerCard}>
        <View className={styles.headerTop}>
          <Text className={styles.caseNo}>{order.caseNo}</Text>
          <View className={styles.statusBadge}>{getStatusLabel(order.status)}</View>
        </View>
        <View className={styles.headerInfo}>
          <View className={styles.headerInfoItem}>
            <Text className={styles.headerInfoLabel}>矫治步数</Text>
            <Text className={styles.headerInfoValue}>第 {order.alignerStep} 步</Text>
          </View>
          <View className={styles.headerInfoItem}>
            <Text className={styles.headerInfoLabel}>计划日期</Text>
            <Text className={styles.headerInfoValue}>{formatDate(order.planDate)}</Text>
          </View>
          <View className={styles.headerInfoItem}>
            <Text className={styles.headerInfoLabel}>主治医生</Text>
            <Text className={styles.headerInfoValue}>{order.doctorName}</Text>
          </View>
          <View className={styles.headerInfoItem}>
            <Text className={styles.headerInfoLabel}>助理</Text>
            <Text className={styles.headerInfoValue}>{order.assistantName}</Text>
          </View>
        </View>
      </View>

      {(order.instructionRemark || order.attachmentScreenshot) && (
        <View className={styles.sectionCard}>
          <Text className={styles.sectionTitle}>
            <View className={styles.sectionIcon} />
            医嘱说明
          </Text>
          {order.instructionRemark && (
            <View className={styles.remarkBlock}>{order.instructionRemark}</View>
          )}
          {order.attachmentScreenshot && (
            <Image
              className={styles.screenshotImg}
              src={order.attachmentScreenshot}
              mode="aspectFill"
            />
          )}
        </View>
      )}

      {order.attachmentPositions && order.attachmentPositions.length > 0 && (
        <View className={styles.sectionCard}>
          <Text className={styles.sectionTitle}>
            <View className={styles.sectionIcon} />
            附件位置
            <Text className={styles.attachmentCount}>
              共 {order.attachmentPositions.reduce((sum, p) => sum + p.quantity, 0)} 颗
            </Text>
          </Text>
          <View className={styles.attachmentGrid}>
            {order.attachmentPositions.map((p) => (
              <View key={p.id} className={styles.attachmentItem}>
                <View className={styles.attachmentTooth}>
                  <Text className={styles.attachmentToothText}>{p.tooth}</Text>
                  <Text className={styles.attachmentQty}>×{p.quantity}</Text>
                </View>
                {p.remark && (
                  <Text className={styles.attachmentRemark}>{p.remark}</Text>
                )}
              </View>
            ))}
          </View>
        </View>
      )}

      {(order.followUpRemind || order.nextVisitNotes) && (
        <View className={styles.sectionCard}>
          <Text className={styles.sectionTitle}>
            <View className={styles.sectionIcon} />
            复诊提醒
          </Text>
          {order.followUpRemind && (
            <View className={styles.remindBlock}>{order.followUpRemind}</View>
          )}
          {order.nextVisitNotes && (
            <View className={styles.notesBlock}>
              <Text className={styles.notesLabel}>下次注意</Text>
              <Text className={styles.notesText}>{order.nextVisitNotes}</Text>
            </View>
          )}
        </View>
      )}

      <View className={styles.sectionCard}>
        <Text className={styles.sectionTitle}>
          <View className={styles.sectionIcon} />
          物料清单
        </Text>
        <View className={styles.materialList}>
          {order.materials.map((m) => (
            <View
              key={m.id}
              className={classnames(styles.materialItem, m.required === false && styles.materialOptional)}
              onClick={() => {
                if (order.status === 'pending' || order.status === 'preparing' || order.status === 'ready') {
                  handleToggleMaterial(m.id);
                }
              }}
            >
              <View className={classnames(styles.checkbox, m.checked && styles.checked, m.required === false && styles.optionalCheckbox)}>
                <Text className={styles.checkIcon}>{m.checked ? '✓' : ''}</Text>
              </View>
              <Text className={classnames(styles.materialName, m.required === false && styles.optionalName)}>{m.name}</Text>
              <Text className={classnames(styles.materialCategory, m.required === false && styles.optionalCategory)}>
                {m.required === false ? '可选' : categoryMap[m.category]}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {order.handover && (
        <View className={styles.sectionCard}>
          <Text className={styles.sectionTitle}>
            <View className={styles.sectionIcon} />
            交接记录
          </Text>
          <View className={styles.handoverBlock}>
            <View className={styles.handoverRow}>
              <Text className={styles.handoverLabel}>交接人</Text>
              <Text className={styles.handoverValue}>{order.handover.handoverPerson}</Text>
            </View>
            <View className={styles.handoverRow}>
              <Text className={styles.handoverLabel}>接收人</Text>
              <Text className={styles.handoverValue}>{order.handover.receiver}</Text>
            </View>
            <View className={styles.handoverRow}>
              <Text className={styles.handoverLabel}>交接时间</Text>
              <Text className={styles.handoverValue}>{formatDateTime(order.handover.handoverTime)}</Text>
            </View>
          </View>
        </View>
      )}

      {order.feedback && (
        <View className={styles.sectionCard}>
          <Text className={styles.sectionTitle}>
            <View className={styles.sectionIcon} />
            回填记录
          </Text>
          <View className={styles.feedbackResult}>
            <View className={styles.feedbackResultItem}>
              <Text
                className={styles.feedbackResultIcon}
                style={{ color: order.feedback.completedAsPlanned ? '#10B981' : '#EF4444' }}
              >
                {order.feedback.completedAsPlanned ? '✓' : '✗'}
              </Text>
              <Text className={styles.feedbackResultText}>
                {order.feedback.completedAsPlanned ? '按计划完成' : '未按计划完成'}
              </Text>
            </View>
            <View className={styles.feedbackResultItem}>
              <Text
                className={styles.feedbackResultIcon}
                style={{ color: order.feedback.adjustedTeeth ? '#F59E0B' : '#10B981' }}
              >
                {order.feedback.adjustedTeeth ? '⚠' : '✓'}
              </Text>
              <View style={{ flex: 1 }}>
                <Text className={styles.feedbackResultText}>
                  {order.feedback.adjustedTeeth ? '临时调整牙位' : '无牙位调整'}
                </Text>
                {order.feedback.adjustedTeethRemark && (
                  <View className={styles.feedbackRemark}>{order.feedback.adjustedTeethRemark}</View>
                )}
              </View>
            </View>
            <View className={styles.feedbackResultItem}>
              <Text
                className={styles.feedbackResultIcon}
                style={{ color: order.feedback.templateFit ? '#10B981' : '#F59E0B' }}
              >
                {order.feedback.templateFit ? '✓' : '⚠'}
              </Text>
              <View style={{ flex: 1 }}>
                <Text className={styles.feedbackResultText}>
                  {order.feedback.templateFit ? '模板贴合良好' : '模板不贴合'}
                </Text>
                {order.feedback.templateFitRemark && (
                  <View className={styles.feedbackRemark}>{order.feedback.templateFitRemark}</View>
                )}
              </View>
            </View>
            {order.feedback.otherRemark && (
              <View className={styles.feedbackRemark}>{order.feedback.otherRemark}</View>
            )}
            <View className={styles.feedbackMeta}>
              <Text className={styles.feedbackMetaText}>回填人：{order.feedback.feedbackPerson}</Text>
              <Text className={styles.feedbackMetaText}>
                {formatDateTime(order.feedback.feedbackTime)}
              </Text>
            </View>
          </View>
        </View>
      )}

      <View className={styles.sectionCard}>
        <Text className={styles.sectionTitle}>
          <View className={styles.sectionIcon} />
          病例时间线
        </Text>
        <ScrollView className={styles.timelineFilterScroll} scrollX enhanced showScrollbar={false}>
          <View className={styles.timelineFilterBar}>
            {TIMELINE_FILTERS.map((f) => (
              <View
                key={f.value}
                className={classnames(styles.timelineFilterChip, timelineFilter === f.value && styles.timelineFilterChipActive)}
                onClick={() => setTimelineFilter(f.value)}
              >
                <Text>{f.icon} {f.label}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
        <View className={styles.timeline}>
          {(order.timeline || [])
            .filter((e) => timelineFilter === 'all' || e.type === timelineFilter)
            .slice()
            .reverse()
            .map((event: TimelineEvent, index: number, filtered: TimelineEvent[]) => {
              const isLast = index === filtered.length - 1;
              const typeConfig: Record<TimelineEventType, { icon: string; color: string }> = {
                create: { icon: '📝', color: '#0EA5E9' },
                materialCheck: { icon: '✅', color: '#10B981' },
                handover: { icon: '🤝', color: '#8B5CF6' },
                feedback: { icon: '📋', color: '#0EA5E9' },
                followUp: { icon: '🔔', color: '#F59E0B' }
              };
              const config = typeConfig[event.type] || { icon: '📌', color: '#64748B' };
              return (
                <View key={event.id} className={styles.timelineItem}>
                  <View className={styles.timelineDot} style={{ background: config.color }}>
                    <Text className={styles.timelineIcon}>{config.icon}</Text>
                  </View>
                  {!isLast && <View className={styles.timelineLine} />}
                  <View className={styles.timelineContent}>
                    <Text className={styles.timelineTitle}>{event.description}</Text>
                    <View className={styles.timelineMeta}>
                      <Text className={styles.timelineOperator}>{event.operator}</Text>
                      <Text className={styles.timelineTime}>{formatDateTime(event.time)}</Text>
                    </View>
                  </View>
                </View>
              );
            })}
        </View>
      </View>

      {showHandoverForm && (
        <View className={styles.sectionCard}>
          <Text className={styles.sectionTitle}>
            <View className={styles.sectionIcon} />
            交接确认
          </Text>
          <View className={styles.feedbackFormItem}>
            <Text className={styles.feedbackLabel}>交接人姓名</Text>
            <Input
              className={styles.feedbackInput}
              placeholder="请输入交接人（技工/库管）"
              value={handoverPerson}
              onInput={(e) => setHandoverPerson(e.detail.value)}
            />
          </View>
          <View className={styles.feedbackFormItem}>
            <Text className={styles.feedbackLabel}>接收护士姓名</Text>
            <Input
              className={styles.feedbackInput}
              placeholder="请输入椅旁护士姓名"
              value={receiver}
              onInput={(e) => setReceiver(e.detail.value)}
            />
          </View>
        </View>
      )}

      {showFeedbackForm && (
        <View className={styles.sectionCard}>
          <Text className={styles.sectionTitle}>
            <View className={styles.sectionIcon} />
            术后回填
          </Text>

          <View className={styles.feedbackFormItem}>
            <Text className={styles.feedbackLabel}>是否按计划完成？</Text>
            <View className={styles.feedbackOptions}>
              <View
                className={classnames(styles.feedbackOption, completedAsPlanned === true && styles.active)}
                onClick={() => setCompletedAsPlanned(true)}
              >
                是，按计划完成
              </View>
              <View
                className={classnames(styles.feedbackOption, completedAsPlanned === false && styles.active)}
                onClick={() => setCompletedAsPlanned(false)}
              >
                否，未完成
              </View>
            </View>
          </View>

          <View className={styles.feedbackFormItem}>
            <Text className={styles.feedbackLabel}>是否临时调整牙位？</Text>
            <View className={styles.feedbackOptions}>
              <View
                className={classnames(styles.feedbackOption, adjustedTeeth === false && styles.active)}
                onClick={() => setAdjustedTeeth(false)}
              >
                无调整
              </View>
              <View
                className={classnames(styles.feedbackOption, adjustedTeeth === true && styles.active)}
                onClick={() => setAdjustedTeeth(true)}
              >
                有调整
              </View>
            </View>
            {adjustedTeeth && (
              <Textarea
                className={styles.feedbackTextarea}
                placeholder="请说明调整的具体牙位和原因"
                value={adjustedTeethRemark}
                onInput={(e) => setAdjustedTeethRemark(e.detail.value)}
                maxlength={200}
                style={{ marginTop: 16 }}
              />
            )}
          </View>

          <View className={styles.feedbackFormItem}>
            <Text className={styles.feedbackLabel}>模板是否贴合？</Text>
            <View className={styles.feedbackOptions}>
              <View
                className={classnames(styles.feedbackOption, templateFit === true && styles.active)}
                onClick={() => setTemplateFit(true)}
              >
                贴合良好
              </View>
              <View
                className={classnames(styles.feedbackOption, templateFit === false && styles.active)}
                onClick={() => setTemplateFit(false)}
              >
                不贴合
              </View>
            </View>
            {templateFit === false && (
              <Textarea
                className={styles.feedbackTextarea}
                placeholder="请说明不贴合的牙位和处理方式"
                value={templateFitRemark}
                onInput={(e) => setTemplateFitRemark(e.detail.value)}
                maxlength={200}
                style={{ marginTop: 16 }}
              />
            )}
          </View>

          <View className={styles.feedbackFormItem}>
            <Text className={styles.feedbackLabel}>其他备注（选填）</Text>
            <Textarea
              className={styles.feedbackTextarea}
              placeholder="其他需要说明的情况"
              value={otherRemark}
              onInput={(e) => setOtherRemark(e.detail.value)}
              maxlength={200}
            />
          </View>

          <View className={styles.feedbackFormItem}>
            <Text className={styles.feedbackLabel}>回填人姓名</Text>
            <Input
              className={styles.feedbackInput}
              placeholder="请输入您的姓名（护士）"
              value={feedbackPerson}
              onInput={(e) => setFeedbackPerson(e.detail.value)}
            />
          </View>
        </View>
      )}

      {showHandoverForm && (
        <View className={styles.footerBar}>
          <Button className={styles.btnSecondary} onClick={() => setShowHandoverForm(false)}>
            取消
          </Button>
          <Button className={styles.btnPrimary} onClick={handleConfirmHandover}>
            确认交接
          </Button>
        </View>
      )}

      {showFeedbackForm && (
        <View className={styles.footerBar}>
          <Button className={styles.btnSecondary} onClick={() => setShowFeedbackForm(false)}>
            取消
          </Button>
          <Button className={styles.btnPrimary} onClick={handleSubmitFeedback}>
            提交回填
          </Button>
        </View>
      )}

      {!showHandoverForm && !showFeedbackForm && renderActionButtons()}
    </View>
  );
};

export default DetailPage;
