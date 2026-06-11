import React, { ComponentProps } from 'react';
import { View, Text } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

interface StatCardProps {
  label: string;
  value: string;
  unit?: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  iconColor?: string;
  delay?: number;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  unit,
  icon,
  iconColor = '#0EA5E9', // sky-500 default
  delay = 0,
}) => {
  return (
    <Animated.View
      entering={FadeInUp.delay(delay).duration(500)}
      className="bg-slate-800/60 border border-slate-700/50 rounded-3xl p-5 flex-1 min-w-[140px] m-1.5 backdrop-blur-md shadow-lg"
    >
      <View className="flex-row justify-between items-center mb-3">
        <Text className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
          {label}
        </Text>
        <View className="p-2 rounded-xl bg-slate-700/30">
          <Ionicons name={icon} size={20} color={iconColor} />
        </View>
      </View>
      
      <View className="flex-row items-baseline">
        <Text className="text-slate-100 text-2xl font-bold font-sans tracking-tight">
          {value}
        </Text>
        {unit && (
          <Text className="text-slate-400 text-sm ml-1 font-medium">
            {unit}
          </Text>
        )}
      </View>
    </Animated.View>
  );
};
