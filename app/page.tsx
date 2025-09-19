'use client'

import { useState, useCallback } from 'react'
import { VoiceOrb, VoiceState } from '@/components/VoiceOrb'
import { useVoiceRecognition } from '@/hooks/useVoiceRecognition'
import { useWakeWord } from '@/hooks/useWakeWord'

export default function Home() {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle')
  const [generatedCode, setGeneratedCode] = useState<string>('')
  const [currentPage, setCurrentPage] = useState<string>('Home')

  const handleCommand = useCallback(async (command: string) => {
    setVoiceState('processing')

    try {
      // TODO: Send command to Claude API for processing
      console.log('Processing command:', command)

      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 2000))

      // TODO: Set generated code from API response
      setGeneratedCode(`// Generated from: "${command}"\n\nexport default function Component() {\n  return <div>Generated component</div>\n}`)

      setVoiceState('idle')
    } catch (error) {
      console.error('Error processing command:', error)
      setVoiceState('error')
      setTimeout(() => setVoiceState('idle'), 3000)
    }
  }, [])

  const {
    isListening,
    transcript,
    startListening,
    stopListening
  } = useVoiceRecognition(handleCommand)

  const { startWakeWordDetection } = useWakeWord(() => {
    startListening()
  })

  const handleOrbClick = useCallback(() => {
    if (isListening) {
      stopListening()
      setVoiceState('idle')
    } else {
      startListening()
      setVoiceState('listening')
    }
  }, [isListening, startListening, stopListening])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Plato</h1>
              <span className="text-sm text-gray-500">Voice-to-Software Platform</span>
            </div>

            {/* Page Selector */}
            <select
              value={currentPage}
              onChange={(e) => setCurrentPage(e.target.value)}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Home">Home</option>
              <option value="Dashboard">Dashboard</option>
              <option value="Settings">Settings</option>
            </select>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Voice Control Section */}
          <div className="flex flex-col items-center justify-center space-y-8 py-16">
            <VoiceOrb
              state={voiceState}
              onClick={handleOrbClick}
              size="lg"
            />

            {/* Transcript Display */}
            {transcript && (
              <div className="w-full max-w-md p-4 bg-white rounded-lg shadow-sm">
                <p className="text-sm text-gray-500 mb-1">You said:</p>
                <p className="text-gray-900">{transcript}</p>
              </div>
            )}

            {/* Instructions */}
            <div className="text-center max-w-md space-y-2">
              <p className="text-gray-600">
                Click the orb or say &quot;Hey Plato&quot; to start
              </p>
              <p className="text-sm text-gray-500">
                Try saying: &quot;Create a login page&quot; or &quot;Build a dashboard with charts&quot;
              </p>
            </div>

            {/* Wake Word Button */}
            <button
              onClick={() => startWakeWordDetection()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Enable Wake Word Detection
            </button>
          </div>

          {/* Preview Section */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="border-b px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900">Preview</h2>
              <p className="text-sm text-gray-500">Live component preview</p>
            </div>

            <div className="p-6 min-h-[500px] bg-gray-50">
              {generatedCode ? (
                <div className="space-y-4">
                  {/* Code Display */}
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                    <pre className="text-sm">
                      <code>{generatedCode}</code>
                    </pre>
                  </div>

                  {/* Component Preview */}
                  <div className="p-4 bg-white rounded-lg border border-gray-200">
                    <p className="text-gray-500 text-center">
                      Component preview will render here
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-gray-400">
                    Generated components will appear here
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}