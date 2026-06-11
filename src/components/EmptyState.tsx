import React, { ComponentProps } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ComponentProps<typeof Ionicons>['name'];
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon = 'map-outline',
}) => {
  return (
    <View className="flex-1 items-center justify-center p-8 mt-12">
      <View className="w-20 h-20 rounded-full bg-slate-800 border border-slate-700/50 items-center justify-center mb-5 shadow-inner">
        <Ionicons name={icon} size={36} color="#64748B" />
      </View>
      <Text className="text-slate-200 text-lg font-bold text-center mb-2">
        {title}
      </Text>
      <Text className="text-slate-400 text-sm text-center max-w-[280px] leading-relaxed">
        {description}
      </Text>
    </View>
  );
};
