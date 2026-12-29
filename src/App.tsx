import { useState } from "react";
import SwingLayer from "./swing/SwingLayer";
import { ObstacleMosaic } from "./obstacle/ObstacleMosaic";
import { TextboxLayer } from "./textbox/TextboxLayer";
import { IntroSplash } from "./intro/IntroSplash";

export default function App() {
  const [portalUnlocked, setPortalUnlocked] = useState(false);
  const [phantomUnlocked, setPhantomUnlocked] = useState(false);
  const [introClosed, setIntroClosed] = useState(false);

  return (
    <main className="app">
      {introClosed && <SwingLayer unlocked={phantomUnlocked} />}
      <ObstacleMosaic unlocked={portalUnlocked} />
      <TextboxLayer
        portalUnlocked={portalUnlocked}
        onPortalUnlock={() => setPortalUnlocked(true)}
        onPortalLock={() => setPortalUnlocked(false)}
        phantomUnlocked={phantomUnlocked}
        onPhantomUnlock={() => setPhantomUnlocked(true)}
        onPhantomLock={() => setPhantomUnlocked(false)}
      />
      <IntroSplash onClose={() => setIntroClosed(true)} />
    </main>
  );
}
