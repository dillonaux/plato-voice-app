'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

export type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking' | 'error'

interface VoiceOrbProps {
  state: VoiceState
  onClick?: () => void
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export function VoiceOrb({
  state,
  onClick,
  className,
  size = 'md'
}: VoiceOrbProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | undefined>(undefined)

  const sizeMap = {
    sm: { width: 80, height: 80 },
    md: { width: 120, height: 120 },
    lg: { width: 160, height: 160 }
  }

  const dimensions = sizeMap[size]

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const centerX = dimensions.width / 2
    const centerY = dimensions.height / 2
    const baseRadius = dimensions.width / 4

    let animationTime = 0

    const animate = () => {
      animationTime += 0.016 // ~60fps

      // Clear canvas
      ctx.clearRect(0, 0, dimensions.width, dimensions.height)

      // Base gradient colors based on state
      const colors = {
        idle: ['#94a3b8', '#64748b'],
        listening: ['#3b82f6', '#1d4ed8'],
        processing: ['#8b5cf6', '#6d28d9'],
        speaking: ['#10b981', '#059669'],
        error: ['#ef4444', '#dc2626']
      }

      const stateColors = colors[state]

      // Create gradient
      const gradient = ctx.createRadialGradient(
        centerX, centerY, 0,
        centerX, centerY, baseRadius
      )
      gradient.addColorStop(0, stateColors[0])
      gradient.addColorStop(1, stateColors[1])

      // Draw main orb
      ctx.beginPath()

      if (state === 'listening') {
        // Pulsing effect for listening
        const pulseSize = Math.sin(animationTime * 3) * 5 + baseRadius
        ctx.arc(centerX, centerY, pulseSize, 0, Math.PI * 2)
      } else if (state === 'processing') {
        // Morphing effect for processing
        const points = 8
        ctx.moveTo(
          centerX + baseRadius * Math.cos(0),
          centerY + baseRadius * Math.sin(0)
        )
        for (let i = 0; i <= points; i++) {
          const angle = (i / points) * Math.PI * 2
          const radiusVariation = Math.sin(animationTime * 4 + i) * 5
          const radius = baseRadius + radiusVariation
          const x = centerX + radius * Math.cos(angle + animationTime)
          const y = centerY + radius * Math.sin(angle + animationTime)
          ctx.lineTo(x, y)
        }
      } else if (state === 'speaking') {
        // Wave effect for speaking
        const waveAmplitude = 10
        const waveFrequency = 4
        ctx.beginPath()
        for (let angle = 0; angle <= Math.PI * 2; angle += 0.1) {
          const radiusOffset = Math.sin(angle * waveFrequency + animationTime * 5) * waveAmplitude
          const radius = baseRadius + radiusOffset
          const x = centerX + radius * Math.cos(angle)
          const y = centerY + radius * Math.sin(angle)
          if (angle === 0) {
            ctx.moveTo(x, y)
          } else {
            ctx.lineTo(x, y)
          }
        }
        ctx.closePath()
      } else {
        // Static circle for idle and error
        ctx.arc(centerX, centerY, baseRadius, 0, Math.PI * 2)
      }

      ctx.fillStyle = gradient
      ctx.fill()

      // Add glow effect
      if (state !== 'idle') {
        ctx.shadowBlur = 20
        ctx.shadowColor = stateColors[0]
        ctx.fill()
        ctx.shadowBlur = 0
      }

      // Add inner light
      const innerGradient = ctx.createRadialGradient(
        centerX - baseRadius / 3,
        centerY - baseRadius / 3,
        0,
        centerX,
        centerY,
        baseRadius
      )
      innerGradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)')
      innerGradient.addColorStop(1, 'rgba(255, 255, 255, 0)')

      ctx.beginPath()
      ctx.arc(centerX, centerY, baseRadius * 0.9, 0, Math.PI * 2)
      ctx.fillStyle = innerGradient
      ctx.fill()

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [state, dimensions])

  return (
    <button
      onClick={onClick}
      className={cn(
        'relative inline-flex items-center justify-center transition-transform hover:scale-105 active:scale-95',
        'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded-full',
        className
      )}
      aria-label={`Voice assistant ${state}`}
    >
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="cursor-pointer"
      />

      {/* Status text */}
      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-sm font-medium text-gray-600 whitespace-nowrap">
        {state === 'idle' && 'Say "Hey Plato"'}
        {state === 'listening' && 'Listening...'}
        {state === 'processing' && 'Processing...'}
        {state === 'speaking' && 'Speaking...'}
        {state === 'error' && 'Error occurred'}
      </div>
    </button>
  )
}