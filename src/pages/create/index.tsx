import React, { useState } from 'react';
import { View, Text, Input, Textarea, Button, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { DEFAULT_MATERIALS, MaterialItem } from '@/types/preparation';
import { usePrepStore } from '@/store/usePrepStore';
import { generateId, getToday } from '@/utils';
import styles from './index.module.scss';

const categoryMap: Record<string, string> = {
  template: '模板',
  reagent: '试剂',
  instrument: '器械'
};

const CreatePage: React.FC = () => {
  const addOrder = usePrepStore((state) => state.addOrder);

  const [caseNo, setCaseNo] = useState('');
  const [alignerStep, setAlignerStep] = useState('');
  const [planDate, setPlanDate] = useState(getToday());
  const [doctorName, setDoctorName] = useState('');
  const [assistantName, setAssistantName] = useState('');
  const [instructionRemark, setInstructionRemark] = useState('');
  const [screenshot, setScreenshot] = useState('');
  const [materials, setMaterials] = useState<MaterialItem[]>(
    DEFAULT_MATERIALS.map((m) => ({
      id: generateId(),
      ...m,
      checked: false
    }))
  );

  const handleChooseImage = async () => {
    try {
      const res = await Taro.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera']
      });
      if (res.tempFilePaths && res.tempFilePaths.length > 0) {
        setScreenshot(res.tempFilePaths[0]);
      }
    } catch (err) {
      console.error('[CreatePage] chooseImage error:', err);
    }
  };

  const toggleMaterial = (id: string) => {
    setMaterials((prev) =>
      prev.map((m) => (m.id === id ? { ...m, checked: !m.checked } : m))
    );
  };

  const handleSubmit = () => {
    if (!caseNo.trim()) {
      Taro.showToast({ title: '请输入病例编号', icon: 'none' });
      return;
    }
    if (!alignerStep.trim() || isNaN(Number(alignerStep))) {
      Taro.showToast({ title: '请输入有效的矫治步数', icon: 'none' });
      return;
    }
    if (!doctorName.trim()) {
      Taro.showToast({ title: '请输入主治医生', icon: 'none' });
      return;
    }
    if (!assistantName.trim()) {
      Taro.showToast({ title: '请输入助理姓名', icon: 'none' });
      return;
    }

    addOrder({
      caseNo: caseNo.trim(),
      alignerStep: Number(alignerStep),
      planDate,
      doctorName: doctorName.trim(),
      assistantName: assistantName.trim(),
      instructionRemark: instructionRemark.trim() || undefined,
      attachmentScreenshot: screenshot || undefined,
      createdBy: assistantName.trim(),
      materials
    });

    console.log('[CreatePage] order created');
    Taro.showToast({ title: '创建成功', icon: 'success' });
    setTimeout(() => {
      Taro.navigateBack();
    }, 800);
  };

  const handleCancel = () => {
    Taro.navigateBack();
  };

  return (
    <View className={styles.container}>
      <View className={styles.formSection}>
        <Text className={styles.sectionTitle}>基本信息</Text>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>病例编号</Text>
          <Input
            className={styles.formInput}
            placeholder="如：ZL-2024-0015"
            value={caseNo}
            onInput={(e) => setCaseNo(e.detail.value)}
          />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>矫治步数</Text>
          <Input
            className={styles.formInput}
            type="number"
            placeholder="请输入步数"
            value={alignerStep}
            onInput={(e) => setAlignerStep(e.detail.value)}
          />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>计划粘接日期</Text>
          <Input
            className={styles.formInput}
            type="text"
            placeholder="YYYY-MM-DD"
            value={planDate}
            onInput={(e) => setPlanDate(e.detail.value)}
          />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>主治医生</Text>
          <Input
            className={styles.formInput}
            placeholder="请输入医生姓名"
            value={doctorName}
            onInput={(e) => setDoctorName(e.detail.value)}
          />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>录入助理</Text>
          <Input
            className={styles.formInput}
            placeholder="请输入您的姓名"
            value={assistantName}
            onInput={(e) => setAssistantName(e.detail.value)}
          />
        </View>
      </View>

      <View className={styles.formSection}>
        <Text className={styles.sectionTitle}>医嘱与附件</Text>

        <View className={styles.formItem} style={{ alignItems: 'flex-start', paddingTop: 32 }}>
          <Text className={styles.formLabel}>医嘱说明</Text>
          <Textarea
            className={styles.formTextarea}
            placeholder="请输入附件位置说明、特殊注意事项等"
            value={instructionRemark}
            onInput={(e) => setInstructionRemark(e.detail.value)}
            maxlength={500}
          />
        </View>

        <View className={styles.formItem} style={{ alignItems: 'center' }}>
          <Text className={styles.formLabel}>设计截图</Text>
          <View className={styles.uploadArea}>
            {screenshot ? (
              <Image
                className={styles.uploadedImage}
                src={screenshot}
                mode="aspectFill"
                onClick={handleChooseImage}
              />
            ) : (
              <View className={styles.uploadBtn} onClick={handleChooseImage}>
                <Text className={styles.uploadIcon}>+</Text>
                <Text className={styles.uploadText}>上传图片</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      <View className={styles.formSection}>
        <Text className={styles.sectionTitle}>物料清单</Text>
        <View className={styles.materialList}>
          {materials.map((m) => (
            <View key={m.id} className={styles.materialItem} onClick={() => toggleMaterial(m.id)}>
              <View className={classnames(styles.checkbox, m.checked && styles.checked)}>
                <Text className={styles.checkIcon}>{m.checked ? '✓' : ''}</Text>
              </View>
              <Text className={styles.materialName}>{m.name}</Text>
              <Text className={styles.materialCategory}>{categoryMap[m.category]}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.footerBar}>
        <Button className={styles.btnCancel} onClick={handleCancel}>
          取消
        </Button>
        <Button className={styles.btnSubmit} onClick={handleSubmit}>
          创建准备单
        </Button>
      </View>
    </View>
  );
};

export default CreatePage;
