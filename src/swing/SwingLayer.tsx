import { useEffect, useRef } from 'react'
import './swing.css'
import { startSwing, startSidekicks } from './swing'
import pixelHero from '../assets/images/pixel-hero/pixel-hero.svg'
import pixelHeroEgg from '../assets/images/pixel-hero/pixel-hero-e2egg.svg'
import pixelHero1 from '../assets/images/pixel-hero/pixel-hero-1.svg'
import pixelHero2 from '../assets/images/pixel-hero/pixel-hero-2.svg'

interface SwingLayerProps {
  muted?: boolean
  unlocked?: boolean
  portalUnlocked?: boolean
  phantomUnlocked?: boolean
}

export default function HeroLayer({
  muted = false,
  unlocked = false,
  portalUnlocked = false,
  phantomUnlocked = false,
}: SwingLayerProps) {
  const sceneRef = useRef<SVGSVGElement>(null)
  const mutedRef = useRef(muted)
  mutedRef.current = muted
  const bothUnlocked = portalUnlocked && phantomUnlocked

  useEffect(() => {
    if (!sceneRef.current) return
    return startSwing(sceneRef.current, () => mutedRef.current)
  }, [])

  useEffect(() => {
    if (!sceneRef.current || !bothUnlocked) return
    return startSidekicks(sceneRef.current, () => mutedRef.current)
  }, [bothUnlocked])

  return (
    <svg ref={sceneRef} id="scene">
      <path id="web" className={unlocked ? 'web web--unlocked' : 'web'} fill="none" />
      <image id="hero" href={unlocked ? pixelHeroEgg : pixelHero} />

      {bothUnlocked && (
        <>
          <path id="web-1" className="web web--sidekick-1" fill="none" />
          <image id="hero-1" className="hero-sidekick" href={pixelHero1} />
          <path id="web-2" className="web web--sidekick-2" fill="none" />
          <image id="hero-2" className="hero-sidekick" href={pixelHero2} />
        </>
      )}
    </svg>
  )
}
