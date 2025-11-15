import { PIECE_SIZE } from '../constants';

export const pixelsToPercent = (x: number, y: number): [number, number] => {
  const maxX = window.innerWidth - PIECE_SIZE;
  const maxY = window.innerHeight - PIECE_SIZE;
  return [
    maxX > 0 ? (x / maxX) * 100 : 0,
    maxY > 0 ? (y / maxY) * 100 : 0
  ];
};

export const percentToPixels = (xPercent: number, yPercent: number): [number, number] => {
  const maxX = window.innerWidth - PIECE_SIZE;
  const maxY = window.innerHeight - PIECE_SIZE;
  return [
    Math.max(0, Math.min((xPercent / 100) * maxX, maxX)),
    Math.max(0, Math.min((yPercent / 100) * maxY, maxY))
  ];
};
