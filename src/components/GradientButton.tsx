import { Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { campusGradient } from '@/theme/tokens';
import { AnimatedPressable } from './AnimatedPressable';

export function GradientButton({ title, onPress, wide = true }: { title: string; onPress?: () => void; wide?: boolean }) {
  return (
    <AnimatedPressable onPress={onPress}>
      <LinearGradient colors={campusGradient} style={{ borderRadius: 20, paddingVertical: 16, alignItems: 'center', width: wide ? '100%' : 'auto' }}>
        <Text style={{ color: '#fff', fontFamily: 'Montserrat_700Bold', fontSize: 16 }}>{title}</Text>
      </LinearGradient>
    </AnimatedPressable>
  );
}
