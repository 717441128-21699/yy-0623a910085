import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { usePrepStore } from '@/store/usePrepStore';
import { formatDate, formatDateTime } from '@/utils';
import StatusBadge from '@/components/StatusBadge';
import styles from './index.module.scss';

type TabType = 'feedback' | 'done';

const FeedbackPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('feedback');
  const orders = usePrepStore((state) => state.orders);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => o.status === activeTab);
  }, [orders, activeTab]);

  const handleCardClick = (orderId: string) => {
    Taro.navigateTo({
      url: `/pages/detail/index?id=${orderId}`
    });
  };

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <Text className={styles.title}>术后回填</Text>
        <Text className={styles.subtitle}>记录粘接完成情况，供下次参考</Text>
      </View>

      <View className={styles.tabBar}>
        <View
          className={classnames(styles.tabItem, activeTab === 'feedback' && styles.active)}
          onClick={() => setActiveTab('feedback')}
        >
          <Text>待回填 ({orders.filter(o => o.status === 'feedback').length})</Text>
        </View>
        <View
          className={classnames(styles.tabItem, activeTab === 'done' && styles.active)}
          onClick={() => setActiveTab('done')}
        >
          <Text>已完成 ({orders.filter(o => o.status === 'done').length})</Text>
        </View>
      </View>

      <ScrollView className={styles.listContainer} scrollY enhanced>
        {filteredOrders.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📝</Text>
            <Text className={styles.emptyText}>
              {activeTab === 'feedback' ? '暂无待回填的准备单' : '暂无回填记录'}
            </Text>
          </View>
        ) : (
          filteredOrders.map((order) => (
            <View key={order.id} className={styles.card} onClick={() => handleCardClick(order.id)}>
              <View className={styles.cardHeader}>
                <Text className={styles.caseNo}>{order.caseNo}</Text>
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

              {order.feedback && (
                <View className={styles.feedbackSection}>
                  <Text className={styles.feedbackTitle}>回填记录</Text>
                  <View className={styles.feedbackItem}>
                    <Text className={styles.feedbackIcon} style={{ color: order.feedback.completedAsPlanned ? '#10B981' : '#EF4444' }}>
                      {order.feedback.completedAsPlanned ? '✓' : '✗'}
                    </Text>
                    <Text className={styles.feedbackText}>
                      {order.feedback.completedAsPlanned ? '按计划完成' : '未按计划完成'}
                    </Text>
                  </View>
                  <View className={styles.feedbackItem}>
                    <Text className={styles.feedbackIcon} style={{ color: order.feedback.adjustedTeeth ? '#F59E0B' : '#10B981' }}>
                      {order.feedback.adjustedTeeth ? '⚠' : '✓'}
                    </Text>
                    <Text className={styles.feedbackText}>
                      {order.feedback.adjustedTeeth ? '临时调整牙位' : '无牙位调整'}
                    </Text>
                  </View>
                  {order.feedback.adjustedTeethRemark && (
                    <View className={styles.feedbackRemark}>{order.feedback.adjustedTeethRemark}</View>
                  )}
                  <View className={styles.feedbackItem}>
                    <Text className={styles.feedbackIcon} style={{ color: order.feedback.templateFit ? '#10B981' : '#F59E0B' }}>
                      {order.feedback.templateFit ? '✓' : '⚠'}
                    </Text>
                    <Text className={styles.feedbackText}>
                      {order.feedback.templateFit ? '模板贴合良好' : '模板不贴合'}
                    </Text>
                  </View>
                  {order.feedback.templateFitRemark && (
                    <View className={styles.feedbackRemark}>{order.feedback.templateFitRemark}</View>
                  )}
                  {order.feedback.otherRemark && (
                    <View className={styles.feedbackRemark}>{order.feedback.otherRemark}</View>
                  )}
                  <View className={styles.feedbackMeta}>
                    <Text className={styles.metaText}>回填人：{order.feedback.feedbackPerson}</Text>
                    <Text className={styles.metaText}>{formatDateTime(order.feedback.feedbackTime)}</Text>
                  </View>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

export default FeedbackPage;
