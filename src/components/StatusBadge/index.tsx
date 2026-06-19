import React from 'react';
import { View, Text } from '@tarojs/components';
import { PrepStatus, getStatusLabel, getStatusColor } from '@/types/preparation';
import styles from './index.module.scss';

interface StatusBadgeProps {
  status: PrepStatus;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const label = getStatusLabel(status);
  const color = getStatusColor(status);

  return (
    <View
      className={styles.badge}
      style={{
        backgroundColor: `${color}15`,
        color: color
      }}
    >
      <Text>{label}</Text>
    </View>
  );
};

export default StatusBadge;
