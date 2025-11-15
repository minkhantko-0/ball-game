export const getColorFromTemp = (temp: number): string => {
  if (temp < 10) return "blue";
  if (temp < 20) return "green";
  if (temp < 30) return "yellow";
  return "red";
};
