import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, ScrollView, Dimensions, RefreshControl, TouchableOpacity, ImageBackground } from 'react-native';
import { useTransactionStore } from '@/store/useTransactionStore';
import { useCategoryStore } from '@/store/useCategoryStore';
import { GlassCard } from '@/components/ui/GlassCard';
import { format } from 'date-fns';
import { PieChart } from 'react-native-chart-kit';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';

const screenWidth = Dimensions.get('window').width;

export default function ReportsScreen() {
  const { transactions, fetchTransactions, isLoading } = useTransactionStore();
  const { categories, fetchCategories } = useCategoryStore();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const monthString = format(currentDate, 'yyyy-MM');
  const monthDisplay = format(currentDate, 'MM/yyyy');
  
  useEffect(() => {
    fetchTransactions(monthString);
    fetchCategories();
  }, [monthString]);
  
  const chartData = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const categoryTotals: Record<string, number> = {};
    
    expenses.forEach(t => {
      const catId = t.categoryId || 'unknown';
      categoryTotals[catId] = (categoryTotals[catId] || 0) + t.amount;
    });
    
    return Object.entries(categoryTotals).map(([catId, total]) => {
      const category = categories.find(c => c.id === catId);
      return {
        name: category?.name || 'Khác',
        amount: total,
        color: category?.color || '#eee',
        legendFontColor: 'rgba(255,255,255,0.6)',
        legendFontSize: 10,
      };
    }).sort((a, b) => b.amount - a.amount);
  }, [transactions, categories]);
  
  const totalExpense = chartData.reduce((sum, item) => sum + item.amount, 0);
  
  const changeMonth = (offset: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + offset);
    setCurrentDate(newDate);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  return (
    <ImageBackground 
      source={require('@/assets/images/wally_bg.jpg')} 
      className="flex-1"
      resizeMode="cover"
    >
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 120 }}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={() => fetchTransactions(monthString)} tintColor="#fff" />}
      >
        <View className="px-5 pt-[60px] mb-8">
          <Text className="text-white text-3xl font-black tracking-tight">Báo cáo</Text>
        </View>

        <View className="px-5 mb-8">
          <GlassCard className="p-1" intensity={30}>
            <View className="flex-row items-center justify-between px-2">
              <TouchableOpacity onPress={() => changeMonth(-1)} className="p-2">
                <ChevronLeft size={24} color="white" />
              </TouchableOpacity>
              <Text className="text-white text-lg font-bold">Tháng {monthDisplay}</Text>
              <TouchableOpacity onPress={() => changeMonth(1)} className="p-2">
                <ChevronRight size={24} color="white" />
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
        
        {chartData.length > 0 ? (
          <View className="px-5">
            <GlassCard className="mb-8" intensity={40}>
              <View className="items-center">
                <Text className="text-white/40 text-[10px] font-black uppercase tracking-[3px] mb-6">Phân bổ chi tiêu</Text>
                <PieChart
                  data={chartData}
                  width={screenWidth - 80}
                  height={220}
                  chartConfig={{
                    color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                  }}
                  accessor="amount"
                  backgroundColor="transparent"
                  paddingLeft="15"
                  absolute
                />
                <View className="mt-6 pt-6 border-t border-white/5 w-full items-center">
                  <Text className="text-white/30 text-[9px] font-bold uppercase tracking-widest mb-1">Tổng chi tiêu</Text>
                  <Text className="text-red-400 text-3xl font-black">{formatCurrency(totalExpense)}</Text>
                </View>
              </View>
            </GlassCard>
            
            <View className="flex-row items-center gap-2 mb-6">
              <View className="w-1.5 h-1.5 rounded-full bg-white/40" />
              <Text className="text-white/40 text-[10px] font-black tracking-widest uppercase">Chi tiết danh mục</Text>
            </View>

            {chartData.map((item, index) => (
              <GlassCard key={index} className="mb-4 p-0" intensity={20}>
                <View className="flex-row justify-between items-center p-4">
                  <View className="flex-row items-center gap-3">
                    <View className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <Text className="text-white text-base font-bold">{item.name}</Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-white text-base font-black">{formatCurrency(item.amount)}</Text>
                    <Text className="text-white/30 text-[10px] font-bold">
                      {((item.amount / totalExpense) * 100).toFixed(1)}%
                    </Text>
                  </View>
                </View>
              </GlassCard>
            ))}
          </View>
        ) : (
          <View className="items-center justify-center py-20">
            <Text className="text-white/20 text-sm font-black uppercase tracking-widest">Không có dữ liệu chi tiêu</Text>
          </View>
        )}
      </ScrollView>
    </ImageBackground>
  );
}

