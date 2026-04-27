import React, { useState, useEffect } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { View, Text, ScrollView, TextInput, TouchableOpacity, Switch, ImageBackground, Modal } from 'react-native';
import { getDb } from '@/db/client';
import { seedData } from '@/db/seeds';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { 
  Bell, Shield, Trash2, Info, ChevronRight, TrendingUp, 
  Database, FileText, Cloud, Palette, Share2, X, CheckCircle2, AlertCircle
} from 'lucide-react-native';
import { useSettingsStore } from '@/store/useSettingsStore';

export default function SettingsScreen() {
  const { goldPrice, fetchSettings, updateGoldPrice } = useSettingsStore();
  
  const [goldPriceInput, setGoldPriceInput] = useState('');
  const [resetModalVisible, setResetModalVisible] = useState(false);
  const [goldModalVisible, setGoldModalVisible] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  
  // Generic Info Dialog State
  const [infoDialog, setInfoDialog] = useState({
    visible: false,
    title: '',
    description: '',
    type: 'info' as 'info' | 'success' | 'warning',
  });

  const showInfo = (title: string, description: string, type: 'info' | 'success' | 'warning' = 'info') => {
    setInfoDialog({ visible: true, title, description, type });
  };
  
  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    setGoldPriceInput(goldPrice.toString());
  }, [goldPrice]);

  const handleUpdateGoldPrice = async () => {
    const price = parseFloat(goldPriceInput.replace(/[^0-9.]/g, ''));
    if (isNaN(price) || price < 0) {
      showInfo('Lỗi', 'Vui lòng nhập giá vàng hợp lệ', 'warning');
      return;
    }
    
    try {
      await updateGoldPrice(price);
      setGoldModalVisible(false);
      showInfo('Thành công', 'Đã cập nhật giá vàng mới nhất', 'success');
    } catch (error) {
      showInfo('Lỗi', 'Không thể kết nối với cơ sở dữ liệu', 'warning');
    }
  };

  const handleResetData = () => {
    setResetModalVisible(true);
  };

  const confirmResetData = async () => {
    try {
      const db = await getDb();
      await db.execAsync('DELETE FROM transactions');
      await db.execAsync('DELETE FROM budgets');
      await db.execAsync('DELETE FROM categories');
      await seedData();
      setResetModalVisible(false);
      showInfo('Thành công', 'Toàn bộ dữ liệu đã được làm mới', 'success');
    } catch (error) {
      showInfo('Lỗi', 'Không thể xóa dữ liệu vào lúc này', 'warning');
    }
  };

  const QuickTile = ({ icon: Icon, title, color, onPress }: any) => (
    <TouchableOpacity 
      onPress={onPress || (() => showInfo('Sắp ra mắt', `Tính năng ${title} đang được hoàn thiện và sẽ sớm ra mắt bạn!`))}
      className="w-[31%] mb-4"
      activeOpacity={0.7}
    >
      <GlassCard intensity={30} className="items-center py-4 px-2" borderRadius={20}>
        <View className="w-10 h-10 rounded-2xl items-center justify-center mb-2" style={{ backgroundColor: color + '15' }}>
          <Icon size={20} color={color} />
        </View>
        <Text className="text-white/80 text-[10px] font-bold text-center" numberOfLines={1}>{title}</Text>
      </GlassCard>
    </TouchableOpacity>
  );

  const ListItem = ({ icon: Icon, title, subtitle, color, onPress, rightElement }: any) => (
    <TouchableOpacity 
      onPress={onPress || (() => {})}
      className="flex-row items-center justify-between p-4 mb-3"
      activeOpacity={0.7}
      disabled={!onPress && !rightElement}
    >
      <View className="flex-row items-center flex-1">
        <View className="w-10 h-10 rounded-xl items-center justify-center mr-4" style={{ backgroundColor: color + '10' }}>
          <Icon size={20} color={color} />
        </View>
        <View>
          <Text className="text-white text-sm font-bold">{title}</Text>
          {subtitle && <Text className="text-white/30 text-[9px] font-medium uppercase tracking-widest mt-0.5">{subtitle}</Text>}
        </View>
      </View>
      {rightElement || <ChevronRight size={16} color="rgba(255,255,255,0.2)" />}
    </TouchableOpacity>
  );

  return (
    <ImageBackground 
      source={require('@/assets/images/wally_bg.jpg')} 
      className="flex-1"
      resizeMode="cover"
    >
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 120 }}>
        <View className="px-6 pt-[60px] mb-8">
          <Text className="text-white text-3xl font-black tracking-tight">Trung tâm</Text>
          <Text className="text-white/40 text-xs font-bold uppercase tracking-[4px]">Hệ thống & Tùy chỉnh</Text>
        </View>
        
        <View className="px-6">
          {/* Quick Actions Grid */}
          <View className="flex-row flex-wrap justify-between mb-8">
            <QuickTile icon={TrendingUp} title="Tỷ giá" color="#EAB308" onPress={() => setGoldModalVisible(true)} />
            <QuickTile icon={FileText} title="Xuất File" color="#5B7FFF" />
            <QuickTile icon={Cloud} title="Sao lưu" color="#10B981" />
            <QuickTile icon={Palette} title="Giao diện" color="#F59E0B" />
            <QuickTile icon={Shield} title="Mã PIN" color="#EF4444" />
            <QuickTile icon={Bell} title="Báo thức" color="#8B5CF6" />
          </View>

          {/* Detailed Settings List */}
          <View className="flex-row items-center gap-2 mb-4 ml-1">
            <View className="w-1.5 h-1.5 rounded-full bg-purple-400/40" />
            <Text className="text-white/40 text-[10px] font-black tracking-widest uppercase">Nâng cao</Text>
          </View>

          <GlassCard className="mb-8 p-1" intensity={30} borderRadius={24}>
            <ListItem 
              icon={Bell} 
              title="Thông báo hệ thống" 
              subtitle="Nhắc nhở ghi chép hàng ngày"
              color="#5B7FFF"
              rightElement={
                <Switch 
                  value={notificationsEnabled} 
                  onValueChange={setNotificationsEnabled}
                  trackColor={{ false: '#334155', true: '#5B7FFF' }} 
                  thumbColor="#fff" 
                />
              }
            />
            <View className="h-[1px] bg-white/5 mx-4" />
            <ListItem 
              icon={Database} 
              title="Quản lý dữ liệu" 
              subtitle="Dung lượng hiện tại: 2.4 MB"
              color="#10B981"
            />
            <View className="h-[1px] bg-white/5 mx-4" />
            <ListItem 
              icon={Share2} 
              title="Chia sẻ ứng dụng" 
              subtitle="Mời bạn bè sử dụng Wally"
              color="#EC4899"
              onPress={() => showInfo('Chia sẻ', 'Cảm ơn bạn đã tin tưởng và chia sẻ Wally với mọi người!', 'success')}
            />
          </GlassCard>

          {/* Danger Zone */}
          <GlassCard className="mb-8 p-1 border-red-500/10" intensity={20} borderRadius={24}>
            <ListItem 
              icon={Trash2} 
              title="Xóa toàn bộ dữ liệu" 
              subtitle="Hành động không thể hoàn tác"
              color="#EF4444"
              onPress={handleResetData}
            />
            <View className="h-[1px] bg-white/5 mx-4" />
            <ListItem 
              icon={Info} 
              title="Phiên bản phần mềm" 
              subtitle="Build v1.2.0-stable"
              color="rgba(255,255,255,0.4)"
              rightElement={<Text className="text-white/20 text-[10px] font-bold">LATEST</Text>}
            />
          </GlassCard>
        </View>
      </ScrollView>

      {/* Gold Price Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={goldModalVisible}
        onRequestClose={() => setGoldModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/80 px-6">
          <View className="w-full p-6 bg-[#1A1A1A] rounded-3xl border border-white/10">
            <View className="flex-row justify-between items-center mb-6">
              <View>
                <Text className="text-white text-xl font-black">Thị giá vàng</Text>
                <Text className="text-white/40 text-[10px] font-bold uppercase tracking-widest mt-1">Đơn vị: VND / Chỉ</Text>
              </View>
              <TouchableOpacity onPress={() => setGoldModalVisible(false)} className="p-2 bg-white/5 rounded-full">
                <X size={20} color="white" />
              </TouchableOpacity>
            </View>

            <View className="mb-8 items-center">
              <TextInput
                className="text-white text-4xl font-black py-4 border-b border-white/20 text-center w-full"
                value={goldPriceInput ? goldPriceInput.toString().replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",") : ""}
                onChangeText={(text) => setGoldPriceInput(text.replace(/\D/g, ""))}
                placeholder="0"
                placeholderTextColor="rgba(255,255,255,0.1)"
                keyboardType="numeric"
                autoFocus={true}
              />
            </View>

            <Button
              title="Xác nhận cập nhật"
              onPress={handleUpdateGoldPrice}
              className="bg-yellow-500 rounded-2xl py-4"
            />
          </View>
        </View>
      </Modal>

      {/* REPO DIALOGS */}
      <Dialog
        visible={infoDialog.visible}
        onClose={() => setInfoDialog({ ...infoDialog, visible: false })}
        onConfirm={() => setInfoDialog({ ...infoDialog, visible: false })}
        title={infoDialog.title}
        description={infoDialog.description}
        confirmLabel="Đã hiểu"
        hideCancel={true}
        isDanger={infoDialog.type === 'warning'}
        icon={infoDialog.type === 'success' ? CheckCircle2 : infoDialog.type === 'warning' ? AlertCircle : Info}
      />

      <Dialog
        visible={resetModalVisible}
        onClose={() => setResetModalVisible(false)}
        onConfirm={confirmResetData}
        title="Xóa toàn bộ dữ liệu?"
        description="Tất cả giao dịch và cài đặt sẽ bị xóa vĩnh viễn. Bạn có chắc chắn không? Hành động này không thể hoàn tác."
        confirmLabel="Xác nhận xóa"
      />
    </ImageBackground>
  );
}

