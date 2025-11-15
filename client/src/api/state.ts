import apiClient from './axios';

interface StateData {
  xPercent: number;
  yPercent: number;
  color: string;
}

export const fetchState = async () => {
  try {
    const { data } = await apiClient.get('/state');
    return data;
  } catch (error: any) {
    if (error.response?.status === 404) return null;
    throw error;
  }
};

export const saveState = async (state: StateData) => {
  const { data } = await apiClient.post('/state', state);
  return data;
};

export const undoState = async () => {
  const { data } = await apiClient.post('/state/undo');
  return data;
};

export const redoState = async () => {
  const { data } = await apiClient.post('/state/redo');
  return data;
};
