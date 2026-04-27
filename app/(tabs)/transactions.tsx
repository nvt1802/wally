import { BottomSheet } from "@/components/ui/BottomSheet";
import { Dialog } from "@/components/ui/Dialog";
import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, RefreshControl, ImageBackground, Modal, TextInput, Platform, ScrollView } from 'react-native';
import { useTransactionStore } from '@/store/useTransactionStore';
import { useCategoryStore } from '@/store/useCategoryStore';
import { useAccountStore } from '@/store/useAccountStore';
import { useToastStore } from '@/store/useToastStore';
import { GlassCard } from '@/components/ui/GlassCard';
import { format } from 'date-fns';
import { Trash2, ChevronLeft, ChevronRight, Plus, X, Calendar as CalendarIcon, ChevronDown, ArrowLeftRight, TrendingUp, TrendingDown } from 'lucide-react-native';
import { Transaction } from '@/types';
import { getIcon } from '@/utils/icons';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/Button';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';

const transactionSchema = z.object({
  type: z.enum(['income', 'expense', 'transfer']),
  amount: z.string().refine(val => !isNaN(Number(val)) && Number(val) > 0, {
    message: 'Số tiền phải lớn hơn 0',
  }),
  accountId: z.string().min(1, 'Vui lòng chọn tài khoản'),
  toAccountId: z.string().optional(),
  categoryId: z.string().optional(),
  note: z.string().optional(),
  date: z.string().min(1),
});

type TransactionFormData = z.infer<typeof transactionSchema>;

export default function TransactionsScreen() {
  const { transactions, fetchTransactions, addTransaction, deleteTransaction, isLoading } = useTransactionStore();
  const { categories, fetchCategories, getCategoryById } = useCategoryStore();
  const { accounts, fetchAccounts, getAccountById } = useAccountStore();
  const { showToast } = useToastStore();
  const router = useRouter();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [modalVisible, setModalVisible] = useState(false);
  const [transactionType, setTransactionType] = useState<'expense' | 'income' | 'transfer'>('expense');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<string | null>(null);
  
  const monthString = format(currentDate, 'yyyy-MM');
  const monthDisplay = format(currentDate, 'MM/yyyy');
  
  const loadData = () => {
    fetchTransactions(monthString);
    fetchAccounts();
    fetchCategories();
  };
  
  useEffect(() => {
    loadData();
  }, [monthString]);
  
  const stats = useMemo(() => {
    const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    return { income, expense };
  }, [transactions]);
  
  const changeMonth = (offset: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + offset);
    setCurrentDate(newDate);
  };
  
  const handleDelete = (id: string) => {
    setTransactionToDelete(id);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!transactionToDelete) return;
    try {
      await deleteTransaction(transactionToDelete);
      showToast('Đã xóa giao dịch');
      setDeleteModalVisible(false);
      setTransactionToDelete(null);
    } catch (error) {
      showToast('Lỗi khi xóa giao dịch', 'error');
    }
  };
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  // Form handling
  const { control, handleSubmit, setValue, reset, watch, formState: { errors } } = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: 'expense',
      amount: '',
      accountId: '',
      categoryId: '',
      note: '',
      date: new Date().toISOString(),
    }
  });

  const currentAccountId = watch('accountId');
  const filteredCategories = categories.filter(c => c.type === (transactionType === 'transfer' ? 'expense' : transactionType));

  const onSubmit = async (data: TransactionFormData) => {
    try {
      if (data.type !== 'transfer' && !data.categoryId) {
        showToast('Vui lòng chọn danh mục', 'error');
        return;
      }

      await addTransaction({
        type: data.type,
        amount: Number(data.amount),
        accountId: data.accountId,
        toAccountId: data.toAccountId,
        categoryId: data.categoryId,
        note: data.note || '',
        date: data.date,
      });
      
      showToast('Đã thêm giao dịch mới');
      setModalVisible(false);
      reset();
      loadData();
    } catch (error) {
      showToast('Lỗi khi thêm giao dịch', 'error');
    }
  };

  const renderItem = ({ item, index, isLast }: { item: Transaction, index: number, isLast: boolean }) => {
    const category = item.categoryId ? getCategoryById(item.categoryId) : null;
    const account = getAccountById(item.accountId);
    const toAccount = item.toAccountId ? getAccountById(item.toAccountId) : null;
    
    return (
      <TouchableOpacity 
        key={item.id} 
        onPress={() => {/* Edit logic if needed */}}
        activeOpacity={0.7}
        className={`flex-row items-center p-3 ${!isLast ? 'border-b border-white/5' : ''}`}
      >
        <View className="w-10 h-10 rounded-xl items-center justify-center mr-3" style={{ backgroundColor: (category?.color || '#5B7FFF') + '15' }}>
          {item.type === 'transfer' 
            ? <ArrowLeftRight size={20} color="#3498DB" />
            : getIcon(category?.icon || 'HelpCircle', 20, category?.color || '#fff')}
        </View>
        
        <View className="flex-1">
          <Text className="text-white text-[13px] font-bold mb-0.5" numberOfLines={1}>
            {item.note || (item.type === 'transfer' ? 'Chuyển tiền' : category?.name)}
          </Text>
          <Text className="text-white/30 text-[9px] font-medium">
            {item.type === 'transfer' 
              ? `${account?.name} → ${toAccount?.name}`
              : account?.name} • {format(new Date(item.date), 'HH:mm')}
          </Text>
        </View>
        
        <View className="items-end mr-3">
          <Text className={`text-[14px] font-black ${item.type === 'income' ? 'text-green-400' : item.type === 'expense' ? 'text-red-400' : 'text-blue-400'}`}>
            {item.type === 'income' ? '+' : item.type === 'expense' ? '-' : ''}{formatCurrency(item.amount).replace('₫', '')}
          </Text>
          <Text className="text-white/20 text-[8px] font-black uppercase tracking-wider">VND</Text>
        </View>

        <TouchableOpacity onPress={() => handleDelete(item.id)} className="p-1">
          <Trash2 size={12} color="rgba(255,255,255,0.15)" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  // Grouping transactions by date for better organization
  const groupedTransactions = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};
    transactions.forEach(t => {
      const dateKey = format(new Date(t.date), 'yyyy-MM-dd');
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(t);
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [transactions]);

  return (
    <ImageBackground 
      source={require('@/assets/images/wally_bg.jpg')} 
      className="flex-1"
      resizeMode="cover"
    >
      <View className="flex-1 px-5 pt-[60px]">
        {/* Header without Plus button */}
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-white text-3xl font-black tracking-tight">Ghi chép</Text>
          <View className="flex-row items-center gap-3">
             <Text className="text-white/20 text-[10px] font-black uppercase tracking-widest">Tháng {monthDisplay}</Text>
          </View>
        </View>
        
        {/* Month Selector & Summary */}
        <View className="mb-4">
          <GlassCard className="p-2 mb-3" intensity={30} borderRadius={20}>
            <View className="flex-row items-center justify-between">
              <TouchableOpacity onPress={() => changeMonth(-1)} className="p-1.5 bg-white/5 rounded-full">
                <ChevronLeft size={18} color="white" />
              </TouchableOpacity>
              <View className="flex-row items-center gap-4">
                <View className="items-center">
                  <Text className="text-green-400 text-[13px] font-black">{formatCurrency(stats.income)}</Text>
                  <Text className="text-green-400/30 text-[7px] font-black uppercase">Thu</Text>
                </View>
                <View className="w-[1px] h-4 bg-white/10" />
                <View className="items-center">
                  <Text className="text-red-400 text-[13px] font-black">{formatCurrency(stats.expense)}</Text>
                  <Text className="text-red-400/30 text-[7px] font-black uppercase">Chi</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => changeMonth(1)} className="p-1.5 bg-white/5 rounded-full">
                <ChevronRight size={18} color="white" />
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>

        {/* PERSISTENT QUICK ENTRY SECTION */}
        <View className="mb-6">
          <GlassCard className="p-4" intensity={50} borderRadius={28}>
            <View className="flex-row items-center gap-3 mb-4">
              <View className="flex-1">
                <Text className="text-white/40 text-[9px] font-black uppercase tracking-widest mb-1 ml-1">Số tiền nhanh (VND)</Text>
                <Controller
                  control={control}
                  name="amount"
                  render={({ field: { onChange, value } }) => {
                    // Format value for display (add commas)
                    const displayValue = value ? value.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",") : "";
                    
                    const handleTextChange = (text: string) => {
                      // Remove all non-digits for storage
                      const numericValue = text.replace(/\D/g, "");
                      onChange(numericValue);
                    };

                    return (
                      <TextInput
                        className="text-white text-2xl font-black p-0"
                        placeholder="0"
                        placeholderTextColor="rgba(255,255,255,0.1)"
                        keyboardType="numeric"
                        value={displayValue}
                        onChangeText={handleTextChange}
                      />
                    );
                  }}
                />
              </View>
              <TouchableOpacity 
                onPress={handleSubmit(onSubmit)}
                className="w-12 h-12 rounded-2xl bg-blue-500 items-center justify-center shadow-lg shadow-blue-500/50"
              >
                <Plus size={24} color="white" />
              </TouchableOpacity>
            </View>

            <View className="flex-row gap-2 mb-4">
              {(['expense', 'income'] as const).map((type) => (
                <TouchableOpacity 
                  key={type}
                  className={`flex-1 py-2 rounded-xl items-center border ${transactionType === type ? (type === 'expense' ? 'bg-red-500/20 border-red-500/50' : 'bg-green-500/20 border-green-500/50') : 'bg-white/5 border-white/5'}`}
                  onPress={() => {
                    setTransactionType(type);
                    setValue('type', type);
                  }}
                >
                  <Text className={`text-[9px] font-black uppercase tracking-widest ${transactionType === type ? (type === 'expense' ? 'text-red-400' : 'text-green-400') : 'text-white/30'}`}>
                    {type === 'expense' ? 'Chi tiêu' : 'Thu nhập'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Select Account */}
            <View className="mb-4">
              <Text className="text-white/40 text-[9px] font-black uppercase tracking-widest mb-2 ml-1">Tài khoản</Text>
              <Controller
                control={control}
                name="accountId"
                render={({ field: { onChange, value } }) => {
                  const consumerAccounts = accounts.filter(acc => !['savings', 'investment', 'asset'].includes(acc.type));
                  return (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-1">
                      {consumerAccounts.map(acc => (
                        <TouchableOpacity
                          key={acc.id}
                          className={`flex-row items-center px-3 py-1.5 rounded-lg border mr-2 ${value === acc.id ? 'border-blue-400 bg-blue-400/10' : 'border-white/5 bg-white/5'}`}
                          onPress={() => onChange(acc.id)}
                        >
                          <View className="w-4 h-4 rounded-full items-center justify-center mr-1.5" style={{ backgroundColor: acc.color + '20' }}>
                            {getIcon(acc.icon, 10, acc.color)}
                          </View>
                          <Text className={`text-[10px] font-bold ${value === acc.id ? 'text-blue-400' : 'text-white/40'}`}>{acc.name}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  );
                }}
              />
            </View>

            {/* Select Category */}
            <View>
              <Text className="text-white/40 text-[9px] font-black uppercase tracking-widest mb-2 ml-1">Danh mục</Text>
              <Controller
                control={control}
                name="categoryId"
                render={({ field: { onChange, value } }) => {
                  // Important: Use transactionType local state for filtering
                  const filteredCategories = categories.filter(c => c.type === (transactionType === 'transfer' ? 'expense' : transactionType));
                  return (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-1">
                      {filteredCategories.map(cat => (
                        <TouchableOpacity
                          key={cat.id}
                          className={`flex-row items-center px-3 py-1.5 rounded-lg border mr-2 ${value === cat.id ? 'border-blue-400 bg-blue-400/10' : 'border-white/5 bg-white/5'}`}
                          onPress={() => onChange(cat.id)}
                        >
                          <View className="w-5 h-5 rounded-full items-center justify-center mr-1.5" style={{ backgroundColor: (cat.color || '#eee') + '10' }}>
                            {getIcon(cat.icon || 'HelpCircle', 12, value === cat.id ? '#3498DB' : cat.color || '#fff')}
                          </View>
                          <Text className={`text-[10px] font-bold ${value === cat.id ? 'text-blue-400' : 'text-white/40'}`}>{cat.name}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  );
                }}
              />
            </View>
          </GlassCard>
        </View>        
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={loadData} tintColor="#fff" />
          }
        >
          {groupedTransactions.length === 0 ? (
            <View className="items-center justify-center py-20">
              <Text className="text-white/20 text-sm font-black uppercase tracking-widest">Trống</Text>
            </View>
          ) : (
            groupedTransactions.map(([date, items]) => (
              <View key={date} className="mb-6">
                <View className="flex-row items-center gap-2 mb-2 ml-1">
                  <View className="w-1.5 h-1.5 rounded-full bg-white/20" />
                  <Text className="text-white/60 text-[10px] font-black uppercase tracking-[2px]">
                    {format(new Date(date), "'Ngày' dd 'tháng' MM, yyyy")}
                  </Text>
                </View>
                <GlassCard intensity={25} borderRadius={24} className="p-1">
                  {items.map((item, index) => renderItem({ item, index, isLast: index === items.length - 1 }))}
                </GlassCard>
              </View>
            ))
          )}
        </ScrollView>
      </View>

      <BottomSheet
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title="Ghi chép mới"
      >
        <ScrollView 
          showsVerticalScrollIndicator={false} 
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-row bg-white/5 p-1 rounded-2xl mb-6">
            {(['expense', 'income', 'transfer'] as const).map((type) => (
              <TouchableOpacity 
                key={type}
                className={`flex-1 py-3 rounded-xl items-center ${transactionType === type ? (type === 'expense' ? 'bg-red-500' : type === 'income' ? 'bg-green-500' : 'bg-blue-500') : ''}`}
                onPress={() => {
                  setTransactionType(type);
                  setValue('type', type);
                }}
              >
                <Text className={`text-[10px] font-black uppercase tracking-widest ${transactionType === type ? 'text-white' : 'text-white/40'}`}>
                  {type === 'expense' ? 'Chi tiêu' : type === 'income' ? 'Thu nhập' : 'Chuyển'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View className="mb-6">
            <Text className="text-white/40 text-[10px] font-black uppercase tracking-widest mb-2">Số tiền (VND)</Text>
            <Controller
              control={control}
              name="amount"
              render={({ field: { onChange, value } }) => {
                const displayValue = value ? value.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",") : "";
                const handleTextChange = (text: string) => {
                  const numericValue = text.replace(/\D/g, "");
                  onChange(numericValue);
                };
                return (
                  <TextInput
                    className="text-white text-3xl font-black py-2 border-b border-white/10"
                    placeholder="0"
                    placeholderTextColor="rgba(255,255,255,0.1)"
                    keyboardType="numeric"
                    autoFocus={true}
                    value={displayValue}
                    onChangeText={handleTextChange}
                  />
                );
              }}
            />
            {errors.amount && <Text className="text-red-400 text-[10px] mt-1">{errors.amount.message}</Text>}
          </View>

          <View className="mb-6">
            <Text className="text-white/40 text-[10px] font-black uppercase tracking-widest mb-3">Tài khoản</Text>
            <Controller
              control={control}
              name="accountId"
              render={({ field: { onChange, value } }) => {
                const consumerAccounts = accounts.filter(acc => !['savings', 'investment', 'asset'].includes(acc.type));
                
                if (consumerAccounts.length === 0) {
                  return (
                    <TouchableOpacity 
                      onPress={() => { setModalVisible(false); router.push('/accounts' as any); }}
                      className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl items-center"
                    >
                      <Text className="text-red-400 text-xs font-bold text-center">Bạn chưa có tài khoản tiêu dùng (Tiền mặt, Ngân hàng...)</Text>
                      <Text className="text-white/40 text-[10px] mt-1 uppercase font-black">Nhấn để tạo ngay</Text>
                    </TouchableOpacity>
                  );
                }

                return (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-1">
                    {consumerAccounts.map(acc => (
                      <TouchableOpacity
                        key={acc.id}
                        className={`flex-row items-center px-4 py-2 rounded-xl border mr-2 ${value === acc.id ? 'border-blue-400 bg-blue-400/10' : 'border-white/5 bg-white/5'}`}
                        onPress={() => onChange(acc.id)}
                      >
                        <View className="w-5 h-5 rounded-full items-center justify-center mr-2" style={{ backgroundColor: acc.color + '20' }}>
                          {getIcon(acc.icon, 12, acc.color)}
                        </View>
                        <Text className={`text-xs font-bold ${value === acc.id ? 'text-blue-400' : 'text-white/60'}`}>{acc.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                );
              }}
            />
          </View>

          {transactionType === 'transfer' && (
            <View className="mb-6">
              <Text className="text-white/40 text-[10px] font-black uppercase tracking-widest mb-3">Đến tài khoản</Text>
              <Controller
                control={control}
                name="toAccountId"
                render={({ field: { onChange, value } }) => (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-1">
                    {accounts.filter(a => a.id !== currentAccountId && !['savings', 'investment', 'asset'].includes(a.type)).map(acc => (
                      <TouchableOpacity
                        key={acc.id}
                        className={`flex-row items-center px-4 py-2 rounded-xl border mr-2 ${value === acc.id ? 'border-blue-400 bg-blue-400/10' : 'border-white/5 bg-white/5'}`}
                        onPress={() => onChange(acc.id)}
                      >
                        <View className="w-5 h-5 rounded-full items-center justify-center mr-2" style={{ backgroundColor: acc.color + '20' }}>
                          {getIcon(acc.icon, 12, acc.color)}
                        </View>
                        <Text className={`text-xs font-bold ${value === acc.id ? 'text-blue-400' : 'text-white/60'}`}>{acc.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              />
            </View>
          )}

          {transactionType !== 'transfer' && (
            <View className="mb-6">
              <Text className="text-white/40 text-[10px] font-black uppercase tracking-widest mb-3">Danh mục</Text>
              <Controller
                control={control}
                name="categoryId"
                render={({ field: { onChange, value } }) => (
                  <View className="flex-row flex-wrap gap-2">
                    {filteredCategories.map(cat => (
                      <TouchableOpacity
                        key={cat.id}
                        className={`flex-row items-center px-3 py-2 rounded-xl border ${value === cat.id ? 'border-blue-400 bg-blue-400/10' : 'border-white/5 bg-white/5'}`}
                        onPress={() => onChange(cat.id)}
                      >
                        <View className="w-6 h-6 rounded-full items-center justify-center mr-2" style={{ backgroundColor: (cat.color || '#eee') + '20' }}>
                          {getIcon(cat.icon || 'HelpCircle', 14, value === cat.id ? '#3498DB' : cat.color || '#fff')}
                        </View>
                        <Text className={`text-xs ${value === cat.id ? 'text-blue-400 font-bold' : 'text-white'}`}>{cat.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              />
            </View>
          )}

          <View className="mb-6">
            <Text className="text-white/40 text-[10px] font-black uppercase tracking-widest mb-2">Ngày & Ghi chú</Text>
            <View className="flex-row gap-4">
              <Controller
                control={control}
                name="date"
                render={({ field: { value } }) => (
                  <TouchableOpacity 
                    className="flex-1 flex-row items-center justify-between py-3 border-b border-white/10"
                    onPress={() => setShowDatePicker(true)}
                  >
                    <View className="flex-row items-center gap-2">
                      <CalendarIcon size={16} color="rgba(255,255,255,0.2)" />
                      <Text className="text-white text-sm">{format(new Date(value), 'dd/MM/yyyy')}</Text>
                    </View>
                  </TouchableOpacity>
                )}
              />
              <Controller
                control={control}
                name="note"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    className="flex-[1.5] text-white text-sm py-3 border-b border-white/10"
                    placeholder="Ghi chú..."
                    placeholderTextColor="rgba(255,255,255,0.1)"
                    value={value}
                    onChangeText={onChange}
                  />
                )}
              />
            </View>
            
            {showDatePicker && (
              <DateTimePicker
                value={new Date(watch('date'))}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, selectedDate) => {
                  setShowDatePicker(Platform.OS === 'ios');
                  if (selectedDate) {
                    setValue('date', selectedDate.toISOString());
                  }
                }}
              />
            )}
          </View>

          <Button 
            title="Lưu giao dịch" 
            onPress={handleSubmit(onSubmit)} 
            className="bg-blue-500 rounded-2xl py-4 mt-4"
          />
        </ScrollView>
      </BottomSheet>
      <Dialog
        visible={deleteModalVisible}
        onClose={() => setDeleteModalVisible(false)}
        onConfirm={confirmDelete}
        title="Xóa giao dịch?"
        description="Bạn có chắc chắn muốn xóa giao dịch này không? Hành động này không thể hoàn tác."
        confirmLabel="Xác nhận xóa"
      />
    </ImageBackground>
  );
}

