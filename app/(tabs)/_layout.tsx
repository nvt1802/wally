import { Tabs } from 'expo-router';
import React from 'react';
import { LayoutDashboard, History, PieChart, Settings, Wallet } from 'lucide-react-native';
import { Platform, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#5B7FFF',
        tabBarInactiveTintColor: 'rgba(255,255,255,0.3)',
        headerShown: false,
        tabBarLabelStyle: {
          fontSize: 9,
          fontWeight: '800',
          textTransform: 'uppercase',
          letterSpacing: 0.5,
          marginBottom: 10,
        },
        tabBarStyle: {
          position: 'absolute',
          bottom: Platform.OS === 'ios' ? 35 : 20,
          left: 20,
          right: 20,
          height: 72,
          borderRadius: 36,
          paddingTop: 12,
          backgroundColor: 'transparent',
          borderTopWidth: 0,
          elevation: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 15 },
          shadowOpacity: 0.5,
          shadowRadius: 20,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.08)',
        },
        tabBarBackground: () => (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#0F172A' }]}>
             <BlurView intensity={100} tint="dark" style={StyleSheet.absoluteFill} />
          </View>
        ),
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'TỔNG QUAN',
          tabBarIcon: ({ color }) => <LayoutDashboard size={22} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="accounts"
        options={{
          title: 'TÀI KHOẢN',
          tabBarIcon: ({ color }) => <Wallet size={22} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          title: 'GHI CHÉP',
          tabBarIcon: ({ color }) => <History size={22} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="reports"
        options={{
          title: 'BÁO CÁO',
          tabBarIcon: ({ color }) => <PieChart size={22} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'KHÁC',
          tabBarIcon: ({ color }) => <Settings size={22} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          href: null, // Ẩn khỏi thanh menu nhưng vẫn có thể router.push
        }}
      />
    </Tabs>
  );
}
