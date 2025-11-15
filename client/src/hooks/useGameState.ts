import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { fetchState, saveState, undoState, redoState } from "../api/state";
import { INITIAL_POS } from "../constants";

export const useGameState = (
  user: { username: string; token: string } | null
) => {
  const [pos, setPos] = useState<[number, number]>(INITIAL_POS);
  const [history, setHistory] = useState<[number, number][]>([INITIAL_POS]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const { data: savedState } = useQuery({
    queryKey: ["state", user?.username],
    queryFn: fetchState,
    enabled: !!user,
  });

  const stateMutation = useMutation({
    mutationFn: saveState,
    onSuccess: (data) => {
      if (data.history && data.index >= 0) {
        setHistory(data.history.map((h: any) => [h.x, h.y]));
        setHistoryIndex(data.index);
      }
    },
  });

  const undoMutation = useMutation({
    mutationFn: undoState,
    onSuccess: (data) => {
      if (data.history && data.index >= 0) {
        const current = data.history[data.index];
        setPos([current.x, current.y]);
        setHistory(data.history.map((h: any) => [h.x, h.y]));
        setHistoryIndex(data.index);
      }
    },
  });

  const redoMutation = useMutation({
    mutationFn: redoState,
    onSuccess: (data) => {
      if (data.history && data.index >= 0) {
        const current = data.history[data.index];
        setPos([current.x, current.y]);
        setHistory(data.history.map((h: any) => [h.x, h.y]));
        setHistoryIndex(data.index);
      }
    },
  });

  useEffect(() => {
    if (savedState) {
      if (savedState.history && savedState.history.length > 0) {
        const current = savedState.history[savedState.index];
        setPos([current.x, current.y]);
        setHistory(savedState.history.map((h: any) => [h.x, h.y]));
        setHistoryIndex(savedState.index);
      } else if (savedState.x !== undefined) {
        const savedPos: [number, number] = [savedState.x, savedState.y];
        setPos(savedPos);
        setHistory([savedPos]);
        setHistoryIndex(0);
      }
    }
  }, [savedState]);

  const resetState = useCallback(() => {
    setPos(INITIAL_POS);
    setHistory([INITIAL_POS]);
    setHistoryIndex(0);
  }, []);

  return {
    pos,
    setPos,
    history,
    historyIndex,
    stateMutation,
    undoMutation,
    redoMutation,
    resetState,
  };
};
