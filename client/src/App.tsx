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
import { INITIAL_POS, PIECE_SIZE } from "./constants";

export default function App() {
  const { user, signIn, signOut: authSignOut } = useAuth();
  const {
    pos,
    setPos,
    history,
    historyIndex,
    stateMutation,
    undoMutation,
    redoMutation,
    resetState,
  } = useGameState(user);
  const [multiplayerMode, setMultiplayerMode] = React.useState(() => {
    return localStorage.getItem('multiplayer_mode') === 'true';
  });

  React.useEffect(() => {
    localStorage.setItem('multiplayer_mode', String(multiplayerMode));
  }, [multiplayerMode]);

  React.useEffect(() => {
    if (multiplayerMode && user) {
      fetchMultiplayerState().then((data) => {
        if (data) {
          setPos([data.x, data.y]);
        }
      }).catch(() => {});
    }
  }, [multiplayerMode, user, setPos]);

  const { data: weatherData, isLoading } = useQuery({
    queryKey: ["weather"],
    queryFn: fetchWeather,
  });

  const color = weatherData?.current?.temperature
    ? getColorFromTemp(weatherData.current.temperature)
    : "purple";

  const handleMultiplayerUpdate = React.useCallback(
    (state: { x: number; y: number; color: string }) => {
      setPos([state.x, state.y]);
    },
    [setPos]
  );

  const { emitMove } = useMultiplayer(multiplayerMode, handleMultiplayerUpdate);

  const addToHistory = (newPos: [number, number]) => {
    if (multiplayerMode) {
      emitMove({ x: newPos[0], y: newPos[1], color });
    } else if (user) {
      stateMutation.mutate({ x: newPos[0], y: newPos[1], color });
    }
  };

  const handleSignOut = async () => {
    if (multiplayerMode) {
      await saveState({ x: pos[0], y: pos[1], color });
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
    const maxX = window.innerWidth - PIECE_SIZE;
    const maxY = window.innerHeight - PIECE_SIZE;
    const newX = Math.max(0, Math.min(pos[0] + dx, maxX));
    const newY = Math.max(0, Math.min(pos[1] + dy, maxY));
    const newPos: [number, number] = [newX, newY];
    setPos(newPos);
    addToHistory(newPos);
  };

  const reset = () => {
    setPos(INITIAL_POS);
    addToHistory(INITIAL_POS);
  };

  const randomize = () => {
    const maxX = window.innerWidth - PIECE_SIZE;
    const maxY = window.innerHeight - PIECE_SIZE;
    const newPos: [number, number] = [
      Math.random() * maxX,
      Math.random() * maxY,
    ];
    setPos(newPos);
    addToHistory(newPos);
  };

  const undo = () => historyIndex > 0 && undoMutation.mutate();
  const redo = () => historyIndex < history.length - 1 && redoMutation.mutate();

  const handleMultiplayerToggle = (checked: boolean) => {
    if (!checked && multiplayerMode) {
      stateMutation.mutate({ x: pos[0], y: pos[1], color });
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
