import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, RefreshControl, ImageBackground, Modal, TextInput, Platform, ScrollView } from 'react-native';
import { useTransactionStore } from '@/store/useTransactionStore';
import { useCategoryStore } from '@/store/useCategoryStore';
import { useAccountStore } from '@/store/useAccountStore';
import { useToastStore } from '@/store/useToastStore';
import { GlassCard } from '@/components/ui/GlassCard';
import { format } from 'date-fns';
import { Trash2, ChevronLeft, ChevronRight, Plus, X, Calendar as CalendarIcon, ChevronDown, ArrowLeftRight } from 'lucide-react-native';
import { Transaction } from '@/types';
import { getIcon } from '@/utils/icons';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/Button';
import DateTimePicker from '@react-native-community/datetimepicker';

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
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [modalVisible, setModalVisible] = useState(false);
  const [transactionType, setTransactionType] = useState<'expense' | 'income' | 'transfer'>('expense');
  const [showDatePicker, setShowDatePicker] = useState(false);
  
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
    Alert.alert('Xóa giao dịch', 'Bạn có chắc chắn muốn xóa không?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Xóa', style: 'destructive', onPress: async () => {
        try {
          await deleteTransaction(id);
          showToast('Đã xóa giao dịch');
        } catch (error) {
          showToast('Lỗi khi xóa giao dịch', 'error');
        }
      }}
    ]);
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

  const renderItem = ({ item }: { item: Transaction }) => {
    const category = item.categoryId ? getCategoryById(item.categoryId) : null;
    const account = getAccountById(item.accountId);
    const toAccount = item.toAccountId ? getAccountById(item.toAccountId) : null;
    
    return (
      <GlassCard key={item.id} className="mb-4 p-0" intensity={25}>
        <View className="p-4">
          <View className="flex-row justify-between items-center mb-4 opacity-40">
            <View className="flex-row items-center gap-2">
              <View className="w-1 h-1 rounded-full bg-white" />
              <Text className="text-white text-[9px] font-black uppercase tracking-widest">
                {item.type === 'transfer' ? 'Chuyển tiền' : category?.name || 'Giao dịch'}
              </Text>
            </View>
            <Text className="text-white text-[9px] font-black uppercase tracking-widest">
              {format(new Date(item.date), 'dd/MM/yyyy • HH:mm')}
            </Text>
          </View>

          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center flex-1 gap-3">
              <View className="w-12 h-12 rounded-2xl items-center justify-center bg-white/5 border border-white/5">
                {item.type === 'transfer' 
                  ? <ArrowLeftRight size={24} color="#3498DB" />
                  : getIcon(category?.icon || 'HelpCircle', 24, category?.color || '#fff')}
              </View>
              <View className="flex-1">
                <Text className="text-white text-base font-bold" numberOfLines={1}>
                  {item.note || (item.type === 'transfer' ? 'Chuyển tiền' : category?.name)}
                </Text>
                <Text className="text-white/30 text-[10px] font-bold uppercase tracking-wider">
                  {item.type === 'transfer' 
                    ? `${account?.name} → ${toAccount?.name}`
                    : account?.name}
                </Text>
              </View>
            </View>
            
            <View className="items-end gap-1">
              <Text className={`text-lg font-black ${item.type === 'income' ? 'text-green-400' : item.type === 'expense' ? 'text-red-400' : 'text-blue-400'}`}>
                {item.type === 'income' ? '+' : item.type === 'expense' ? '-' : ''}{formatCurrency(item.amount).replace('₫', '')}
              </Text>
              <TouchableOpacity onPress={() => handleDelete(item.id)} className="p-1">
                <Trash2 size={14} color="rgba(255,255,255,0.2)" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </GlassCard>
    );
  };

  return (
    <ImageBackground source={require('@/assets/images/background.png')} className="flex-1">
      <View className="flex-1 px-5 pt-[60px]">
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-white text-3xl font-black tracking-tight">Ghi chép</Text>
          <TouchableOpacity 
            onPress={() => setModalVisible(true)}
            className="w-10 h-10 rounded-full bg-blue-500 items-center justify-center shadow-lg shadow-blue-500/50"
          >
            <Plus size={24} color="white" />
          </TouchableOpacity>
        </View>
        
        <View className="mb-8">
          <GlassCard className="p-1 mb-6" intensity={30}>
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

          <View className="flex-row gap-4">
            <GlassCard className="flex-1 p-4" intensity={40}>
              <Text className="text-white/30 text-[9px] font-bold uppercase tracking-widest mb-1">Thu nhập</Text>
              <Text className="text-green-400 text-lg font-black">{formatCurrency(stats.income)}</Text>
            </GlassCard>
            <GlassCard className="flex-1 p-4" intensity={40}>
              <Text className="text-white/30 text-[9px] font-bold uppercase tracking-widest mb-1">Chi tiêu</Text>
              <Text className="text-red-400 text-lg font-black">{formatCurrency(stats.expense)}</Text>
            </GlassCard>
          </View>
        </View>
        
        <FlatList
          data={transactions}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={loadData} tintColor="#fff" />
          }
          ListEmptyComponent={
            <View className="items-center justify-center py-20">
              <Text className="text-white/20 text-sm font-black uppercase tracking-widest">Không có giao dịch nào</Text>
            </View>
          }
        />
      </View>

      {/* Recording Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/60">
          <GlassCard intensity={80} className="rounded-t-[40px] p-0 border-0">
            <View className="p-6">
              <View className="flex-row justify-between items-center mb-6">
                <Text className="text-white text-xl font-black">Ghi chép mới</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)} className="p-2">
                  <X size={24} color="white" />
                </TouchableOpacity>
              </View>

              <ScrollView 
                showsVerticalScrollIndicator={false} 
                className="max-h-[600px]"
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
                    render={({ field: { onChange, value } }) => (
                      <TextInput
                        className="text-white text-3xl font-black py-2 border-b border-white/10"
                        placeholder="0"
                        placeholderTextColor="rgba(255,255,255,0.1)"
                        keyboardType="numeric"
                        autoFocus={true}
                        value={value}
                        onChangeText={onChange}
                      />
                    )}
                  />
                  {errors.amount && <Text className="text-red-400 text-[10px] mt-1">{errors.amount.message}</Text>}
                </View>

                <View className="mb-6">
                  <Text className="text-white/40 text-[10px] font-black uppercase tracking-widest mb-3">Tài khoản</Text>
                  <Controller
                    control={control}
                    name="accountId"
                    render={({ field: { onChange, value } }) => (
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-1">
                        {accounts.map(acc => (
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

                {transactionType === 'transfer' && (
                  <View className="mb-6">
                    <Text className="text-white/40 text-[10px] font-black uppercase tracking-widest mb-3">Đến tài khoản</Text>
                    <Controller
                      control={control}
                      name="toAccountId"
                      render={({ field: { onChange, value } }) => (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-1">
                          {accounts.filter(a => a.id !== currentAccountId).map(acc => (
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
                              <View className="w-5 h-5 rounded-full items-center justify-center mr-2" style={{ backgroundColor: (cat.color || '#eee') + '10' }}>
                                {getIcon(cat.icon || 'HelpCircle', 12, value === cat.id ? '#3498DB' : cat.color || '#fff')}
                              </View>
                              <Text className={`text-[10px] font-bold ${value === cat.id ? 'text-blue-400' : 'text-white/60'}`}>{cat.name}</Text>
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
            </View>
          </GlassCard>
        </View>
      </Modal>
    </ImageBackground>
  );
}

