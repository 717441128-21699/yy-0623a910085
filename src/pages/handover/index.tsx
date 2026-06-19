import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, Button, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { usePrepStore } from '@/store/usePrepStore';
import { formatDate, formatDateTime } from '@/utils';
import { isRequiredMaterialsAllChecked } from '@/store/usePrepStore';
import StatusBadge from '@/components/StatusBadge';
import { PreparationOrder, HandoverRecord } from '@/types/preparation';
import styles from './index.module.scss';

type TabType = 'preparing' | 'ready' | 'handover';

const categoryMap: Record<string, string> = {
  template: '模板',
  reagent: '试剂',
  instrument: '器械'
};

const HandoverPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('preparing');
  const orders = usePrepStore((state) => state.orders);
  const toggleMaterial = usePrepStore((s) => s.toggleMaterial);
  const setHandover = usePrepStore((s) => s.setHandover);

  const [showHandoverModal, setShowHandoverModal] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [handoverPerson, setHandoverPerson] = useState('');
  const [receiver, setReceiver] = useState('');

  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchField, setSearchField] = useState<'caseNo' | 'doctor' | 'planDate'>('caseNo');
  const [showSearch, setShowSearch] = useState(false);

  const [justHandoveredId, setJustHandoveredId] = useState<string | null>(null);

  const applySearch = useCallback((list: PreparationOrder[]) => {
    if (!searchKeyword.trim()) return list;
    const kw = searchKeyword.trim().toLowerCase();
    return list.filter((o) => {
      if (searchField === 'caseNo') return o.caseNo.toLowerCase().includes(kw);
      if (searchField === 'doctor') return o.doctorName.toLowerCase().includes(kw);
      if (searchField === 'planDate') return o.planDate.includes(kw);
      return false;
    });
  }, [searchKeyword, searchField]);

  const filteredOrders = useMemo(() => {
    let result: PreparationOrder[];
    if (activeTab === 'preparing') {
      result = orders.filter((o) => o.status === 'pending' || o.status === 'preparing');
    } else if (activeTab === 'handover') {
      result = orders.filter((o) => o.status === 'handover');
      if (justHandoveredId) {
        result = [...result].sort((a, b) => {
          if (a.id === justHandoveredId) return -1;
          if (b.id === justHandoveredId) return 1;
          return 0;
        });
      }
    } else {
      result = orders.filter((o) => o.status === 'ready');
    }
    return applySearch(result);
  }, [orders, activeTab, justHandoveredId, applySearch]);

  const preparingCount = orders.filter(o => o.status === 'pending' || o.status === 'preparing').length;
  const readyCount = orders.filter(o => o.status === 'ready').length;
  const handoverCount = orders.filter(o => o.status === 'handover').length;

  const openHandoverModal = (order: PreparationOrder) => {
    if (!isRequiredMaterialsAllChecked(order.materials)) {
      const uncheckedRequired = order.materials.filter(m => m.required !== false && !m.checked);
      Taro.showToast({ title: `必选物料未齐备：${uncheckedRequired.map(m => m.name).join('、')}`, icon: 'none', duration: 2000 });
      return;
    }
    setSelectedOrderId(order.id);
    setHandoverPerson('');
    setReceiver('');
    setShowHandoverModal(true);
  };

  const handleConfirmHandover = () => {
    if (!selectedOrderId) return;
    if (!handoverPerson.trim()) {
      Taro.showToast({ title: '请输入交接人', icon: 'none' });
      return;
    }
    if (!receiver.trim()) {
      Taro.showToast({ title: '请输入接收护士', icon: 'none' });
      return;
    }
    const record: HandoverRecord = {
      handoverTime: new Date().toISOString(),
      handoverPerson: handoverPerson.trim(),
      receiver: receiver.trim(),
      confirmed: true
    };
    setHandover(selectedOrderId, record);
    setShowHandoverModal(false);
    setJustHandoveredId(selectedOrderId);
    setSelectedOrderId(null);
    setActiveTab('handover');
    Taro.showToast({ title: '交接确认成功', icon: 'success' });
  };

  const handleCardClick = (orderId: string) => {
    Taro.navigateTo({ url: `/pages/detail/index?id=${orderId}` });
  };

  const renderPreparingCard = (order: PreparationOrder) => {
    const requiredMaterials = order.materials.filter(m => m.required !== false);
    const optionalMaterials = order.materials.filter(m => m.required === false);
    const requiredCheckedCount = requiredMaterials.filter(m => m.checked).length;
    const allRequiredReady = isRequiredMaterialsAllChecked(order.materials);
    const totalAttachments = order.attachmentPositions?.reduce((sum, p) => sum + p.quantity, 0) ?? 0;

    return (
      <View key={order.id} className={styles.card}>
        <View className={styles.cardHeader} onClick={() => handleCardClick(order.id)}>
          <View style={{ display: 'flex', alignItems: 'center' }}>
            <Text className={styles.caseNo}>{order.caseNo}</Text>
            {order.followUpRemind && <Text className={styles.remindTag}>🔔 关注</Text>}
          </View>
          <StatusBadge status={order.status} />
        </View>

        <View className={styles.infoRow} onClick={() => handleCardClick(order.id)}>
          <Text className={styles.infoLabel}>矫治步数</Text>
          <Text className={styles.infoValue}>第 {order.alignerStep} 步</Text>
        </View>
        <View className={styles.infoRow} onClick={() => handleCardClick(order.id)}>
          <Text className={styles.infoLabel}>主治医生</Text>
          <Text className={styles.infoValue}>{order.doctorName}</Text>
        </View>
        <View className={styles.infoRow} onClick={() => handleCardClick(order.id)}>
          <Text className={styles.infoLabel}>计划日期</Text>
          <Text className={styles.infoValue}>{formatDate(order.planDate)}</Text>
        </View>
        {totalAttachments > 0 && (
          <View className={styles.positionRow} onClick={() => handleCardClick(order.id)}>
            {order.attachmentPositions?.map((p) => (
              <Text key={p.id} className={styles.positionTag}>
                {p.tooth}×{p.quantity}
              </Text>
            ))}
          </View>
        )}

        {order.followUpRemind && (
          <View className={styles.remindInfo} onClick={() => handleCardClick(order.id)}>
            <Text className={styles.remindText}>🔔 {order.followUpRemind}</Text>
          </View>
        )}

        <View className={styles.materialList}>
          <Text className={styles.materialTitle}>必选物料（{requiredCheckedCount}/{requiredMaterials.length}）</Text>
          {requiredMaterials.map((m) => (
            <View
              key={m.id}
              className={styles.materialItem}
              onClick={() => toggleMaterial(order.id, m.id)}
            >
              <View className={classnames(styles.checkbox, m.checked && styles.checked)}>
                <Text className={styles.checkIcon}>{m.checked ? '✓' : ''}</Text>
              </View>
              <Text className={styles.materialName}>{m.name}</Text>
              <Text className={styles.materialCategory}>{categoryMap[m.category]}</Text>
            </View>
          ))}
          {optionalMaterials.length > 0 && (
            <>
              <Text className={classnames(styles.materialTitle, styles.optionalTitle)}>可选检查项</Text>
              {optionalMaterials.map((m) => (
                <View
                  key={m.id}
                  className={styles.materialItem}
                  onClick={() => toggleMaterial(order.id, m.id)}
                >
                  <View className={classnames(styles.checkbox, m.checked && styles.checked, styles.optionalCheckbox)}>
                    <Text className={styles.checkIcon}>{m.checked ? '✓' : ''}</Text>
                  </View>
                  <Text className={classnames(styles.materialName, styles.optionalName)}>{m.name}</Text>
                  <Text className={classnames(styles.materialCategory, styles.optionalCategory)}>可选</Text>
                </View>
              ))}
            </>
          )}
        </View>

        <View className={styles.actionRow}>
          <Button
            className={classnames(styles.btnPrimary, !allRequiredReady && styles.disabled)}
            onClick={() => openHandoverModal(order)}
          >
            {allRequiredReady ? '必选齐备 · 确认交接' : `还差${requiredMaterials.length - requiredCheckedCount}项必选`}
          </Button>
        </View>
      </View>
    );
  };

  const renderReadyCard = (order: PreparationOrder) => {
    const totalAttachments = order.attachmentPositions?.reduce((sum, p) => sum + p.quantity, 0) ?? 0;
    return (
      <View key={order.id} className={styles.card}>
        <View className={styles.cardHeader} onClick={() => handleCardClick(order.id)}>
          <Text className={styles.caseNo}>{order.caseNo}</Text>
          <StatusBadge status={order.status} />
        </View>

        <View className={styles.infoRow} onClick={() => handleCardClick(order.id)}>
          <Text className={styles.infoLabel}>矫治步数</Text>
          <Text className={styles.infoValue}>第 {order.alignerStep} 步</Text>
        </View>
        <View className={styles.infoRow} onClick={() => handleCardClick(order.id)}>
          <Text className={styles.infoLabel}>主治医生</Text>
          <Text className={styles.infoValue}>{order.doctorName}</Text>
        </View>
        <View className={styles.infoRow} onClick={() => handleCardClick(order.id)}>
          <Text className={styles.infoLabel}>计划日期</Text>
          <Text className={styles.infoValue}>{formatDate(order.planDate)}</Text>
        </View>
        {totalAttachments > 0 && (
          <View className={styles.positionRow} onClick={() => handleCardClick(order.id)}>
            {order.attachmentPositions?.map((p) => (
              <Text key={p.id} className={styles.positionTag}>
                {p.tooth}×{p.quantity}
              </Text>
            ))}
          </View>
        )}

        {order.followUpRemind && (
          <View className={styles.remindInfo} onClick={() => handleCardClick(order.id)}>
            <Text className={styles.remindText}>🔔 {order.followUpRemind}</Text>
          </View>
        )}

        <View className={styles.materialList} onClick={() => handleCardClick(order.id)}>
          <Text className={styles.materialTitle}>物料（必选齐备）</Text>
          {order.materials.map((m) => (
            <View key={m.id} className={styles.materialItem} style={{ opacity: m.required === false ? 0.6 : 0.9 }}>
              <View className={classnames(styles.checkbox, m.checked && styles.checked, m.required === false && styles.optionalCheckbox)}>
                <Text className={styles.checkIcon}>{m.checked ? '✓' : ''}</Text>
              </View>
              <Text className={styles.materialName}>{m.name}</Text>
              <Text className={classnames(styles.materialCategory, m.required === false && styles.optionalCategory)}>
                {m.required === false ? '可选' : categoryMap[m.category]}
              </Text>
            </View>
          ))}
        </View>

        <View className={styles.actionRow}>
          <Button className={styles.btnSecondary} onClick={() => handleCardClick(order.id)}>
            查看详情
          </Button>
          <Button className={styles.btnPrimary} onClick={() => openHandoverModal(order)}>
            确认交接给护士
          </Button>
        </View>
      </View>
    );
  };

  const renderHandoverCard = (order: PreparationOrder) => {
    const totalAttachments = order.attachmentPositions?.reduce((sum, p) => sum + p.quantity, 0) ?? 0;
    const isJustHandovered = order.id === justHandoveredId;
    return (
      <View key={order.id} className={classnames(styles.card, isJustHandovered && styles.cardHighlight)} onClick={() => handleCardClick(order.id)}>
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
      </View>
    );
  };

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <View className={styles.titleRow}>
          <Text className={styles.title}>物料交接</Text>
          <View
            className={classnames(styles.searchToggle, showSearch && styles.searchToggleActive)}
            onClick={() => setShowSearch(!showSearch)}
          >
            <Text>{showSearch ? '收起' : '🔍'}</Text>
          </View>
        </View>
        <Text className={styles.subtitle}>技工/库管备料 → 确认齐备 → 交接护士</Text>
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

      <View className={styles.tabBar}>
        <View
          className={classnames(styles.tabItem, activeTab === 'preparing' && styles.active)}
          onClick={() => setActiveTab('preparing')}
        >
          <Text>备料中 ({preparingCount})</Text>
        </View>
        <View
          className={classnames(styles.tabItem, activeTab === 'ready' && styles.active)}
          onClick={() => setActiveTab('ready')}
        >
          <Text>待交接 ({readyCount})</Text>
        </View>
        <View
          className={classnames(styles.tabItem, activeTab === 'handover' && styles.active)}
          onClick={() => setActiveTab('handover')}
        >
          <Text>已交接 ({handoverCount})</Text>
        </View>
      </View>

      <ScrollView className={styles.listContainer} scrollY enhanced>
        {filteredOrders.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>
              {activeTab === 'preparing' ? '🧰' : activeTab === 'ready' ? '📦' : '✅'}
            </Text>
            <Text className={styles.emptyText}>
              {activeTab === 'preparing' ? '暂无备料中的准备单' :
                activeTab === 'ready' ? '暂无待交接的准备单' : '暂无交接记录'}
            </Text>
          </View>
        ) : (
          filteredOrders.map((order) => {
            if (activeTab === 'preparing') return renderPreparingCard(order);
            if (activeTab === 'ready') return renderReadyCard(order);
            return renderHandoverCard(order);
          })
        )}
      </ScrollView>

      {showHandoverModal && (
        <View className={styles.modalMask} onClick={() => setShowHandoverModal(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <Text className={styles.modalTitle}>交接确认</Text>
            <View className={styles.formItem}>
              <Text className={styles.formLabel}>交接人（技工/库管）</Text>
              <Input
                className={styles.formInput}
                placeholder="请输入您的姓名"
                value={handoverPerson}
                onInput={(e) => setHandoverPerson(e.detail.value)}
              />
            </View>
            <View className={styles.formItem}>
              <Text className={styles.formLabel}>接收护士</Text>
              <Input
                className={styles.formInput}
                placeholder="请输入椅旁护士姓名"
                value={receiver}
                onInput={(e) => setReceiver(e.detail.value)}
              />
            </View>
            <View className={styles.modalBtns}>
              <Button className={styles.btnSecondary} onClick={() => setShowHandoverModal(false)}>
                取消
              </Button>
              <Button className={styles.btnPrimary} onClick={handleConfirmHandover}>
                确认交接
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default HandoverPage;
