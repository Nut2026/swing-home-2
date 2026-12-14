import { useEffect, useRef } from 'react'
import './swing.css'
import { startSwing } from './swing'

export default function SpideyLayer() {
  const sceneRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!sceneRef.current) return
    const stop = startSwing(sceneRef.current)
    return stop
  }, [])

  return (
    <svg ref={sceneRef} id="scene">
      <line id="web" x1="200" y1="0" x2="200" y2="120" />
      <circle id="hero" cx="0" cy="0" r="10" />
    </svg>
  )
}
