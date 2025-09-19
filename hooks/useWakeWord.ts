import { useEffect, useRef, useState, useCallback } from 'react'

const WAKE_WORDS = ['hey plato', 'plato', 'hello plato']

export const useWakeWord = (
  onWakeWordDetected?: () => void
): {
  isActive: boolean
  startWakeWordDetection: () => void
  stopWakeWordDetection: () => void
} => {
  const [isActive, setIsActive] = useState(false)
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition

    if (!SpeechRecognition) {
      console.error('Speech recognition is not supported')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const current = event.resultIndex
      const transcript = event.results[current][0].transcript.toLowerCase()

      // Check if any wake word is detected
      const wakeWordDetected = WAKE_WORDS.some(word => transcript.includes(word))

      if (wakeWordDetected && event.results[current].isFinal) {
        // Stop wake word detection
        recognition.stop()
        setIsActive(false)

        // Trigger callback
        if (onWakeWordDetected) {
          onWakeWordDetected()
        }
      }
    }

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Wake word detection error:', event.error)

      // Restart on error
      if (isActive && event.error !== 'aborted') {
        setTimeout(() => {
          if (recognitionRef.current) {
            recognitionRef.current.start()
          }
        }, 1000)
      }
    }

    recognition.onend = () => {
      // Restart if still active
      if (isActive) {
        setTimeout(() => {
          if (recognitionRef.current) {
            recognitionRef.current.start()
          }
        }, 100)
      }
    }

    recognitionRef.current = recognition

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [isActive, onWakeWordDetected])

  const startWakeWordDetection = useCallback(() => {
    if (recognitionRef.current && !isActive) {
      setIsActive(true)
      recognitionRef.current.start()
    }
  }, [isActive])

  const stopWakeWordDetection = useCallback(() => {
    if (recognitionRef.current) {
      setIsActive(false)
      recognitionRef.current.stop()
    }
  }, [])

  return {
    isActive,
    startWakeWordDetection,
    stopWakeWordDetection
  }
}