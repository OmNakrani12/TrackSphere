import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { convertSpeed } from '../utils/speedConverter';
import { SPEED_THRESHOLDS } from '../constants/app';

interface SpeedDialProps {
  speedMps: number; // speed in meters per second from GPS
  unit?: 'kmh' | 'mph' | 'ms';
}

export const SpeedDial: React.FC<SpeedDialProps> = ({ speedMps, unit = 'kmh' }) => {
  const speed = convertSpeed(speedMps, unit);
  const rotation = useSharedValue(-90);

  // Maximum scale speed for visual meter gauge (e.g., 60 km/h)
  const maxScaleSpeed = unit === 'kmh' ? 60 : unit === 'mph' ? 40 : 20;

  useEffect(() => {
    // Rotate indicator based on speed percentage
    const targetPercentage = Math.min(speed / maxScaleSpeed, 1);
    // Interpolate from -90 degrees (0 speed) to 90 degrees (max speed)
    const targetRotation = interpolate(targetPercentage, [0, 1], [-90, 90]);
    rotation.value = withTiming(targetRotation, { duration: 400 });
  }, [speedMps, unit]);

  const indicatorStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${rotation.value}deg` }],
    };
  });

  // Color theme according to speed levels
  let speedColor = 'text-sky-400';
  let speedCategory = 'Cruising';
  
  if (speedMps > SPEED_THRESHOLDS.fast / 3.6) {
    speedColor = 'text-red-400';
    speedCategory = 'High Speed';
  } else if (speedMps > SPEED_THRESHOLDS.moderate / 3.6) {
    speedColor = 'text-emerald-400';
    speedCategory = 'Pacing';
  } else if (speedMps > 0) {
    speedColor = 'text-amber-400';
    speedCategory = 'Moving';
  } else {
    speedCategory = 'Stopped';
  }

  const unitLabel = unit === 'kmh' ? 'km/h' : unit === 'mph' ? 'mph' : 'm/s';

  return (
    <View className="items-center justify-center p-6 bg-slate-800/60 border border-slate-700/50 rounded-3xl backdrop-blur-md shadow-xl">
      {/* Speed Dial Gauge Rim */}
      <View className="w-48 h-28 overflow-hidden items-center justify-end relative">
        <View className="w-44 h-44 border-8 border-slate-700 rounded-full border-b-transparent absolute -bottom-22 items-center justify-start">
          {/* Gauge Ticks */}
          <View className="w-1 h-3 bg-slate-500 absolute top-0" />
        </View>

        {/* Animated Needle */}
        <Animated.View 
          style={[indicatorStyle, { transformOrigin: 'bottom center' }]} 
          className="w-1.5 h-20 bg-sky-500 rounded-full absolute -bottom-1 left-23.5 origin-bottom"
        />

        {/* Dial Center Cover */}
        <View className="w-6 h-6 rounded-full bg-slate-900 border border-slate-700 absolute -bottom-3" />
      </View>

      {/* Speed Readout */}
      <View className="items-center mt-4">
        <Text className={`text-5xl font-extrabold font-sans tracking-tighter ${speedColor}`}>
          {speed.toFixed(1)}
        </Text>
        <Text className="text-slate-400 font-semibold text-xs tracking-widest uppercase mt-0.5">
          {unitLabel}
        </Text>
        <Text className="text-slate-500 text-[10px] font-semibold tracking-wider uppercase mt-2 px-2 py-0.5 bg-slate-700/30 rounded-md">
          {speedCategory}
        </Text>
      </View>
    </View>
  );
};
