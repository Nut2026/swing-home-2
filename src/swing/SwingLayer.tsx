import { useEffect, useRef } from 'react'
import './swing.css'
import { startSwing } from './swing'
import pixelHero from '../assets/images/pixel-hero/pixel-hero.svg'
import pixelHeroEgg from '../assets/images/pixel-hero/pixel-hero-e2egg.svg'

interface SwingLayerProps {
  unlocked?: boolean
}

export default function HeroLayer({ unlocked = false }: SwingLayerProps) {
  const sceneRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!sceneRef.current) return
    const stop = startSwing(sceneRef.current)
    return stop
  }, [])

  return (
    <svg ref={sceneRef} id="scene">
      <path id="web" className={unlocked ? 'web web--unlocked' : 'web'} fill="none" />
      <image id="hero" href={unlocked ? pixelHeroEgg : pixelHero} />
    </svg>
  )
}
