import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Button, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { usePrepStore } from '@/store/usePrepStore';
import { formatDate, formatDateTime } from '@/utils';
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

  const filteredOrders = useMemo(() => {
    if (activeTab === 'preparing') {
      return orders.filter((o) => o.status === 'pending' || o.status === 'preparing');
    }
    return orders.filter((o) => o.status === activeTab);
  }, [orders, activeTab]);

  const preparingCount = orders.filter(o => o.status === 'pending' || o.status === 'preparing').length;
  const readyCount = orders.filter(o => o.status === 'ready').length;
  const handoverCount = orders.filter(o => o.status === 'handover').length;

  const openHandoverModal = (order: PreparationOrder) => {
    const allChecked = order.materials.every((m) => m.checked);
    if (!allChecked) {
      Taro.showToast({ title: '请先确认所有物料齐备', icon: 'none' });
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
    setSelectedOrderId(null);
    Taro.showToast({ title: '交接确认成功', icon: 'success' });
    console.log('[HandoverPage] handover confirmed:', selectedOrderId);
  };

  const handleCardClick = (orderId: string) => {
    Taro.navigateTo({ url: `/pages/detail/index?id=${orderId}` });
  };

  const renderPreparingCard = (order: PreparationOrder) => {
    const checkedCount = order.materials.filter((m) => m.checked).length;
    const totalCount = order.materials.length;
    const allReady = checkedCount === totalCount;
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

        <View className={styles.materialList}>
          <Text className={styles.materialTitle}>物料确认（{checkedCount}/{totalCount}）</Text>
          {order.materials.map((m) => (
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
        </View>

        <View className={styles.actionRow}>
          <Button
            className={classnames(styles.btnPrimary, !allReady && styles.disabled)}
            onClick={() => openHandoverModal(order)}
          >
            {allReady ? '全部齐备 · 确认交接' : `还差${totalCount - checkedCount}项`}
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

        <View className={styles.materialList} onClick={() => handleCardClick(order.id)}>
          <Text className={styles.materialTitle}>物料（全部齐备）</Text>
          {order.materials.map((m) => (
            <View key={m.id} className={styles.materialItem} style={{ opacity: 0.9 }}>
              <View className={classnames(styles.checkbox, true && styles.checked)}>
                <Text className={styles.checkIcon}>✓</Text>
              </View>
              <Text className={styles.materialName}>{m.name}</Text>
              <Text className={styles.materialCategory}>{categoryMap[m.category]}</Text>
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
    return (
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
        <Text className={styles.title}>物料交接</Text>
        <Text className={styles.subtitle}>技工/库管备料 → 确认齐备 → 交接护士</Text>
      </View>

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
