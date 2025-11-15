import React from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import "./style.css";
import Piece from "./components/Piece";
import Controls from "./components/Controls";
import SignIn from "./components/SignIn";
import { useMultiplayer } from "./hooks/useMultiplayer";

const INITIAL_POS: [number, number] = [100, 50];
const PIECE_SIZE = 100;
const MAX_HISTORY = 10;
const API_URL = "http://localhost:5050/api";

const getColorFromTemp = (temp: number): string => {
  if (temp < 10) return "blue";
  if (temp < 20) return "green";
  if (temp < 30) return "yellow";
  return "red";
};

const fetchWeather = async () => {
  const res = await fetch(
    "http://api.weatherstack.com/current?access_key=b2f3fb32deede6727901a7436ba7371f&query=tel%20aviv"
  );
  return res.json();
};

const getAuthHeaders = () => {
  const token = localStorage.getItem('auth_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

const fetchState = async () => {
  const res = await fetch(`${API_URL}/state`, {
    headers: getAuthHeaders()
  });
  if (res.status === 404) return null;
  return res.json();
};

const saveState = async (state: { x: number; y: number; color: string }) => {
  const res = await fetch(`${API_URL}/state`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify(state),
  });
  return res.json();
};

const undoState = async () => {
  const res = await fetch(`${API_URL}/state/undo`, { 
    method: "POST",
    headers: getAuthHeaders()
  });
  return res.json();
};

const redoState = async () => {
  const res = await fetch(`${API_URL}/state/redo`, { 
    method: "POST",
    headers: getAuthHeaders()
  });
  return res.json();
};

export default function App() {
  const [pos, setPos] = React.useState<[number, number]>(INITIAL_POS);
  const [history, setHistory] = React.useState<[number, number][]>([INITIAL_POS]);
  const [historyIndex, setHistoryIndex] = React.useState(0);
  const [user, setUser] = React.useState<{ username: string; token: string } | null>(null);
  const [multiplayerMode, setMultiplayerMode] = React.useState(false);

  React.useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const username = localStorage.getItem('username');
    if (token && username) {
      setUser({ username, token });
    }
  }, []);

  const { data: weatherData, isLoading } = useQuery({
    queryKey: ["weather"],
    queryFn: fetchWeather,
  });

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

  const color = weatherData?.current?.temperature
    ? getColorFromTemp(weatherData.current.temperature)
    : "purple";

  React.useEffect(() => {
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

  const handleMultiplayerUpdate = React.useCallback((state: { x: number; y: number; color: string }) => {
    setPos([state.x, state.y]);
  }, []);

  const { emitMove } = useMultiplayer(multiplayerMode, handleMultiplayerUpdate);

  const addToHistory = (newPos: [number, number]) => {
    if (multiplayerMode) {
      emitMove({ x: newPos[0], y: newPos[1], color });
    } else if (user) {
      stateMutation.mutate({ x: newPos[0], y: newPos[1], color });
    }
  };

  const handleSignIn = (username: string, token: string) => {
    setUser({ username, token });
  };

  const handleSignOut = async () => {
    if (multiplayerMode) {
      await saveState({ x: pos[0], y: pos[1], color });
    }
    localStorage.removeItem('auth_token');
    localStorage.removeItem('username');
    setUser(null);
    setPos(INITIAL_POS);
    setHistory([INITIAL_POS]);
    setHistoryIndex(0);
    setMultiplayerMode(false);
  };

  if (!user) {
    return <SignIn onSignIn={handleSignIn} />;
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
    const newPos: [number, number] = [Math.random() * maxX, Math.random() * maxY];
    setPos(newPos);
    addToHistory(newPos);
  };

  const undo = () => {
    if (historyIndex > 0) {
      undoMutation.mutate();
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      redoMutation.mutate();
    }
  };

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
