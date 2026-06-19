import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, Button, Input } from '@tarojs/components';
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

  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchField, setSearchField] = useState<'caseNo' | 'doctor' | 'planDate'>('caseNo');
  const [showSearch, setShowSearch] = useState(false);

  useDidShow(() => {});

  const applySearch = useCallback((list: any[]) => {
    if (!searchKeyword.trim()) return list;
    const kw = searchKeyword.trim().toLowerCase();
    return list.filter((o: any) => {
      if (searchField === 'caseNo') return o.caseNo.toLowerCase().includes(kw);
      if (searchField === 'doctor') return o.doctorName.toLowerCase().includes(kw);
      if (searchField === 'planDate') return o.planDate.includes(kw);
      return false;
    });
  }, [searchKeyword, searchField]);

  const filteredOrders = useMemo(() => {
    let result = activeFilter === 'all' ? orders : orders.filter((o) => o.status === activeFilter);
    result = applySearch(result);
    return result;
  }, [orders, activeFilter, applySearch]);

  const stats = useMemo(() => {
    return {
      today: orders.filter((o) => o.planDate === getToday()).length,
      pending: orders.filter((o) => o.status === 'pending' || o.status === 'preparing').length,
      feedback: orders.filter((o) => o.status === 'handover').length,
      remind: orders.filter((o) => o.followUpRemind && (o.status === 'pending' || o.status === 'preparing')).length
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
          {stats.remind > 0 && (
            <View className={styles.statCard}>
              <Text className={styles.statNum} style={{ color: '#F59E0B' }}>{stats.remind}</Text>
              <Text className={styles.statLabel}>需关注</Text>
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
