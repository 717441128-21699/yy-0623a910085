import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, Button, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import { PrepStatus, STATUS_OPTIONS, PreparationOrder } from '@/types/preparation';
import { usePrepStore } from '@/store/usePrepStore';
import { formatDate, getToday } from '@/utils';
import PrepCard from '@/components/PrepCard';
import styles from './index.module.scss';

const TodoPage: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<PrepStatus | 'all'>('all');
  const orders = usePrepStore((state) => state.orders);
  const followUpReminds = usePrepStore((state) => state.followUpReminds);
  const hydrate = usePrepStore((state) => state.hydrate);

  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchField, setSearchField] = useState<'caseNo' | 'doctor' | 'planDate'>('caseNo');
  const [showSearch, setShowSearch] = useState(false);

  useDidShow(() => {
    hydrate();
  });

  const hasUnfollowedRemind = useCallback((order: PreparationOrder): boolean => {
    if (!order.followUpRemindId) return false;
    const remind = followUpReminds.find((r) => r.id === order.followUpRemindId);
    return !!remind && remind.status === 'pending';
  }, [followUpReminds]);

  const getRemindLevel = useCallback((order: PreparationOrder): 'urgent' | 'attention' | 'none' => {
    if (!order.followUpRemindId) return 'none';
    const remind = followUpReminds.find((r) => r.id === order.followUpRemindId);
    if (!remind || remind.status !== 'pending') return 'none';
    const today = getToday();
    const expected = remind.expectedDate;
    if (expected <= today) return 'urgent';
    const todayDate = new Date(today);
    const weekLater = new Date(todayDate);
    weekLater.setDate(todayDate.getDate() + 7);
    const expectedDate = new Date(expected);
    if (expectedDate <= weekLater) return 'attention';
    return 'none';
  }, [followUpReminds]);

  const getRemindExpectedDate = useCallback((order: PreparationOrder): string | null => {
    if (!order.followUpRemindId) return null;
    const remind = followUpReminds.find((r) => r.id === order.followUpRemindId);
    return remind?.expectedDate || null;
  }, [followUpReminds]);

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

  const filteredOrders = useMemo(() => {
    let result = activeFilter === 'all' ? orders : orders.filter((o) => o.status === activeFilter);
    result = [...result].sort((a, b) => {
      const levelOrder = { urgent: 0, attention: 1, none: 2 };
      const aLevel = getRemindLevel(a);
      const bLevel = getRemindLevel(b);
      if (levelOrder[aLevel] !== levelOrder[bLevel]) {
        return levelOrder[aLevel] - levelOrder[bLevel];
      }
      if (aLevel !== 'none' && bLevel !== 'none') {
        const aDate = getRemindExpectedDate(a) || a.planDate;
        const bDate = getRemindExpectedDate(b) || b.planDate;
        return new Date(aDate).getTime() - new Date(bDate).getTime();
      }
      return new Date(b.planDate).getTime() - new Date(a.planDate).getTime();
    });
    result = applySearch(result);
    return result;
  }, [orders, activeFilter, applySearch, getRemindLevel, getRemindExpectedDate]);

  const stats = useMemo(() => {
    const urgentCount = orders.filter((o) =>
      (o.status === 'pending' || o.status === 'preparing') && getRemindLevel(o) === 'urgent'
    ).length;
    const attentionCount = orders.filter((o) =>
      (o.status === 'pending' || o.status === 'preparing') && getRemindLevel(o) === 'attention'
    ).length;
    return {
      today: orders.filter((o) => o.planDate === getToday()).length,
      pending: orders.filter((o) => o.status === 'pending' || o.status === 'preparing').length,
      feedback: orders.filter((o) => o.status === 'handover').length,
      urgent: urgentCount,
      attention: attentionCount
    };
  }, [orders, getRemindLevel]);

  const handleCreate = () => {
    Taro.navigateTo({ url: '/pages/create/index' });
  };

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <View className={styles.titleRow}>
          <Text className={styles.title}>待办清单</Text>
          <View
            className={classnames(styles.searchToggle, showSearch && styles.searchToggleActive)}
            onClick={() => setShowSearch(!showSearch)}
          >
            <Text>{showSearch ? '收起' : '🔍'}</Text>
          </View>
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
          {stats.urgent > 0 && (
            <View className={styles.statCard}>
              <Text className={styles.statNum} style={{ color: '#EF4444' }}>{stats.urgent}</Text>
              <Text className={styles.statLabel}>🚨 紧急</Text>
            </View>
          )}
          {stats.attention > 0 && (
            <View className={styles.statCard}>
              <Text className={styles.statNum} style={{ color: '#F59E0B' }}>{stats.attention}</Text>
              <Text className={styles.statLabel}>🔔 关注</Text>
            </View>
          )}
        </View>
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
            <PrepCard
              key={order.id}
              order={order}
              remindLevel={getRemindLevel(order)}
            />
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
