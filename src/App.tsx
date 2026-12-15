import SwingLayer from "./swing/SwingLayer";
import { ObstacleMosaic } from "./obstacle/obstacleMosiac";

export default function App() {
  return (
    <main className="app">
      <SwingLayer />
      <ObstacleMosaic />
    </main>
  );
}
