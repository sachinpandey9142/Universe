import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useAppStore } from '@/store/useAppStore';
import { getTheme, xpLevels } from '@/theme/tokens';

export function XPProgressRing({ size = 124 }: { size?: number }) {
  const theme = getTheme(useAppStore((state) => state.theme));
  const xp = useAppStore((state) => state.xp);
  const currentLevel = xpLevels.filter((level) => xp >= level.threshold).at(-1) ?? xpLevels[0];
  const nextLevel = xpLevels.find((level) => level.threshold > xp) ?? xpLevels.at(-1)!;
  const currentThreshold = currentLevel.threshold;
  const nextThreshold = nextLevel.threshold;
  const progress = nextThreshold === currentThreshold ? 1 : (xp - currentThreshold) / (nextThreshold - currentThreshold);
  const radius = (size - 18) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.min(Math.max(progress, 0), 1));

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={theme.border} strokeWidth={10} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={theme.accent}
          strokeWidth={10}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          rotation={-90}
          originX={size / 2}
          originY={size / 2}
        />
      </Svg>
      <View style={{ position: 'absolute', alignItems: 'center' }}>
        <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 26 }}>{xp}</Text>
        <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium', fontSize: 12 }}>{currentLevel.title}</Text>
      </View>
    </View>
  );
}
