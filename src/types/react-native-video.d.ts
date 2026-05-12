declare module 'react-native-video' {
  import * as React from 'react';
  import { ViewStyle, StyleProp } from 'react-native';

  type ResizeMode = 'cover' | 'contain' | 'stretch' | 'none';

  export interface VideoProps {
    source: { uri: string } | number;
    style?: StyleProp<ViewStyle>;
    resizeMode?: ResizeMode;
    paused?: boolean;
    repeat?: boolean;
    muted?: boolean;
    onError?: (error: any) => void;
    onLoad?: (event: any) => void;
    onBuffer?: (event: any) => void;
  }

  const Video: React.ComponentType<VideoProps>;
  export default Video;
}
