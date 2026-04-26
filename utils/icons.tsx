import React from 'react';
import * as LucideIcons from 'lucide-react-native';

export const getIcon = (name: string, size = 24, color = '#000') => {
  const IconComponent = (LucideIcons as any)[name] || LucideIcons.HelpCircle;
  return <IconComponent size={size} color={color} />;
};
