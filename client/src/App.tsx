import React from "react";
import { useQuery } from "@tanstack/react-query";
import "./style.css";
import Piece from "./components/Piece";
import Controls from "./components/Controls";
import SignIn from "./components/SignIn";
import { useMultiplayer } from "./hooks/useMultiplayer";
import { useAuth } from "./hooks/useAuth";
import { useGameState } from "./hooks/useGameState";
import { fetchWeather } from "./api/weather";
import { saveState } from "./api/state";
import { fetchMultiplayerState } from "./api/multiplayer";
import { getColorFromTemp } from "./utils/color";
import { INITIAL_POS_PERCENT, PIECE_SIZE } from "./constants";
import { percentToPixels, pixelsToPercent } from "./utils/position";

export default function App() {
  const { user, signIn, signOut: authSignOut } = useAuth();
  const {
    posPercent,
    setPosPercent,
    history,
    historyIndex,
    stateMutation,
    undoMutation,
    redoMutation,
    resetState,
  } = useGameState(user);

  const pos = percentToPixels(posPercent[0], posPercent[1]);
  const [multiplayerMode, setMultiplayerMode] = React.useState(() => {
    return localStorage.getItem('multiplayer_mode') === 'true';
  });

  React.useEffect(() => {
    localStorage.setItem('multiplayer_mode', String(multiplayerMode));
  }, [multiplayerMode]);

  React.useEffect(() => {
    const handleResize = () => {
      setPosPercent(prev => [...prev]);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [setPosPercent]);

  React.useEffect(() => {
    if (multiplayerMode && user) {
      fetchMultiplayerState().then((data) => {
        if (data) {
          setPosPercent([data.xPercent, data.yPercent]);
        }
      }).catch(() => {});
    }
  }, [multiplayerMode, user, setPosPercent]);

  const { data: weatherData, isLoading } = useQuery({
    queryKey: ["weather"],
    queryFn: fetchWeather,
  });

  const color = weatherData?.current?.temperature
    ? getColorFromTemp(weatherData.current.temperature)
    : "purple";

  const handleMultiplayerUpdate = React.useCallback(
    (state: { xPercent: number; yPercent: number; color: string }) => {
      setPosPercent([state.xPercent, state.yPercent]);
    },
    [setPosPercent]
  );

  const { emitMove } = useMultiplayer(multiplayerMode, handleMultiplayerUpdate);

  const addToHistory = (newPosPercent: [number, number]) => {
    if (multiplayerMode) {
      emitMove({ xPercent: newPosPercent[0], yPercent: newPosPercent[1], color });
    } else if (user) {
      stateMutation.mutate({ xPercent: newPosPercent[0], yPercent: newPosPercent[1], color });
    }
  };

  const handleSignOut = async () => {
    if (multiplayerMode) {
      await saveState({ xPercent: posPercent[0], yPercent: posPercent[1], color });
    }
    authSignOut();
    resetState();
    setMultiplayerMode(false);
    localStorage.removeItem('multiplayer_mode');
  };

  if (!user) {
    return <SignIn onSignIn={signIn} />;
  }

  const moveDelta = (dx: number, dy: number) => {
    const [currentX, currentY] = pos;
    const newPixels: [number, number] = [currentX + dx, currentY + dy];
    const newPercent = pixelsToPercent(newPixels[0], newPixels[1]);
    setPosPercent(newPercent);
    addToHistory(newPercent);
  };

  const reset = () => {
    setPosPercent(INITIAL_POS_PERCENT);
    addToHistory(INITIAL_POS_PERCENT);
  };

  const randomize = () => {
    const newPercent: [number, number] = [
      Math.random() * 100,
      Math.random() * 100,
    ];
    setPosPercent(newPercent);
    addToHistory(newPercent);
  };

  const undo = () => historyIndex > 0 && undoMutation.mutate();
  const redo = () => historyIndex < history.length - 1 && redoMutation.mutate();

  const handleMultiplayerToggle = (checked: boolean) => {
    if (!checked && multiplayerMode) {
      stateMutation.mutate({ xPercent: posPercent[0], yPercent: posPercent[1], color });
    }
    setMultiplayerMode(checked);
  };

  return (
    <div className="App">
      <div className="user-info">
        <span>Welcome, {user.username}!</span>
        <button onClick={handleSignOut}>Sign Out</button>
        <label>
          <input
            type="checkbox"
            checked={multiplayerMode}
            onChange={(e) => handleMultiplayerToggle(e.target.checked)}
          />
          Multiplayer Mode
        </label>
      </div>
      <Piece x={pos[0]} y={pos[1]} color={color} isLoading={isLoading} />
      <Controls
        moveDelta={moveDelta}
        reset={reset}
        randomize={randomize}
        undo={undo}
        redo={redo}
        canUndo={historyIndex > 0 && !multiplayerMode}
        canRedo={historyIndex < history.length - 1 && !multiplayerMode}
      />
    </div>
  );
}
