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
}

const PrepCard: React.FC<PrepCardProps> = ({ order, onClick }) => {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      Taro.navigateTo({
        url: `/pages/detail/index?id=${order.id}`
      });
    }
  };

  return (
    <View className={styles.card} onClick={handleClick}>
      <View className={styles.cardHeader}>
        <Text className={styles.caseNo}>{order.caseNo}</Text>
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
        {order.instructionRemark && (
          <View className={styles.remarkText}>
            {order.instructionRemark}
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
