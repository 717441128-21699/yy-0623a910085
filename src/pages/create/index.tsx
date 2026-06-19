import React, { useState } from 'react';
import { View, Text, Input, Textarea, Button, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { DEFAULT_MATERIALS, MaterialItem, AttachmentPosition } from '@/types/preparation';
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

  const [positions, setPositions] = useState<AttachmentPosition[]>([
    { id: generateId(), tooth: '', quantity: 1, remark: '' }
  ]);

  const addPosition = () => {
    setPositions((prev) => [...prev, { id: generateId(), tooth: '', quantity: 1, remark: '' }]);
  };

  const removePosition = (id: string) => {
    setPositions((prev) => prev.filter((p) => p.id !== id));
  };

  const updatePosition = (id: string, field: keyof AttachmentPosition, value: any) => {
    setPositions((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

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

    const validPositions = positions.filter(
      (p) => p.tooth.trim() !== '' && p.quantity > 0
    );

    addOrder({
      caseNo: caseNo.trim(),
      alignerStep: Number(alignerStep),
      planDate,
      doctorName: doctorName.trim(),
      assistantName: assistantName.trim(),
      instructionRemark: instructionRemark.trim() || undefined,
      attachmentScreenshot: screenshot || undefined,
      attachmentPositions: validPositions.length > 0 ? validPositions.map(p => ({
        ...p,
        tooth: p.tooth.trim(),
        remark: p.remark?.trim() || undefined
      })) : undefined,
      createdBy: assistantName.trim(),
      materials
    });

    console.log('[CreatePage] order created, positions:', validPositions.length);
    Taro.showToast({ title: '创建成功', icon: 'success' });
    setTimeout(() => {
      Taro.navigateBack();
    }, 800);
  };

  const handleCancel = () => {
    Taro.navigateBack();
  };

  const totalAttachments = positions.reduce((sum, p) => sum + (p.quantity || 0), 0);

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
        <View className={styles.positionsHeader}>
          <Text className={styles.sectionTitle} style={{ marginBottom: 0 }}>
            附件位置结构化录入
          </Text>
          <Text className={styles.positionsSummary}>共{totalAttachments}颗</Text>
        </View>

        {positions.map((pos) => (
          <View key={pos.id} className={styles.positionItem}>
            <View className={styles.positionRow}>
              <View className={styles.positionField}>
                <Text className={styles.positionFieldLabel}>牙位</Text>
                <Input
                  className={styles.positionInput}
                  placeholder="如：13、23、33"
                  value={pos.tooth}
                  onInput={(e) => updatePosition(pos.id, 'tooth', e.detail.value)}
                />
              </View>
              <View className={styles.positionField} style={{ flex: 0.6 }}>
                <Text className={styles.positionFieldLabel}>数量</Text>
                <Input
                  className={styles.positionInput}
                  type="number"
                  placeholder="1"
                  value={String(pos.quantity || '')}
                  onInput={(e) =>
                    updatePosition(pos.id, 'quantity', parseInt(e.detail.value) || 0)
                  }
                />
              </View>
            </View>
            <View className={styles.positionRow}>
              <View className={styles.positionField}>
                <Text className={styles.positionFieldLabel}>备注</Text>
                <Input
                  className={styles.positionInput}
                  placeholder="如：扣型附件、舌侧扣、带环等"
                  value={pos.remark || ''}
                  onInput={(e) => updatePosition(pos.id, 'remark', e.detail.value)}
                />
              </View>
              <View
                className={styles.removeBtn}
                onClick={() => removePosition(pos.id)}
              >
                <Text>−</Text>
              </View>
            </View>
          </View>
        ))}

        <Button className={styles.addBtn} onClick={addPosition}>
          + 增加牙位
        </Button>
      </View>

      <View className={styles.formSection}>
        <Text className={styles.sectionTitle}>医嘱与附件</Text>

        <View className={styles.formItem} style={{ alignItems: 'flex-start', paddingTop: 32 }}>
          <Text className={styles.formLabel}>医嘱说明</Text>
          <Textarea
            className={styles.formTextarea}
            placeholder="请输入特殊注意事项、模板对位提示等"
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
              <View className={classnames(styles.checkbox, m.checked && styles.checked, m.required === false && styles.optionalCheckbox)}>
                <Text className={styles.checkIcon}>{m.checked ? '✓' : ''}</Text>
              </View>
              <Text className={classnames(styles.materialName, m.required === false && styles.optionalName)}>{m.name}</Text>
              <Text className={classnames(styles.materialCategory, m.required === false && styles.optionalCategory)}>
                {m.required === false ? '可选' : categoryMap[m.category]}
              </Text>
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
