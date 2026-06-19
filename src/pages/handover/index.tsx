import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { usePrepStore } from '@/store/usePrepStore';
import { formatDate, formatDateTime } from '@/utils';
import StatusBadge from '@/components/StatusBadge';
import styles from './index.module.scss';

type TabType = 'ready' | 'handover';

const HandoverPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('ready');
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
        <Text className={styles.title}>物料交接</Text>
        <Text className={styles.subtitle}>按清单确认物料齐备，完成交接</Text>
      </View>

      <View className={styles.tabBar}>
        <View
          className={classnames(styles.tabItem, activeTab === 'ready' && styles.active)}
          onClick={() => setActiveTab('ready')}
        >
          <Text>待交接 ({orders.filter(o => o.status === 'ready').length})</Text>
        </View>
        <View
          className={classnames(styles.tabItem, activeTab === 'handover' && styles.active)}
          onClick={() => setActiveTab('handover')}
        >
          <Text>已交接 ({orders.filter(o => o.status === 'handover').length})</Text>
        </View>
      </View>

      <ScrollView className={styles.listContainer} scrollY enhanced>
        {filteredOrders.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📦</Text>
            <Text className={styles.emptyText}>
              {activeTab === 'ready' ? '暂无待交接的准备单' : '暂无交接记录'}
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
                <Text className={styles.infoLabel}>计划日期</Text>
                <Text className={styles.infoValue}>{formatDate(order.planDate)}</Text>
              </View>

              <View className={styles.materialPreview}>
                {order.materials.map((m) => (
                  <Text
                    key={m.id}
                    className={classnames(styles.materialTag, m.checked ? styles.done : styles.pending)}
                  >
                    {m.checked ? '✓ ' : '○ '}{m.name}
                  </Text>
                ))}
              </View>

              {order.handover && (
                <View className={styles.handoverInfo}>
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
              )}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

export default HandoverPage;
