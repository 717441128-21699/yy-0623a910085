import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, Input, Textarea, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import { usePrepStore } from '@/store/usePrepStore';
import { formatDate, formatDateTime, getToday } from '@/utils';
import StatusBadge from '@/components/StatusBadge';
import { PreparationOrder } from '@/types/preparation';
import styles from './index.module.scss';

type TabType = 'handover' | 'done' | 'abnormal';

const FILTER_OPTIONS: Array<{ value: TabType; label: string }> = [
  { value: 'handover', label: '待回填' },
  { value: 'done', label: '已完成' },
  { value: 'abnormal', label: '历史异常' }
];

const OWNER_OPTIONS = ['李助理', '陈助理', '王助理', '孙护士', '周护士'];

const getTomorrow = (): string => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const FeedbackPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('handover');
  const orders = usePrepStore((state) => state.orders);
  const addFollowUpRemind = usePrepStore((s) => s.addFollowUpRemind);
  const hydrate = usePrepStore((s) => s.hydrate);

  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchField, setSearchField] = useState<'caseNo' | 'doctor' | 'planDate'>('caseNo');
  const [showSearch, setShowSearch] = useState(false);

  const [showRemindModal, setShowRemindModal] = useState(false);
  const [remindOrder, setRemindOrder] = useState<PreparationOrder | null>(null);
  const [followUpRemind, setFollowUpRemind] = useState('');
  const [nextVisitNotes, setNextVisitNotes] = useState('');
  const [expectedDate, setExpectedDate] = useState(getTomorrow());
  const [owner, setOwner] = useState(OWNER_OPTIONS[0]);

  useDidShow(() => {
    hydrate();
  });

  const applySearch = useCallback((list: PreparationOrder[]) => {
    if (!showSearch || !searchKeyword.trim()) return list;
    const kw = searchKeyword.trim().toLowerCase();
    return list.filter((o) => {
      if (searchField === 'caseNo') return o.caseNo.toLowerCase().includes(kw);
      if (searchField === 'doctor') return o.doctorName.toLowerCase().includes(kw);
      if (searchField === 'planDate') return o.planDate.includes(kw);
      return false;
    });
  }, [showSearch, searchKeyword, searchField]);

  const filteredOrders = useMemo<PreparationOrder[]>(() => {
    let result: PreparationOrder[];
    if (activeTab === 'handover') {
      result = orders.filter((o) => o.status === 'handover');
    } else if (activeTab === 'done') {
      result = orders.filter((o) => o.status === 'done');
    } else {
      result = orders.filter(
        (o) => o.status === 'done' && o.feedback && (o.feedback.adjustedTeeth || !o.feedback.templateFit)
      );
    }
    return applySearch(result);
  }, [orders, activeTab, applySearch]);

  const stats = useMemo(() => ({
    handover: orders.filter((o) => o.status === 'handover').length,
    done: orders.filter((o) => o.status === 'done').length,
    abnormal: orders.filter(
      (o) => o.status === 'done' && o.feedback && (o.feedback.adjustedTeeth || !o.feedback.templateFit)
    ).length
  }), [orders]);

  const handleCardClick = (orderId: string) => {
    Taro.navigateTo({ url: `/pages/detail/index?id=${orderId}` });
  };

  const isAbnormal = (order: PreparationOrder) => {
    return order.feedback && (order.feedback.adjustedTeeth || !order.feedback.templateFit);
  };

  const openRemindModal = (order: PreparationOrder) => {
    setRemindOrder(order);
    const parts: string[] = [];
    if (order.feedback?.adjustedTeeth) parts.push('临时调整牙位');
    if (order.feedback?.templateFit === false) parts.push('模板不贴合');
    if (order.feedback?.adjustedTeethRemark) parts.push(order.feedback.adjustedTeethRemark);
    if (order.feedback?.templateFitRemark) parts.push(order.feedback.templateFitRemark);
    setFollowUpRemind(parts.join('；'));
    setNextVisitNotes('');
    setExpectedDate(getTomorrow());
    setOwner(order.assistantName);
    setShowRemindModal(true);
  };

  const handleGenerateRemind = () => {
    if (!remindOrder) return;
    if (!followUpRemind.trim()) {
      Taro.showToast({ title: '请填写复诊提醒内容', icon: 'none' });
      return;
    }
    if (!expectedDate) {
      Taro.showToast({ title: '请选择预计复诊日期', icon: 'none' });
      return;
    }
    const sourceFeedback = remindOrder.feedback
      ? {
          adjustedTeeth: remindOrder.feedback.adjustedTeeth,
          adjustedTeethRemark: remindOrder.feedback.adjustedTeethRemark,
          templateFit: remindOrder.feedback.templateFit,
          templateFitRemark: remindOrder.feedback.templateFitRemark,
          otherRemark: remindOrder.feedback.otherRemark
        }
      : undefined;
    addFollowUpRemind({
      caseNo: remindOrder.caseNo,
      planDate: remindOrder.planDate,
      doctorName: remindOrder.doctorName,
      assistantName: remindOrder.assistantName,
      expectedDate,
      owner,
      followUpContent: followUpRemind.trim(),
      nextVisitNotes: nextVisitNotes.trim() || undefined,
      sourceOrderId: remindOrder.id,
      sourceFeedback,
      createdBy: remindOrder.feedback?.feedbackPerson || '当前用户'
    });
    setShowRemindModal(false);
    setRemindOrder(null);
    Taro.showToast({ title: '已生成复诊提醒', icon: 'success' });
  };

  const renderCard = (order: PreparationOrder) => {
    const totalAttachments = order.attachmentPositions?.reduce((sum, p) => sum + p.quantity, 0) ?? 0;
    const abnormal = isAbnormal(order);
    const hasRemind = !!order.followUpRemind;

    return (
      <View key={order.id} className={styles.card} onClick={() => handleCardClick(order.id)}>
        <View className={styles.cardHeader}>
          <View style={{ display: 'flex', alignItems: 'center' }}>
            <Text className={styles.caseNo}>{order.caseNo}</Text>
            {abnormal && <Text className={styles.abnormalTag}>⚠ 有异常</Text>}
            {hasRemind && <Text className={styles.remindTag}>🔔 下次关注</Text>}
          </View>
          <StatusBadge status={order.status} />
        </View>

        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>矫治步数</Text>
          <Text className={styles.infoValue}>第 {order.alignerStep} 步</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>主治医生</Text>
          <Text className={styles.infoValue}>{order.doctorName}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>粘接日期</Text>
          <Text className={styles.infoValue}>{formatDate(order.planDate)}</Text>
        </View>

        {totalAttachments > 0 && (
          <View className={styles.positionRow}>
            {order.attachmentPositions?.map((p) => (
              <Text key={p.id} className={styles.positionTag}>
                {p.tooth}×{p.quantity}
              </Text>
            ))}
          </View>
        )}

        {order.followUpRemind && (
          <View className={styles.remindInfo}>
            <Text className={styles.remindTitle}>🔔 复诊提醒</Text>
            <Text className={styles.remindText}>{order.followUpRemind}</Text>
            {order.nextVisitNotes && (
              <Text className={styles.remindNotes}>📋 {order.nextVisitNotes}</Text>
            )}
          </View>
        )}

        {order.handover && (
          <View className={styles.handoverInfo}>
            <View className={styles.handoverRow}>
              <Text className={styles.handoverLabel}>交接人</Text>
              <Text className={styles.handoverValue}>{order.handover.handoverPerson}</Text>
            </View>
            <View className={styles.handoverRow}>
              <Text className={styles.handoverLabel}>接收护士</Text>
              <Text className={styles.handoverValue}>{order.handover.receiver}</Text>
            </View>
            <View className={styles.handoverRow}>
              <Text className={styles.handoverLabel}>交接时间</Text>
              <Text className={styles.handoverValue}>{formatDateTime(order.handover.handoverTime)}</Text>
            </View>
          </View>
        )}

        {order.feedback && (
          <View className={styles.feedbackSection}>
            <Text className={styles.feedbackTitle}>回填记录</Text>
            <View className={styles.feedbackItem}>
              <Text
                className={styles.feedbackIcon}
                style={{ color: order.feedback.completedAsPlanned ? '#10B981' : '#EF4444' }}
              >
                {order.feedback.completedAsPlanned ? '✓' : '✗'}
              </Text>
              <Text className={styles.feedbackText}>
                {order.feedback.completedAsPlanned ? '按计划完成' : '未按计划完成'}
              </Text>
            </View>
            <View className={styles.feedbackItem}>
              <Text
                className={styles.feedbackIcon}
                style={{ color: order.feedback.adjustedTeeth ? '#F59E0B' : '#10B981' }}
              >
                {order.feedback.adjustedTeeth ? '⚠' : '✓'}
              </Text>
              <Text className={styles.feedbackText}>
                {order.feedback.adjustedTeeth ? '临时调整牙位' : '无牙位调整'}
              </Text>
            </View>
            {order.feedback.adjustedTeethRemark && (
              <View className={styles.feedbackRemark}>
                📝 {order.feedback.adjustedTeethRemark}
              </View>
            )}
            <View className={styles.feedbackItem}>
              <Text
                className={styles.feedbackIcon}
                style={{ color: order.feedback.templateFit ? '#10B981' : '#F59E0B' }}
              >
                {order.feedback.templateFit ? '✓' : '⚠'}
              </Text>
              <Text className={styles.feedbackText}>
                {order.feedback.templateFit ? '模板贴合良好' : '模板不贴合'}
              </Text>
            </View>
            {order.feedback.templateFitRemark && (
              <View className={styles.feedbackRemark}>
                🔧 {order.feedback.templateFitRemark}
              </View>
            )}
            {order.feedback.otherRemark && (
              <View className={styles.feedbackRemark}>
                💬 {order.feedback.otherRemark}
              </View>
            )}
            <View className={styles.feedbackMeta}>
              <Text className={styles.metaText}>回填人：{order.feedback.feedbackPerson}</Text>
              <Text className={styles.metaText}>{formatDateTime(order.feedback.feedbackTime)}</Text>
            </View>
          </View>
        )}

        {abnormal && order.feedback && !order.feedback.nextRemindGenerated && (
          <View className={styles.actionRow} onClick={(e) => e.stopPropagation()}>
            <Button className={styles.btnRemind} onClick={() => openRemindModal(order)}>
              🔔 生成下次准备提醒
            </Button>
          </View>
        )}
      </View>
    );
  };

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <View className={styles.titleRow}>
          <Text className={styles.title}>术后回填</Text>
          <View
            className={classnames(styles.searchToggle, showSearch && styles.searchToggleActive)}
            onClick={() => setShowSearch(!showSearch)}
          >
            <Text>{showSearch ? '收起' : '🔍'}</Text>
          </View>
        </View>
        <Text className={styles.subtitle}>记录粘接情况，积累历史经验</Text>
      </View>

      {showSearch && (
        <View className={styles.searchBar}>
          <View className={styles.searchFieldTabs}>
            {([
              { value: 'caseNo' as const, label: '病例编号' },
              { value: 'doctor' as const, label: '医生' },
              { value: 'planDate' as const, label: '日期' }
            ]).map((f) => (
              <View
                key={f.value}
                className={classnames(styles.searchFieldTab, searchField === f.value && styles.active)}
                onClick={() => setSearchField(f.value)}
              >
                <Text>{f.label}</Text>
              </View>
            ))}
          </View>
          <Input
            className={styles.searchInput}
            placeholder={searchField === 'caseNo' ? '输入病例编号' : searchField === 'doctor' ? '输入医生姓名' : '输入日期如2024-01'}
            value={searchKeyword}
            onInput={(e) => setSearchKeyword(e.detail.value)}
          />
        </View>
      )}

      <ScrollView className={styles.filterScroll} scrollX enhanced showScrollbar={false}>
        <View className={styles.filterContainer}>
          {FILTER_OPTIONS.map((opt) => (
            <View
              key={opt.value}
              className={classnames(styles.filterTab, activeTab === opt.value && styles.active)}
              onClick={() => setActiveTab(opt.value)}
            >
              <Text>
                {opt.label} ({opt.value === 'handover' ? stats.handover : opt.value === 'done' ? stats.done : stats.abnormal})
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <ScrollView className={styles.listContainer} scrollY enhanced>
        {filteredOrders.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>
              {activeTab === 'handover' ? '📝' : activeTab === 'done' ? '✅' : '🔍'}
            </Text>
            <Text className={styles.emptyText}>
              {activeTab === 'handover' ? '暂无待回填的准备单' :
                activeTab === 'done' ? '暂无已完成的回填记录' : '暂无异常记录，全部顺利完成'}
            </Text>
          </View>
        ) : (
          filteredOrders.map((order) => renderCard(order))
        )}
      </ScrollView>

      {showRemindModal && remindOrder && (
        <View className={styles.modalMask} onClick={() => setShowRemindModal(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <Text className={styles.modalTitle}>生成下次准备提醒</Text>
            <Text className={styles.modalSubtitle}>
              {remindOrder.caseNo} · {remindOrder.doctorName}
            </Text>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>预计复诊日期</Text>
              <Input
                className={styles.formInput}
                type="number"
                placeholder="如：2024-06-25"
                value={expectedDate}
                onInput={(e) => setExpectedDate(e.detail.value)}
              />
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>提醒负责人</Text>
              <ScrollView className={styles.ownerScroll} scrollX enhanced showScrollbar={false}>
                <View className={styles.ownerList}>
                  {OWNER_OPTIONS.map((o) => (
                    <View
                      key={o}
                      className={classnames(styles.ownerOption, owner === o && styles.ownerOptionActive)}
                      onClick={() => setOwner(o)}
                    >
                      <Text>{o}</Text>
                    </View>
                  ))}
                </View>
              </ScrollView>
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>复诊提醒</Text>
              <Textarea
                className={styles.formTextarea}
                placeholder="如：33位模板不贴合，下次备料时准备热塑模板"
                value={followUpRemind}
                onInput={(e) => setFollowUpRemind(e.detail.value)}
                maxlength={300}
              />
            </View>
            <View className={styles.formItem}>
              <Text className={styles.formLabel}>下次注意事项（选填）</Text>
              <Textarea
                className={styles.formTextarea}
                placeholder="如：33位需提前热塑调整模板，准备备用模板"
                value={nextVisitNotes}
                onInput={(e) => setNextVisitNotes(e.detail.value)}
                maxlength={300}
              />
            </View>
            <View className={styles.modalBtns}>
              <Button className={styles.btnSecondary} onClick={() => setShowRemindModal(false)}>
                取消
              </Button>
              <Button className={styles.btnPrimary} onClick={handleGenerateRemind}>
                生成提醒
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default FeedbackPage;
