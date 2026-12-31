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

  function handleIntroClose() {
    setIntroClosed(true);
    setMusicMuted(false);
  }

  return (
    <main className="app">
      {!started ? (
        <div
          className="multiverse-gate"
          onClick={() => setStarted(true)}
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
          {introClosed && (
            <SwingLayer
              muted={musicMuted}
              // e2egg unlock
              unlocked={portalUnlocked && phantomUnlocked}
              // e2egg both unlocked
              portalUnlocked={portalUnlocked}
              phantomUnlocked={phantomUnlocked}
            />
          )}
          <ObstacleMosaic unlocked={portalUnlocked} />
          <TextboxLayer
            visible={introClosed}
            muted={musicMuted}
            portalUnlocked={portalUnlocked}
            onPortalUnlock={() => setPortalUnlocked(true)}
            onPortalLock={() => setPortalUnlocked(false)}
            phantomUnlocked={phantomUnlocked}
            onPhantomUnlock={() => setPhantomUnlocked(true)}
            onPhantomLock={() => setPhantomUnlocked(false)}
          />
          <IntroSplash
            muted={musicMuted}
            onClose={handleIntroClose}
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
