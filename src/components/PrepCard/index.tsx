import React from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { PreparationOrder } from '@/types/preparation';
import { formatDate } from '@/utils';
import StatusBadge from '../StatusBadge';
import styles from './index.module.scss';

interface PrepCardProps {
  order: PreparationOrder;
  onClick?: () => void;
  remindLevel?: 'urgent' | 'attention' | 'none';
}

const PrepCard: React.FC<PrepCardProps> = ({ order, onClick, remindLevel = 'none' }) => {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      Taro.navigateTo({
        url: `/pages/detail/index?id=${order.id}`
      });
    }
  };

  const totalAttachments = order.attachmentPositions?.reduce((sum, p) => sum + p.quantity, 0) ?? 0;
  const positionsSummary = order.attachmentPositions
    ?.slice(0, 5)
    .map((p) => p.tooth)
    .join('、');
  const hasMore = (order.attachmentPositions?.length ?? 0) > 5;

  const cardClass = remindLevel === 'urgent'
    ? styles.cardUrgent
    : remindLevel === 'attention'
    ? styles.cardAttention
    : '';

  return (
    <View className={`${styles.card} ${cardClass}`} onClick={handleClick}>
      <View className={styles.cardHeader}>
        <View style={{ display: 'flex', alignItems: 'center' }}>
          <Text className={styles.caseNo}>{order.caseNo}</Text>
          {remindLevel === 'urgent' && <Text className={styles.urgentTag}>🚨 紧急</Text>}
          {remindLevel === 'attention' && <Text className={styles.attentionTag}>🔔 关注</Text>}
        </View>
        <StatusBadge status={order.status} />
      </View>

      <View className={styles.cardBody}>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>矫治步数</Text>
          <Text className={styles.infoValue}>第 {order.alignerStep} 步</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>主治医生</Text>
          <Text className={styles.infoValue}>{order.doctorName}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>助理</Text>
          <Text className={styles.infoValue}>{order.assistantName}</Text>
        </View>
        {totalAttachments > 0 && (
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>附件位置</Text>
            <Text className={styles.infoValue}>
              {totalAttachments}颗 · {positionsSummary}
              {hasMore ? '…' : ''}
            </Text>
          </View>
        )}
        {order.instructionRemark && (
          <View className={styles.remarkText}>
            {order.instructionRemark}
          </View>
        )}
        {order.followUpRemind && (
          <View className={styles.remindText}>
            🔔 {order.followUpRemind}
          </View>
        )}
      </View>

      <View className={styles.cardFooter}>
        <Text className={styles.dateText}>计划日期：{formatDate(order.planDate)}</Text>
        <Text className={styles.arrowText}>查看详情 →</Text>
      </View>
    </View>
  );
};

export default PrepCard;
