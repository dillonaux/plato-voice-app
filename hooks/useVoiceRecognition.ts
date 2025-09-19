import { useEffect, useRef, useState, useCallback } from 'react'

export type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking' | 'error'

interface UseVoiceRecognitionReturn {
  isListening: boolean
  voiceState: VoiceState
  transcript: string
  error: string | null
  startListening: () => void
  stopListening: () => void
  resetTranscript: () => void
}

export const useVoiceRecognition = (
  onCommand?: (command: string) => void
): UseVoiceRecognitionReturn => {
  const [isListening, setIsListening] = useState(false)
  const [voiceState, setVoiceState] = useState<VoiceState>('idle')
  const [transcript, setTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined)

  useEffect(() => {
    if (typeof window === 'undefined') return

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition

    if (!SpeechRecognition) {
      setError('Speech recognition is not supported in this browser')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = 'en-US'
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      setIsListening(true)
      setVoiceState('listening')
      setError(null)

      // Set timeout for 10 seconds
      timeoutRef.current = setTimeout(() => {
        if (recognitionRef.current) {
          recognitionRef.current.stop()
        }
      }, 10000)
    }

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const current = event.resultIndex
      const transcript = event.results[current][0].transcript
      setTranscript(transcript)

      if (event.results[current].isFinal) {
        setVoiceState('processing')
        if (onCommand) {
          onCommand(transcript)
        }

        // Clear timeout when we get final result
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current)
        }
      }
    }

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      setError(`Speech recognition error: ${event.error}`)
      setVoiceState('error')
      setIsListening(false)

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }

    recognition.onend = () => {
      setIsListening(false)
      if (voiceState !== 'error' && voiceState !== 'processing') {
        setVoiceState('idle')
      }

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }

    recognitionRef.current = recognition

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [onCommand, voiceState])

  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      setTranscript('')
      recognitionRef.current.start()
    }
  }, [isListening])

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop()
    }
  }, [isListening])

  const resetTranscript = useCallback(() => {
    setTranscript('')
  }, [])

  return {
    isListening,
    voiceState,
    transcript,
    error,
    startListening,
    stopListening,
    resetTranscript
  }
}