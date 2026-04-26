import React, { useEffect, useMemo } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, ImageBackground } from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTransactionStore } from '@/store/useTransactionStore';
import { useCategoryStore } from '@/store/useCategoryStore';
import { useAccountStore } from '@/store/useAccountStore';
import { GlassCard } from '@/components/ui/GlassCard';
import { format } from 'date-fns';
import { Wallet } from 'lucide-react-native';
import { getIcon } from '@/utils/icons';

export default function DashboardScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  
  const { transactions, fetchTransactions, isLoading: loadingTransactions } = useTransactionStore();
  const { fetchCategories, getCategoryById } = useCategoryStore();
  const { accounts, fetchAccounts, isLoading: loadingAccounts } = useAccountStore();
  
  const currentMonth = format(new Date(), 'yyyy-MM');
  
  const loadData = async () => {
    await Promise.all([
      fetchTransactions(currentMonth),
      fetchCategories(),
      fetchAccounts()
    ]);
  };
  
  useEffect(() => {
    loadData();
  }, []);
  
  const stats = useMemo(() => {
    const totalAssets = accounts.reduce((sum, acc) => sum + acc.currentBalance, 0);
    const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    return { income, expense, totalAssets };
  }, [transactions, accounts]);
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  return (
    <ImageBackground 
      source={require('@/assets/images/background.png')} 
      className="flex-1"
    >
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ padding: 20, paddingTop: 60, paddingBottom: 120 }}
        refreshControl={
          <RefreshControl refreshing={loadingTransactions || loadingAccounts} onRefresh={loadData} tintColor="#fff" />
        }
      >
        <View className="mb-10 mt-4">
          <Text className="text-white text-[44px] font-black tracking-tight">Wally</Text>
        </View>
        
        <View className="flex-row justify-between items-center mb-4 px-1">
          <View className="flex-row items-center gap-2">
            <View className="w-1.5 h-1.5 rounded-full bg-white/40" />
            <Text className="text-white/40 text-[10px] font-extrabold tracking-widest uppercase">Overview</Text>
          </View>
          <Text className="text-white/40 text-[10px] font-bold uppercase">{format(new Date(), 'MMM dd • HH:mm')}</Text>
        </View>

        <GlassCard className="mb-10" intensity={60}>
          <View className="items-center py-4">
            <View className="flex-row items-center gap-2 mb-2">
              <View className="w-10 h-10 rounded-full bg-blue-500/10 items-center justify-center">
                <Wallet size={20} color="#5B7FFF" />
              </View>
            </View>
            <Text className="text-white/40 text-[10px] font-black uppercase tracking-[3px] mb-2">Total Assets</Text>
            <Text className="text-white text-5xl font-black mb-6">
              {formatCurrency(stats.totalAssets)}
            </Text>
            
            <View className="flex-row w-full justify-around pt-6 border-t border-white/5">
              <View className="items-center">
                <Text className="text-green-400 text-lg font-black">{formatCurrency(stats.income)}</Text>
                <Text className="text-white/30 text-[9px] font-bold uppercase tracking-widest mt-1">Income</Text>
              </View>
              <View className="w-[1px] h-10 bg-white/5" />
              <View className="items-center">
                <Text className="text-red-400 text-lg font-black">{formatCurrency(stats.expense)}</Text>
                <Text className="text-white/30 text-[9px] font-bold uppercase tracking-widest mt-1">Expense</Text>
              </View>
            </View>
          </View>
        </GlassCard>

        <View className="flex-row justify-between items-center mb-6">
          <View className="flex-row items-center gap-2">
            <View className="w-1.5 h-1.5 rounded-full bg-white/40" />
            <Text className="text-white/40 text-[10px] font-black tracking-widest uppercase">Accounts</Text>
          </View>
          <TouchableOpacity>
            <Text className="text-[#5B7FFF] text-[10px] font-black uppercase tracking-wider">Manage</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5 px-5 mb-10">
          {accounts.map(acc => (
            <GlassCard key={acc.id} className="w-44 mr-4 p-0" intensity={40}>
              <View className="items-center py-2">
                <View className="w-12 h-12 rounded-2xl items-center justify-center mb-3" style={{ backgroundColor: acc.color + '10' }}>
                  {getIcon(acc.icon, 24, acc.color)}
                </View>
                <Text className="text-white text-sm font-black mb-1 uppercase" numberOfLines={1}>{acc.name}</Text>
                <Text className="text-white/40 text-[10px] font-bold uppercase tracking-widest">{formatCurrency(acc.currentBalance)}</Text>
              </View>
            </GlassCard>
          ))}
        </ScrollView>
        
        <View className="flex-row justify-between items-center mb-6">
          <View className="flex-row items-center gap-2">
            <View className="w-1.5 h-1.5 rounded-full bg-white/40" />
            <Text className="text-white/40 text-[10px] font-black tracking-widest uppercase">Recent Activity</Text>
          </View>
          <TouchableOpacity>
            <Text className="text-[#5B7FFF] text-[10px] font-black uppercase tracking-wider">View All</Text>
          </TouchableOpacity>
        </View>
        
        {transactions.length === 0 ? (
          <View className="items-center justify-center py-20">
            <Text className="text-white/10 text-sm font-black uppercase tracking-widest">No transactions yet</Text>
          </View>
        ) : (
          transactions.slice(0, 5).map(t => {
            const category = getCategoryById(t.categoryId || '');
            const account = accounts.find(a => a.id === t.accountId);
            return (
              <GlassCard key={t.id} className="mb-6 p-0" intensity={30}>
                <View className="p-0">
                  {/* Card Header */}
                  <View className="flex-row justify-between items-center mb-6 opacity-40">
                    <View className="flex-row items-center gap-2">
                      <View className="w-1.5 h-1.5 rounded-full bg-white" />
                      <Text className="text-white text-[9px] font-black uppercase tracking-widest">
                        {category?.name || 'Category'}
                      </Text>
                    </View>
                    <Text className="text-white text-[9px] font-black uppercase tracking-widest">
                      {format(new Date(t.date), 'MMM dd • HH:mm')}
                    </Text>
                  </View>

                  {/* Card Body - Match Style */}
                  <View className="flex-row items-center justify-between mb-8 px-2">
                    <View className="items-center flex-1">
                      <View className="w-14 h-14 rounded-2xl items-center justify-center bg-white/5 border border-white/5 mb-3">
                        {getIcon(category?.icon || 'HelpCircle', 28, category?.color || '#fff')}
                      </View>
                      <Text className="text-white text-[11px] font-black uppercase tracking-widest text-center" numberOfLines={1}>
                        {category?.name}
                      </Text>
                    </View>

                    <View className="w-12 h-12 rounded-full bg-black/40 border border-white/10 items-center justify-center mx-4">
                      <Text className="text-white/80 text-[10px] font-black italic">VS</Text>
                    </View>

                    <View className="items-center flex-1">
                      <View className="w-14 h-14 items-center justify-center mb-3">
                        <Text className={`text-xl font-black ${t.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                          {t.type === 'income' ? '+' : '-'}{t.amount > 999999 ? 'MLN' : ''}
                        </Text>
                      </View>
                      <Text className={`text-[12px] font-black uppercase tracking-widest ${t.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                        {formatCurrency(t.amount).replace('₫', '')}
                      </Text>
                    </View>
                  </View>

                  {/* Card Footer */}
                  <View className="pt-4 border-t border-white/5 flex-row items-center">
                    <Text className="text-white/20 text-[10px] mr-2">🏟️</Text>
                    <Text className="text-white/20 text-[9px] font-black uppercase tracking-[2px]">
                      {account?.name || 'Account'}
                    </Text>
                  </View>
                </View>
              </GlassCard>
            );
          })
        )}
      </ScrollView>
    </ImageBackground>
  );
}
