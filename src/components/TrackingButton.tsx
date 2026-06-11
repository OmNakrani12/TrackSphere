import React, { useEffect } from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

interface TrackingButtonProps {
  isTracking: boolean;
  onPress: () => void;
  onLongPressStop?: () => void; // Optional hold-to-stop feature
}

export const TrackingButton: React.FC<TrackingButtonProps> = ({
  isTracking,
  onPress,
  onLongPressStop,
}) => {
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    if (isTracking) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.12, { duration: 1000 }),
          withTiming(1, { duration: 1000 })
        ),
        -1, // infinite repetitions
        true // reverse direction
      );
    } else {
      pulseScale.value = withTiming(1, { duration: 300 });
    }
  }, [isTracking]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: pulseScale.value }],
    };
  });

  return (
    <View className="items-center justify-center py-6">
      {isTracking ? (
        <View className="flex-row items-center gap-4">
          <Animated.View style={animatedStyle}>
            <TouchableOpacity
              onPress={onPress}
              onLongPress={onLongPressStop}
              delayLongPress={1000}
              activeOpacity={0.85}
              className="w-24 h-24 rounded-full bg-red-500 items-center justify-center shadow-lg shadow-red-500/50 border-4 border-red-500/30"
            >
              <Ionicons name="stop" size={32} color="white" />
            </TouchableOpacity>
          </Animated.View>
          {onLongPressStop && (
            <Text className="text-slate-400 text-xs mt-2 italic text-center w-full absolute -bottom-6">
              Hold to Stop Tracking
            </Text>
          )}
        </View>
      ) : (
        <Animated.View style={animatedStyle}>
          <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.85}
            className="w-24 h-24 rounded-full bg-sky-500 items-center justify-center shadow-lg shadow-sky-500/50 border-4 border-sky-500/30"
          >
            <Ionicons name="play" size={36} color="white" className="ml-1" />
          </TouchableOpacity>
        </Animated.View>
      )}
    </View>
  );
};
