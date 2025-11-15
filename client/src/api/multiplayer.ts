import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

export const fetchMultiplayerState = async () => {
  const { data } = await axios.get(`${API_URL}/multiplayer/state`);
  return data;
};

export interface MultiplayerState {
  xPercent: number;
  yPercent: number;
  color: string;
}
