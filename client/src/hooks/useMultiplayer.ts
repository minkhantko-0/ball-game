import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";

interface MultiplayerState {
  xPercent: number;
  yPercent: number;
  color: string;
}

export const useMultiplayer = (
  enabled: boolean,
  onStateUpdate: (state: MultiplayerState) => void
) => {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const socket = io("http://localhost:5050");
    socketRef.current = socket;

    socket.on("state_update", onStateUpdate);

    return () => {
      socket.disconnect();
    };
  }, [enabled, onStateUpdate]);

  const emitMove = (state: MultiplayerState) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit("move", state);
    }
  };

  return { emitMove };
};
