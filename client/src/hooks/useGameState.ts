import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { fetchState, saveState, undoState, redoState } from "../api/state";
import { INITIAL_POS_PERCENT } from "../constants";
import { percentToPixels, pixelsToPercent } from "../utils/position";

export const useGameState = (
  user: { username: string; token: string } | null
) => {
  const [posPercent, setPosPercent] = useState<[number, number]>(INITIAL_POS_PERCENT);
  const [history, setHistory] = useState<[number, number][]>([INITIAL_POS_PERCENT]);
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
        setHistory(data.history.map((h: any) => [h.xPercent, h.yPercent]));
        setHistoryIndex(data.index);
      }
    },
  });

  const undoMutation = useMutation({
    mutationFn: undoState,
    onSuccess: (data) => {
      if (data.history && data.index >= 0) {
        const current = data.history[data.index];
        setPosPercent([current.xPercent, current.yPercent]);
        setHistory(data.history.map((h: any) => [h.xPercent, h.yPercent]));
        setHistoryIndex(data.index);
      }
    },
  });

  const redoMutation = useMutation({
    mutationFn: redoState,
    onSuccess: (data) => {
      if (data.history && data.index >= 0) {
        const current = data.history[data.index];
        setPosPercent([current.xPercent, current.yPercent]);
        setHistory(data.history.map((h: any) => [h.xPercent, h.yPercent]));
        setHistoryIndex(data.index);
      }
    },
  });

  useEffect(() => {
    if (savedState) {
      if (savedState.history && savedState.history.length > 0) {
        const current = savedState.history[savedState.index];
        setPosPercent([current.xPercent, current.yPercent]);
        setHistory(savedState.history.map((h: any) => [h.xPercent, h.yPercent]));
        setHistoryIndex(savedState.index);
      } else if (savedState.xPercent !== undefined) {
        const savedPos: [number, number] = [savedState.xPercent, savedState.yPercent];
        setPosPercent(savedPos);
        setHistory([savedPos]);
        setHistoryIndex(0);
      }
    }
  }, [savedState]);

  const resetState = useCallback(() => {
    setPosPercent(INITIAL_POS_PERCENT);
    setHistory([INITIAL_POS_PERCENT]);
    setHistoryIndex(0);
  }, []);

  return {
    posPercent,
    setPosPercent,
    history,
    historyIndex,
    stateMutation,
    undoMutation,
    redoMutation,
    resetState,
  };
};
