import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { tokenStorage } from '@/lib/auth/tokenStorage';
import { useAppStore } from '@/store/useAppStore';

const SOCKET_URL = process.env.EXPO_PUBLIC_API_URL?.replace('/api/v1', '') || 'http://192.168.29.35:4000';

export function useSocket() {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const user = useAppStore((state) => state.user);

  useEffect(() => {
    if (!user) return;

    const connectSocket = async () => {
      const token = await tokenStorage.getAccessToken();
      socketRef.current = io(SOCKET_URL, {
        auth: { token },
        transports: ['websocket'],
      });

      socketRef.current.on('connect', () => {
        setIsConnected(true);
        if (user.universityId) {
          socketRef.current?.emit('join-campus', { universityId: user.universityId });
        }
      });

      socketRef.current.on('disconnect', () => {
        setIsConnected(false);
      });
    };

    connectSocket();

    return () => {
      if (socketRef.current) {
        if (user.universityId) {
          socketRef.current.emit('leave-campus', { universityId: user.universityId });
        }
        socketRef.current.disconnect();
      }
    };
  }, [user]);

  return { socket: socketRef.current, isConnected };
}
