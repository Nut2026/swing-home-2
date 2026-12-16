import { useEffect, useRef } from 'react'
import './swing.css'
import { startSwing } from './swing'
import pixelHero from '../assets/images/pixel-hero.svg'

export default function SpideyLayer() {
  const sceneRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!sceneRef.current) return
    const stop = startSwing(sceneRef.current)
    return stop
  }, [])

  return (
    <svg ref={sceneRef} id="scene">
      <path id="web" fill="none" />
      <image id="hero" href={pixelHero}/>
    </svg>
  )
}
