import React from 'react';
import { View, Text } from '@tarojs/components';
import { MaterialItem } from '@/types/preparation';
import classnames from 'classnames';
import styles from './index.module.scss';

interface MaterialCheckItemProps {
  item: MaterialItem;
  onToggle?: () => void;
  readonly?: boolean;
}

const categoryMap: Record<string, string> = {
  template: '模板',
  reagent: '试剂',
  instrument: '器械'
};

const MaterialCheckItem: React.FC<MaterialCheckItemProps> = ({ item, onToggle, readonly = false }) => {
  return (
    <View
      className={styles.item}
      onClick={readonly ? undefined : onToggle}
    >
      <View className={classnames(styles.checkbox, item.checked && styles.checked)}>
        <Text className={styles.checkIcon} style={{ color: '#fff', fontSize: '20rpx', fontWeight: 'bold' }}>✓</Text>
      </View>
      <Text className={styles.name}>{item.name}</Text>
      <Text className={styles.category}>{categoryMap[item.category] || item.category}</Text>
    </View>
  );
};

export default MaterialCheckItem;
