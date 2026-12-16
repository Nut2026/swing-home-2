import SwingLayer from "./swing/SwingLayer";
import { ObstacleMosaic } from "./obstacle/ObstacleMosaic";
import { TextboxLayer } from "./textbox/TextboxLayer";

export default function App() {
  return (
    <main className="app">
      <SwingLayer />
      <ObstacleMosaic />
      <TextboxLayer />
    </main>
  );
}
