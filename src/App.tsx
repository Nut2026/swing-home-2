import SwingLayer from "./swing/SwingLayer";
import { ObstacleMosaic } from "./obstacle/obstacleMosiac";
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
