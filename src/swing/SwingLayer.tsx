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
      <path id="web" fill="none" />
      <circle id="hero" cx="0" cy="0" r="10" />
    </svg>
  )
}
