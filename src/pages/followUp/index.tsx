import { useState, useCallback, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { usePrepStore } from '@/store/usePrepStore';
import { FollowUpRemind, FollowUpGroup, FollowUpStatus } from '@/types/preparation';
import { formatDate } from '@/utils';
import styles from './index.module.scss';

const GROUP_TABS: { value: FollowUpGroup; label: string; color: string }[] = [
  { value: 'overdue', label: '逾期', color: '#EF4444' },
  { value: 'today', label: '今天', color: '#F59E0B' },
  { value: 'thisWeek', label: '本周', color: '#3B82F6' },
  { value: 'later', label: '其他', color: '#64748B' }
];

const OWNER_OPTIONS = ['李助理', '陈助理', '王助理', '孙护士', '周护士'];

const FollowUpPage = () => {
  const hydrate = usePrepStore((s) => s.hydrate);
  const getFollowUpsByGroup = usePrepStore((s) => s.getFollowUpsByGroup);
  const updateFollowUpStatus = usePrepStore((s) => s.updateFollowUpStatus);
  const getOrderById = usePrepStore((s) => s.getOrderById);

  const [activeTab, setActiveTab] = useState<FollowUpGroup>('today');
  const [showSearch, setShowSearch] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchField, setSearchField] = useState<'caseNo' | 'doctorName' | 'owner'>('caseNo');

  useDidShow(() => {
    hydrate();
  });

  const groupedReminds = useMemo(() => getFollowUpsByGroup(), [getFollowUpsByGroup]);

  const getGroupCount = (group: FollowUpGroup): number => {
    if (group === 'later') {
      return groupedReminds.later.filter((r) => r.status === 'pending').length;
    }
    return groupedReminds[group].length;
  };

  const applySearch = useCallback((list: FollowUpRemind[]): FollowUpRemind[] => {
    if (!showSearch || !searchKeyword.trim()) return list;
    const keyword = searchKeyword.toLowerCase();
    return list.filter((r) => {
      if (searchField === 'caseNo') return r.caseNo.toLowerCase().includes(keyword);
      if (searchField === 'doctorName') return r.doctorName.toLowerCase().includes(keyword);
      if (searchField === 'owner') return r.owner.toLowerCase().includes(keyword);
      return true;
    });
  }, [showSearch, searchKeyword, searchField]);

  const currentList = useMemo(() => {
    return applySearch(groupedReminds[activeTab]);
  }, [activeTab, groupedReminds, applySearch]);

  const goToDetail = (orderId: string) => {
    const order = getOrderById(orderId);
    if (!order) {
      Taro.showToast({ title: '准备单不存在', icon: 'none' });
      return;
    }
    Taro.navigateTo({ url: `/pages/detail/index?id=${orderId}` });
  };

  const handleMarkCompleted = (remind: FollowUpRemind) => {
    Taro.showModal({
      title: '标记已跟进',
      content: `确定将 ${remind.caseNo} 的复诊提醒标记为已跟进？`,
      success: (res) => {
        if (res.confirm) {
          updateFollowUpStatus(remind.id, 'completed' as FollowUpStatus, '当前用户');
          Taro.showToast({ title: '已标记跟进', icon: 'success' });
        }
      }
    });
  };

  const handleMarkPending = (remind: FollowUpRemind) => {
    updateFollowUpStatus(remind.id, 'pending' as FollowUpStatus, '当前用户');
    Taro.showToast({ title: '已恢复待跟进', icon: 'success' });
  };

  const renderSourceFeedback = (remind: FollowUpRemind) => {
    if (!remind.sourceFeedback) return null;
    const { adjustedTeeth, adjustedTeethRemark, templateFit, templateFitRemark, otherRemark } = remind.sourceFeedback;
    const items: string[] = [];
    if (adjustedTeeth) items.push(`调整牙位${adjustedTeethRemark ? `：${adjustedTeethRemark}` : ''}`);
    if (!templateFit) items.push(`模板不贴合${templateFitRemark ? `：${templateFitRemark}` : ''}`);
    if (otherRemark) items.push(otherRemark);
    if (items.length === 0) return null;
    return (
      <View className={styles.sourceSection}>
        <Text className={styles.sourceLabel}>来源异常</Text>
        {items.map((item, i) => (
          <Text key={i} className={styles.sourceItem}>• {item}</Text>
        ))}
      </View>
    );
  };

  const renderCard = (remind: FollowUpRemind) => {
    const isCompleted = remind.status === 'completed';
    const isOverdue = activeTab === 'overdue';
    return (
      <View
        key={remind.id}
        className={`${styles.remindCard} ${isCompleted ? styles.cardCompleted : ''} ${isOverdue ? styles.cardOverdue : ''}`}
      >
        <View className={styles.cardHeader}>
          <View style={{ display: 'flex', alignItems: 'center' }}>
            <Text className={styles.caseNo}>{remind.caseNo}</Text>
            {isOverdue && <Text className={styles.overdueTag}>⚠️ 已逾期</Text>}
            {isCompleted && <Text className={styles.doneTag}>✅ 已跟进</Text>}
          </View>
          <Text className={styles.expectedDate}>{remind.expectedDate}</Text>
        </View>

        <View className={styles.cardBody}>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>医生</Text>
            <Text className={styles.infoValue}>{remind.doctorName}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>负责人</Text>
            <Text className={styles.infoValue}>
              <Text className={styles.ownerTag}>{remind.owner}</Text>
            </Text>
          </View>

          <View className={styles.contentBox}>
            <Text className={styles.contentLabel}>🔔 复诊提醒</Text>
            <Text className={styles.contentText}>{remind.followUpContent}</Text>
          </View>

          {remind.nextVisitNotes && (
            <View className={styles.notesBox}>
              <Text className={styles.notesLabel}>📝 下次注意</Text>
              <Text className={styles.notesText}>{remind.nextVisitNotes}</Text>
            </View>
          )}

          {renderSourceFeedback(remind)}

          <View className={styles.metaRow}>
            <Text className={styles.metaText}>原计划：{remind.planDate}</Text>
            <Text className={styles.metaText}>创建人：{remind.createdBy}</Text>
          </View>
          {isCompleted && remind.completedTime && (
            <View className={styles.metaRow}>
              <Text className={styles.metaText}>
                完成时间：{formatDate(remind.completedTime)} · {remind.completedBy}
              </Text>
            </View>
          )}
        </View>

        <View className={styles.cardFooter}>
          <Text className={styles.linkBtn} onClick={() => goToDetail(remind.sourceOrderId)}>
            查看原准备单 →
          </Text>
          {isCompleted ? (
            <Text className={styles.undoBtn} onClick={() => handleMarkPending(remind)}>
              撤销标记
            </Text>
          ) : (
            <Text className={styles.doneBtn} onClick={() => handleMarkCompleted(remind)}>
              ✓ 标记已跟进
            </Text>
          )}
        </View>
      </View>
    );
  };

  const totalPending = groupedReminds.overdue.length + groupedReminds.today.length + groupedReminds.thisWeek.length;

  return (
    <View className={styles.container}>
      <View className={styles.statsBar}>
        <View className={styles.statItem}>
          <Text className={styles.statNumber}>{totalPending}</Text>
          <Text className={styles.statLabel}>待跟进</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statNumber} style={{ color: '#EF4444' }}>{groupedReminds.overdue.length}</Text>
          <Text className={styles.statLabel}>逾期</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statNumber} style={{ color: '#F59E0B' }}>{groupedReminds.today.length}</Text>
          <Text className={styles.statLabel}>今天</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statNumber} style={{ color: '#3B82F6' }}>{groupedReminds.thisWeek.length}</Text>
          <Text className={styles.statLabel}>本周</Text>
        </View>
      </View>

      <View className={styles.headerBar}>
        <Text className={styles.pageTitle}>复诊提醒工作台</Text>
        <Text
          className={styles.searchToggle}
          onClick={() => setShowSearch(!showSearch)}
        >
          {showSearch ? '✕ 关闭' : '🔍 搜索'}
        </Text>
      </View>

      {showSearch && (
        <View className={styles.searchBar}>
          <View className={styles.searchFieldTabs}>
            {['caseNo', 'doctorName', 'owner'].map((f) => (
              <Text
                key={f}
                className={`${styles.searchFieldTab} ${searchField === f ? styles.searchFieldTabActive : ''}`}
                onClick={() => setSearchField(f as typeof searchField)}
              >
                {f === 'caseNo' ? '病例编号' : f === 'doctorName' ? '医生' : '负责人'}
              </Text>
            ))}
          </View>
          <input
            className={styles.searchInput}
            placeholder={`输入${searchField === 'caseNo' ? '病例编号' : searchField === 'doctorName' ? '医生姓名' : '负责人'}搜索`}
            value={searchKeyword}
            onInput={(e) => setSearchKeyword((e.target as HTMLInputElement).value)}
          />
        </View>
      )}

      <View className={styles.tabBar}>
        {GROUP_TABS.map((tab) => (
          <View
            key={tab.value}
            className={`${styles.tabItem} ${activeTab === tab.value ? styles.tabItemActive : ''}`}
            style={activeTab === tab.value ? { borderColor: tab.color, color: tab.color } : {}}
            onClick={() => setActiveTab(tab.value)}
          >
            <Text style={{ color: activeTab === tab.value ? tab.color : undefined }}>{tab.label}</Text>
            <Text
              className={styles.tabBadge}
              style={{ background: tab.color }}
            >
              {getGroupCount(tab.value)}
            </Text>
          </View>
        ))}
      </View>

      <ScrollView className={styles.listContainer} scrollY>
        {currentList.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>✨</Text>
            <Text className={styles.emptyText}>暂无{GROUP_TABS.find((t) => t.value === activeTab)?.label}提醒</Text>
          </View>
        ) : (
          currentList.map(renderCard)
        )}
      </ScrollView>
    </View>
  );
};

export default FollowUpPage;
