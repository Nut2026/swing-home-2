import SwingLayer from "./swing/SwingLayer";
import ObstaclePanel from "./obstacle/obstacle";

export default function App() {
  return (
    <main className="app">
      <SwingLayer />
      <ObstaclePanel />
    </main>
  );
}
