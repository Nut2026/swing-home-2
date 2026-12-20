import { useState } from "react";
import SwingLayer from "./swing/SwingLayer";
import { ObstacleMosaic } from "./obstacle/ObstacleMosaic";
import { TextboxLayer } from "./textbox/TextboxLayer";

export default function App() {
  const [portalUnlocked, setPortalUnlocked] = useState(false);

  return (
    <main className="app">
      <SwingLayer />
      <ObstacleMosaic unlocked={portalUnlocked} />
      <TextboxLayer onPortalUnlock={() => setPortalUnlocked(true)} />
    </main>
  );
}
