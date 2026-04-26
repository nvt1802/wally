import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, Alert, Switch, ImageBackground } from 'react-native';
import { useBudgetStore } from '@/store/useBudgetStore';
import { getDb } from '@/db/client';
import { seedData } from '@/db/seeds';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { format } from 'date-fns';
import { Bell, Shield, Trash2, Info, ChevronRight, Wallet, TrendingUp } from 'lucide-react-native';
import { useSettingsStore } from '@/store/useSettingsStore';

export default function SettingsScreen() {
  const { currentBudget, fetchBudget, saveBudget } = useBudgetStore();
  const { goldPrice, fetchSettings, updateGoldPrice } = useSettingsStore();
  
  const [budgetAmount, setBudgetAmount] = useState('');
  const [goldPriceInput, setGoldPriceInput] = useState('');
  
  const currentMonth = format(new Date(), 'yyyy-MM');
  
  useEffect(() => {
    fetchBudget(currentMonth);
    fetchSettings();
  }, []);
  
  useEffect(() => {
    if (currentBudget) {
      setBudgetAmount(currentBudget.amount.toString());
    }
  }, [currentBudget]);

  useEffect(() => {
    setGoldPriceInput(goldPrice.toString());
  }, [goldPrice]);
  
  const handleSaveBudget = async () => {
    if (!budgetAmount || isNaN(Number(budgetAmount)) || Number(budgetAmount) <= 0) {
      Alert.alert('Lỗi', 'Vui lòng nhập số tiền hợp lệ');
      return;
    }
    
    try {
      await saveBudget(currentMonth, Number(budgetAmount));
      Alert.alert('Thành công', 'Đã cập nhật ngân sách tháng này');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể lưu ngân sách');
    }
  };

  const handleUpdateGoldPrice = async () => {
    const price = parseFloat(goldPriceInput.replace(/[^0-9.]/g, ''));
    if (isNaN(price) || price < 0) {
      Alert.alert('Lỗi', 'Vui lòng nhập giá vàng hợp lệ');
      return;
    }
    
    try {
      await updateGoldPrice(price);
      Alert.alert('Thành công', 'Đã cập nhật giá vàng');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật giá vàng');
    }
  };
  
  const handleResetData = () => {
    Alert.alert(
      'Xóa toàn bộ dữ liệu',
      'Tất cả giao dịch và cài đặt sẽ bị xóa vĩnh viễn. Bạn có chắc chắn không?',
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Xóa tất cả', 
          style: 'destructive',
          onPress: async () => {
            try {
              const db = await getDb();
              await db.execAsync('DELETE FROM transactions');
              await db.execAsync('DELETE FROM budgets');
              await db.execAsync('DELETE FROM categories');
              await seedData();
              Alert.alert('Thành công', 'Dữ liệu đã được reset');
            } catch (error) {
              Alert.alert('Lỗi', 'Không thể xóa dữ liệu');
            }
          }
        }
      ]
    );
  };

  return (
    <ImageBackground source={require('@/assets/images/background.png')} className="flex-1">
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 120 }}>
        <View className="px-5 pt-[60px] mb-8">
          <Text className="text-white text-3xl font-black tracking-tight">Cài đặt</Text>
        </View>
        
        <View className="px-5">
          <View className="flex-row items-center gap-2 mb-4 ml-1">
            <View className="w-1.5 h-1.5 rounded-full bg-blue-400/40" />
            <Text className="text-white/40 text-[10px] font-black tracking-widest uppercase">Tài chính</Text>
          </View>
          
          <GlassCard className="mb-8" intensity={40}>
            <View className="flex-row items-center gap-3 mb-4">
              <View className="w-10 h-10 rounded-full bg-blue-500/10 items-center justify-center">
                <Wallet size={20} color="#5B7FFF" />
              </View>
              <Text className="text-white text-base font-bold">Ngân sách tháng này</Text>
            </View>
            <View className="flex-row items-center gap-4">
              <TextInput
                className="flex-1 text-white text-2xl font-black py-2 border-b border-white/10"
                value={budgetAmount}
                onChangeText={setBudgetAmount}
                placeholder="0"
                placeholderTextColor="rgba(255,255,255,0.2)"
                keyboardType="numeric"
              />
              <Button title="Lưu" onPress={handleSaveBudget} variant="ghost" className="px-6" />
            </View>
          </GlassCard>
          
          <View className="flex-row items-center gap-2 mb-4 ml-1">
            <View className="w-1.5 h-1.5 rounded-full bg-yellow-400/40" />
            <Text className="text-white/40 text-[10px] font-black tracking-widest uppercase">Tỷ giá tài sản</Text>
          </View>

          <GlassCard className="mb-8" intensity={40}>
            <View className="flex-row items-center gap-3 mb-4">
              <View className="w-10 h-10 rounded-full bg-yellow-500/10 items-center justify-center">
                <TrendingUp size={20} color="#EAB308" />
              </View>
              <Text className="text-white text-base font-bold">Giá vàng (VND/chỉ)</Text>
            </View>
            <View className="flex-row items-center gap-4">
              <TextInput
                className="flex-1 text-white text-2xl font-black py-2 border-b border-white/10"
                value={goldPriceInput}
                onChangeText={setGoldPriceInput}
                placeholder="0"
                placeholderTextColor="rgba(255,255,255,0.2)"
                keyboardType="numeric"
              />
              <Button title="Cập nhật" onPress={handleUpdateGoldPrice} variant="ghost" className="px-6" />
            </View>
          </GlassCard>

          <View className="flex-row items-center gap-2 mb-4 ml-1">
            <View className="w-1.5 h-1.5 rounded-full bg-purple-400/40" />
            <Text className="text-white/40 text-[10px] font-black tracking-widest uppercase">Ứng dụng</Text>
          </View>
          
          <GlassCard className="mb-8 p-0" intensity={30}>
            <TouchableOpacity className="flex-row justify-between items-center p-5 border-b border-white/5">
              <View className="flex-row items-center gap-3">
                <Bell size={20} color="rgba(255,255,255,0.4)" />
                <Text className="text-white text-base font-bold">Thông báo</Text>
              </View>
              <Switch 
                value={true} 
                trackColor={{ false: '#334155', true: '#5B7FFF' }}
                thumbColor="#fff"
              />
            </TouchableOpacity>
            
            <TouchableOpacity className="flex-row justify-between items-center p-5">
              <View className="flex-row items-center gap-3">
                <Shield size={20} color="rgba(255,255,255,0.4)" />
                <Text className="text-white text-base font-bold">Bảo mật & PIN</Text>
              </View>
              <ChevronRight size={20} color="rgba(255,255,255,0.2)" />
            </TouchableOpacity>
          </GlassCard>
          
          <View className="flex-row items-center gap-2 mb-4 ml-1">
            <View className="w-1.5 h-1.5 rounded-full bg-red-400/40" />
            <Text className="text-white/40 text-[10px] font-black tracking-widest uppercase">Hệ thống</Text>
          </View>
          
          <GlassCard className="mb-8 p-0" intensity={20}>
            <TouchableOpacity className="flex-row justify-between items-center p-5 border-b border-white/5" onPress={handleResetData}>
              <View className="flex-row items-center gap-3">
                <Trash2 size={20} color="#EF4444" />
                <Text className="text-red-400 text-base font-bold">Xóa toàn bộ dữ liệu</Text>
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity className="flex-row justify-between items-center p-5">
              <View className="flex-row items-center gap-3">
                <Info size={20} color="rgba(255,255,255,0.4)" />
                <Text className="text-white text-base font-bold">Về Wally</Text>
              </View>
              <Text className="text-white/20 text-xs font-bold uppercase tracking-widest">v1.0.0</Text>
            </TouchableOpacity>
          </GlassCard>
        </View>
      </ScrollView>
    </ImageBackground>
  );
}

