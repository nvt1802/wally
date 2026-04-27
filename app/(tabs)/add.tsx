import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, Alert, ImageBackground, Platform, KeyboardAvoidingView } from 'react-native';
import { useTransactionStore } from '@/store/useTransactionStore';
import { useCategoryStore } from '@/store/useCategoryStore';
import { useAccountStore } from '@/store/useAccountStore';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { ChevronDown, Calendar as CalendarIcon } from 'lucide-react-native';
import { router } from 'expo-router';
import { useSettingsStore } from '@/store/useSettingsStore';
import { getAppBackground, isLightTheme } from '@/utils/theme';
import * as Haptics from 'expo-haptics';
import { getIcon } from '@/utils/icons';
import DateTimePicker from '@react-native-community/datetimepicker';

const schema = z.object({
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

type FormData = z.infer<typeof schema>;

export default function AddTransactionScreen() {
  const { addTransaction } = useTransactionStore();
  const { categories, fetchCategories } = useCategoryStore();
  const { accounts, fetchAccounts } = useAccountStore();
  const { appTheme, fetchSettings } = useSettingsStore();
  
  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? 'text-slate-900' : 'text-white';
  const subTextColor = isLight ? 'text-slate-500' : 'text-white/40';
  const iconColor = isLight ? '#0F172A' : '#FFFFFF';
  
  const [transactionType, setTransactionType] = useState<'expense' | 'income' | 'transfer'>('expense');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const scrollViewRef = React.useRef<ScrollView>(null);
  
  useEffect(() => {
    fetchCategories();
    fetchAccounts();
    fetchSettings();
  }, []);
  
  const filteredCategories = categories.filter(c => c.type === (transactionType === 'transfer' ? 'expense' : transactionType));
  
  const { control, handleSubmit, setValue, reset, formState: { errors }, watch } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: 'expense',
      amount: '',
      accountId: '',
      categoryId: '',
      note: '',
      date: new Date().toISOString(),
    }
  });
  
  const onSubmit = async (data: FormData) => {
    try {
      if (data.type !== 'transfer' && !data.categoryId) {
        Alert.alert('Lỗi', 'Vui lòng chọn danh mục');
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
      
      Alert.alert('Thành công', 'Đã thêm giao dịch mới');
      reset();
      router.push('/(tabs)');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể thêm giao dịch. Vui lòng thử lại.');
    }
  };

  const currentAccountId = watch('accountId');

  return (
    <ImageBackground 
      source={getAppBackground(appTheme)} 
      className="flex-1"
      resizeMode="cover"
    >
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior="padding"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 20}
      >
        <ScrollView 
          ref={scrollViewRef}
          className="flex-1" 
          contentContainerStyle={{ padding: 20, paddingTop: 60, paddingBottom: 120 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text className={`${textColor} text-3xl font-bold mb-6`}>Thêm giao dịch</Text>
        
        <View className={`flex-row ${isLight ? 'bg-black/5' : 'bg-black/30'} p-1 rounded-2xl mb-6`}>
          {(['expense', 'income', 'transfer'] as const).map((type) => (
            <TouchableOpacity 
              key={type}
              className={`flex-1 py-3 rounded-xl items-center ${transactionType === type ? (type === 'expense' ? 'bg-red-500' : type === 'income' ? 'bg-green-500' : 'bg-blue-500') : ''}`}
              onPress={() => {
                Haptics.selectionAsync();
                setTransactionType(type);
                setValue('type', type);
              }}
            >
              <Text className={`font-bold ${transactionType === type ? 'text-white' : subTextColor}`}>
                {type === 'expense' ? 'Chi tiêu' : type === 'income' ? 'Thu nhập' : 'Chuyển tiền'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        
        <GlassCard intensity={isLight ? 80 : 20}>
          <View className="mb-6">
            <Text className={`${subTextColor} text-xs mb-3`}>
              {transactionType === 'transfer' ? 'Từ tài khoản' : 'Tài khoản'}
            </Text>
            <Controller
              control={control}
              name="accountId"
              render={({ field: { onChange, value } }) => {
                const consumerAccounts = accounts.filter(acc => !['savings', 'investment', 'asset'].includes(acc.type));
                
                if (consumerAccounts.length === 0) {
                  return (
                    <TouchableOpacity 
                      onPress={() => router.push('/accounts' as any)}
                      className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl items-center"
                    >
                      <Text className="text-red-400 text-xs font-bold text-center">Bạn chưa có tài khoản tiêu dùng (Tiền mặt, Ngân hàng...)</Text>
                      <Text className={`${subTextColor} text-[10px] mt-1 uppercase font-black`}>Nhấn để tạo ngay</Text>
                    </TouchableOpacity>
                  );
                }

                return (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-1">
                    {consumerAccounts.map(acc => (
                      <TouchableOpacity
                        key={acc.id}
                        className={`flex-row items-center px-3 py-2 rounded-xl border mr-2 ${value === acc.id ? 'border-blue-400 bg-blue-400/10' : (isLight ? 'border-black/5 bg-black/5' : 'border-white/10 bg-white/5')}`}
                        onPress={() => onChange(acc.id)}
                      >
                        <View className="w-6 h-6 rounded-full items-center justify-center mr-2" style={{ backgroundColor: acc.color + '20' }}>
                          {getIcon(acc.icon, 14, acc.color)}
                        </View>
                        <Text className={`text-sm ${value === acc.id ? 'text-blue-400 font-bold' : textColor}`}>{acc.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                );
              }}
            />
            {errors.accountId && <Text className="text-red-400 text-[10px] mt-1">{errors.accountId.message}</Text>}
          </View>

          {transactionType === 'transfer' && (
            <View className="mb-6">
              <Text className={`${subTextColor} text-xs mb-3`}>Đến tài khoản</Text>
              <Controller
                control={control}
                name="toAccountId"
                render={({ field: { onChange, value } }) => (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-1">
                    {accounts.filter(a => a.id !== currentAccountId && !['savings', 'investment', 'asset'].includes(a.type)).map(acc => (
                      <TouchableOpacity
                        key={acc.id}
                        className={`flex-row items-center px-3 py-2 rounded-xl border mr-2 ${value === acc.id ? 'border-blue-400 bg-blue-400/10' : (isLight ? 'border-black/5 bg-black/5' : 'border-white/10 bg-white/5')}`}
                        onPress={() => onChange(acc.id)}
                      >
                        <View className="w-6 h-6 rounded-full items-center justify-center mr-2" style={{ backgroundColor: acc.color + '20' }}>
                          {getIcon(acc.icon, 14, acc.color)}
                        </View>
                        <Text className={`text-sm ${value === acc.id ? 'text-blue-400 font-bold' : textColor}`}>{acc.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              />
              {errors.toAccountId && <Text className="text-red-400 text-[10px] mt-1">{errors.toAccountId.message}</Text>}
            </View>
          )}

          <View className="mb-6">
            <Text className={`${subTextColor} text-xs mb-2`}>Số tiền (VND)</Text>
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
                    className={`${textColor} text-2xl font-bold py-2 border-b ${isLight ? 'border-black/10' : 'border-white/10'}`}
                    placeholder="0"
                    placeholderTextColor={isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.2)'}
                    keyboardType="numeric"
                    value={displayValue}
                    onChangeText={handleTextChange}
                  />
                );
              }}
            />
            {errors.amount && <Text className="text-red-400 text-[10px] mt-1">{errors.amount.message}</Text>}
          </View>
          
          {transactionType !== 'transfer' && (
            <View className="mb-6">
              <Text className={`${subTextColor} text-xs mb-3`}>Danh mục</Text>
              <Controller
                control={control}
                name="categoryId"
                render={({ field: { onChange, value } }) => (
                  <View className="flex-row flex-wrap gap-2">
                    {filteredCategories.map(cat => (
                      <TouchableOpacity
                        key={cat.id}
                        className={`flex-row items-center px-3 py-2 rounded-xl border ${value === cat.id ? 'border-blue-400 bg-blue-400/10' : (isLight ? 'border-black/5 bg-black/5' : 'border-white/10 bg-white/5')}`}
                        onPress={() => onChange(cat.id)}
                      >
                        <View className="w-6 h-6 rounded-full items-center justify-center mr-2" style={{ backgroundColor: (cat.color || '#eee') + '20' }}>
                          {getIcon(cat.icon || 'HelpCircle', 14, value === cat.id ? '#3498DB' : cat.color || '#fff')}
                        </View>
                        <Text className={`text-xs ${value === cat.id ? 'text-blue-400 font-bold' : textColor}`}>{cat.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              />
              {errors.categoryId && <Text className="text-red-400 text-[10px] mt-1">{errors.categoryId.message}</Text>}
            </View>
          )}
          
          <View className="mb-6">
            <Text className={`${subTextColor} text-xs mb-2`}>Ngày</Text>
            <Controller
              control={control}
              name="date"
              render={({ field: { value } }) => (
                <View>
                  <TouchableOpacity 
                    className={`flex-row items-center justify-between py-3 border-b ${isLight ? 'border-black/10' : 'border-white/10'}`}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setShowDatePicker(true);
                    }}
                  >
                    <View className="flex-row items-center gap-2">
                      <CalendarIcon size={18} color={isLight ? 'rgba(15, 23, 42, 0.4)' : 'rgba(255,255,255,0.4)'} />
                      <Text className={`${textColor} text-base`}>{format(new Date(value), 'dd/MM/yyyy')}</Text>
                    </View>
                    <ChevronDown size={18} color={isLight ? 'rgba(15, 23, 42, 0.4)' : 'rgba(255,255,255,0.4)'} />
                  </TouchableOpacity>

                  {showDatePicker && (
                    <DateTimePicker
                      value={new Date(value)}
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
              )}
            />
          </View>
          
          <View className="mb-8">
            <Text className={`${subTextColor} text-xs mb-2`}>Ghi chú (tùy chọn)</Text>
            <Controller
              control={control}
              name="note"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  className={`${textColor} text-base py-2 border-b ${isLight ? 'border-black/10' : 'border-white/10'}`}
                  placeholder="Đi chợ, ăn tối..."
                  placeholderTextColor={isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.2)'}
                  value={value}
                  onChangeText={onChange}
                  multiline
                  onFocus={() => {
                    setTimeout(() => {
                      scrollViewRef.current?.scrollToEnd({ animated: true });
                    }, 300);
                  }}
                />
              )}
            />
          </View>
          
          <Button 
            title="Lưu giao dịch" 
            onPress={handleSubmit(onSubmit)} 
            className="bg-blue-500 rounded-2xl py-4"
          />
        </GlassCard>
      </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}
