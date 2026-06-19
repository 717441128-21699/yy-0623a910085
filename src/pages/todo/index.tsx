import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import { PrepStatus, STATUS_OPTIONS } from '@/types/preparation';
import { usePrepStore } from '@/store/usePrepStore';
import { formatDate, getToday } from '@/utils';
import PrepCard from '@/components/PrepCard';
import styles from './index.module.scss';

const TodoPage: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<PrepStatus | 'all'>('all');
  const orders = usePrepStore((state) => state.orders);

  useDidShow(() => {
    console.log('[TodoPage] page show');
  });

  const filteredOrders = useMemo(() => {
    if (activeFilter === 'all') return orders;
    return orders.filter((o) => o.status === activeFilter);
  }, [orders, activeFilter]);

  const stats = useMemo(() => {
    return {
      today: orders.filter((o) => o.planDate === getToday()).length,
      pending: orders.filter((o) => o.status === 'pending' || o.status === 'preparing').length,
      feedback: orders.filter((o) => o.status === 'handover').length
    };
  }, [orders]);

  const handleCreate = () => {
    Taro.navigateTo({ url: '/pages/create/index' });
  };

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <View className={styles.titleRow}>
          <Text className={styles.title}>待办清单</Text>
          <Text className={styles.dateText}>{formatDate(new Date(), 'MM月DD日')}</Text>
        </View>
        <Text className={styles.subtitle}>今日粘接准备任务</Text>

        <View className={styles.statsRow}>
          <View className={styles.statCard}>
            <Text className={styles.statNum}>{stats.today}</Text>
            <Text className={styles.statLabel}>今日计划</Text>
          </View>
          <View className={styles.statCard}>
            <Text className={styles.statNum} style={{ color: '#F59E0B' }}>{stats.pending}</Text>
            <Text className={styles.statLabel}>待准备</Text>
          </View>
          <View className={styles.statCard}>
            <Text className={styles.statNum} style={{ color: '#EC4899' }}>{stats.feedback}</Text>
            <Text className={styles.statLabel}>待回填</Text>
          </View>
        </View>
      </View>

      <ScrollView className={styles.filterScroll} scrollX enhanced showScrollbar={false}>
        <View className={styles.filterContainer}>
          {STATUS_OPTIONS.map((opt) => (
            <View
              key={opt.value}
              className={classnames(styles.filterTab, activeFilter === opt.value && styles.active)}
              onClick={() => setActiveFilter(opt.value)}
            >
              <Text>{opt.label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <ScrollView className={styles.listContainer} scrollY enhanced>
        {filteredOrders.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📋</Text>
            <Text className={styles.emptyText}>暂无相关准备单</Text>
          </View>
        ) : (
          filteredOrders.map((order) => (
            <PrepCard key={order.id} order={order} />
          ))
        )}
      </ScrollView>

      <Button className={styles.fabButton} onClick={handleCreate}>
        <Text className={styles.fabIcon}>+</Text>
      </Button>
    </View>
  );
};

export default TodoPage;
