import { useState } from 'react'
import LayoutPicker from './components/LayoutPicker'
import Capture from './components/Capture'
import Editor from './components/Editor'

export default function App() {
  const [step, setStep] = useState('layout') // layout | capture | edit
  const [layout, setLayout] = useState('strip4')
  const [photos, setPhotos] = useState([])

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-booth border-b-4 border-ink py-4 text-center">
        <h1 className="font-display text-cream text-3xl tracking-wider">PHOTO BOOTH</h1>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        {step === 'layout' && (
          <LayoutPicker
            onPick={(id) => {
              setLayout(id)
              setStep('capture')
            }}
          />
        )}
        {step === 'capture' && (
          <Capture
            layout={layout}
            onBack={() => setStep('layout')}
            onDone={(shots) => {
              setPhotos(shots)
              setStep('edit')
            }}
          />
        )}
        {step === 'edit' && (
          <Editor
            photos={photos}
            layout={layout}
            onRetake={() => setStep('capture')}
            onRestart={() => setStep('layout')}
          />
        )}
      </main>
    </div>
  )
}