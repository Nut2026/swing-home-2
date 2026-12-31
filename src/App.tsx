import { useState } from "react";
import SwingLayer from "./swing/SwingLayer";
import { ObstacleMosaic } from "./obstacle/ObstacleMosaic";
import { TextboxLayer } from "./textbox/TextboxLayer";
import { IntroSplash } from "./intro/IntroSplash";
import { MusicToggle } from "./music/MusicToggle";
import multiverseBg from "./assets/images/multiverse/pixel-multiverse.svg";

export default function App() {
  const [started, setStarted] = useState(false);
  const [portalUnlocked, setPortalUnlocked] = useState(false);
  const [phantomUnlocked, setPhantomUnlocked] = useState(false);
  const [introClosed, setIntroClosed] = useState(false);
  const [musicMuted, setMusicMuted] = useState(false);

  return (
    <main className="app">
      {!started ? (
        <div
          className="multiverse-gate"
          onClick={() => setStarted(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setStarted(true);
          }}
        >
          <img
            className="multiverse-gate__image"
            src={multiverseBg}
            alt=""
            draggable={false}
          />
        </div>
      ) : (
        <>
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
          <IntroSplash
            muted={musicMuted}
            onClose={() => setIntroClosed(true)}
          />
          <MusicToggle
            muted={musicMuted}
            onToggle={() => setMusicMuted((prev) => !prev)}
          />
        </>
      )}
    </main>
  );
}
