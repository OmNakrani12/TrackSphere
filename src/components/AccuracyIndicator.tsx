import React, { ComponentProps } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface AccuracyIndicatorProps {
  accuracy: number; // in meters
}

export const AccuracyIndicator: React.FC<AccuracyIndicatorProps> = ({ accuracy }) => {
  let status: 'good' | 'fair' | 'poor' = 'poor';
  let color = 'text-red-500';
  let bgColor = 'bg-red-500/10';
  let borderColor = 'border-red-500/30';
  let icon: ComponentProps<typeof Ionicons>['name'] = 'radio-button-off';
  let text = 'No Signal';

  if (accuracy > 0 && accuracy <= 10) {
    status = 'good';
    color = 'text-emerald-400';
    bgColor = 'bg-emerald-500/10';
    borderColor = 'border-emerald-500/30';
    icon = 'wifi-sharp';
    text = 'GPS Strong';
  } else if (accuracy > 10 && accuracy <= 35) {
    status = 'fair';
    color = 'text-amber-400';
    bgColor = 'bg-amber-500/10';
    borderColor = 'border-amber-500/30';
    icon = 'wifi-outline';
    text = 'GPS Fair';
  } else if (accuracy > 35 && accuracy <= 50) {
    status = 'poor';
    color = 'text-red-400';
    bgColor = 'bg-red-500/10';
    borderColor = 'border-red-500/30';
    icon = 'alert-circle-outline';
    text = 'GPS Weak';
  } else if (accuracy > 50) {
    status = 'poor';
    color = 'text-red-500';
    bgColor = 'bg-red-950/20';
    borderColor = 'border-red-500/40';
    icon = 'close-circle-outline';
    text = 'No GPS Lock';
  }

  return (
    <View className={`flex-row items-center border rounded-full px-3 py-1 bg-slate-900/40 ${borderColor} ${bgColor}`}>
      <Ionicons name={icon} size={14} className={`${color} mr-1.5`} color={status === 'good' ? '#34D399' : status === 'fair' ? '#FBBF24' : '#EF4444'} />
      <Text className={`text-[10px] font-semibold tracking-wide uppercase ${color}`}>
        {text} ({accuracy > 0 ? `${Math.round(accuracy)}m` : '--'})
      </Text>
    </View>
  );
};
