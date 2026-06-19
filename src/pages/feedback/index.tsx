import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { usePrepStore } from '@/store/usePrepStore';
import { formatDate, formatDateTime } from '@/utils';
import StatusBadge from '@/components/StatusBadge';
import { PreparationOrder } from '@/types/preparation';
import styles from './index.module.scss';

type TabType = 'handover' | 'done' | 'abnormal';

const FILTER_OPTIONS: Array<{ value: TabType; label: string }> = [
  { value: 'handover', label: '待回填' },
  { value: 'done', label: '已完成' },
  { value: 'abnormal', label: '历史异常' }
];

const FeedbackPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('handover');
  const orders = usePrepStore((state) => state.orders);

  const filteredOrders = useMemo<PreparationOrder[]>(() => {
    if (activeTab === 'handover') {
      return orders.filter((o) => o.status === 'handover');
    }
    if (activeTab === 'done') {
      return orders.filter((o) => o.status === 'done');
    }
    return orders.filter(
      (o) => o.status === 'done' && o.feedback && (o.feedback.adjustedTeeth || !o.feedback.templateFit)
    );
  }, [orders, activeTab]);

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

  const renderCard = (order: PreparationOrder) => {
    const totalAttachments = order.attachmentPositions?.reduce((sum, p) => sum + p.quantity, 0) ?? 0;
    const abnormal = isAbnormal(order);

    return (
      <View key={order.id} className={styles.card} onClick={() => handleCardClick(order.id)}>
        <View className={styles.cardHeader}>
          <View style={{ display: 'flex', alignItems: 'center' }}>
            <Text className={styles.caseNo}>{order.caseNo}</Text>
            {abnormal && <Text className={styles.abnormalTag}>⚠ 有异常</Text>}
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
      </View>
    );
  };

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <Text className={styles.title}>术后回填</Text>
        <Text className={styles.subtitle}>记录粘接情况，积累历史经验</Text>
      </View>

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
                activeTab === 'done' ? '暂无已完成的回填记录' : '暂无异常记录，全部顺利完成 🎉'}
            </Text>
          </View>
        ) : (
          filteredOrders.map((order) => renderCard(order))
        )}
      </ScrollView>
    </View>
  );
};

export default FeedbackPage;
