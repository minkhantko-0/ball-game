import React from "react";

interface ControlsProps {
  moveDelta: (x: number, y: number) => void;
  reset: () => void;
  randomize: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export default function Controls({
  moveDelta,
  reset,
  randomize,
  undo,
  redo,
  canUndo,
  canRedo,
}: ControlsProps) {
  return (
    <div id="controls-wrapper">
      <button
        id="btn-up"
        className="btn-arrow"
        onClick={() => moveDelta(0, -100)}
      >
        U
      </button>
      <br />
      <button
        id="btn-left"
        className="btn-arrow"
        onClick={() => moveDelta(-100, 0)}
      >
        L
      </button>
      <button
        id="btn-right"
        className="btn-arrow"
        onClick={() => moveDelta(100, -0)}
      >
        R
      </button>
      <br />
      <button
        id="btn-down"
        className="btn-arrow"
        onClick={() => moveDelta(0, 100)}
      >
        D
      </button>
      <br />
      <br />
      <button className="btn-action" onClick={reset}>
        Reset
      </button>
      <br />
      <button className="btn-action" onClick={randomize}>
        Randomize
      </button>
      <br />
      <br />
      <button className="btn-action" onClick={undo} disabled={!canUndo}>
        Undo
      </button>
      <br />
      <button className="btn-action" onClick={redo} disabled={!canRedo}>
        Redo
      </button>
    </div>
  );
}
