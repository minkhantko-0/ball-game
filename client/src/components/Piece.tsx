import React from "react";

interface PieceProps {
  x: number;
  y: number;
  color: string;
  isLoading: boolean;
}

export default function Piece(props: PieceProps) {
  const { x, y, color, isLoading } = props;
  return (
    <div
      id="piece"
      className={`circle ${isLoading ? "loading" : ""}`}
      style={{ left: x, top: y, backgroundColor: color, borderColor: color }}
    ></div>
  );
}
