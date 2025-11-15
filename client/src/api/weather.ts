import axios from 'axios';

export const fetchWeather = async () => {
  const { data } = await axios.get(
    `${import.meta.env.VITE_WEATHER_API_URL}?access_key=${import.meta.env.VITE_WEATHER_API_KEY}&query=tel%20aviv`
  );
  return data;
};
