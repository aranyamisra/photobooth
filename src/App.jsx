import { useState } from 'react'
import { APP_NAME } from './config'
import Landing from './components/Landing'
import LayoutPicker from './components/LayoutPicker'
import Capture from './components/Capture'
import Editor from './components/Editor'

export default function App() {
  const [step, setStep] = useState('landing') // landing | layout | capture | edit
  const [layout, setLayout] = useState('strip4')
  const [photos, setPhotos] = useState([])
  const [retakeIndex, setRetakeIndex] = useState(null) // null = full strip, number = one frame
  const [settings, setSettings] = useState({ countdown: 3, sound: true })

  const finishCapture = (shots) => {
    if (retakeIndex !== null) {
      setPhotos((prev) => prev.map((p, i) => (i === retakeIndex ? shots[0] : p)))
    } else {
      setPhotos(shots)
    }
    setRetakeIndex(null)
    setStep('edit')
  }

  const backFromCapture = () => {
    setRetakeIndex(null)
    setStep(photos.length ? 'edit' : 'layout')
  }

  const onLanding = step === 'landing'

  return (
    <div className="min-h-screen flex flex-col">
      {!onLanding && (
        <header className="bg-booth border-b-4 border-ink py-4 text-center">
          <button
            onClick={() => setStep('landing')}
            className="font-display text-cream text-3xl tracking-wider cursor-pointer"
          >
            {APP_NAME.toUpperCase()}
          </button>
        </header>
      )}

      <main className={onLanding ? 'flex-1' : 'flex-1 flex items-center justify-center p-6'}>
        {step === 'landing' && <Landing onStart={() => setStep('layout')} />}

        {step === 'layout' && (
          <LayoutPicker
            onPick={(id) => {
              setLayout(id)
              setPhotos([])
              setStep('capture')
            }}
          />
        )}

        {step === 'capture' && (
          <Capture
            key={retakeIndex ?? 'all'}
            layout={layout}
            retakeIndex={retakeIndex}
            settings={settings}
            onSettings={setSettings}
            onBack={backFromCapture}
            onDone={finishCapture}
          />
        )}

        {/* Kept mounted (just hidden) while retaking, so your filter, caption and border stay put */}
        {photos.length > 0 && (
          <div className={step === 'edit' ? '' : 'hidden'}>
            <Editor
              photos={photos}
              layout={layout}
              onRetake={() => {
                setRetakeIndex(null)
                setStep('capture')
              }}
              onRetakeFrame={(i) => {
                setRetakeIndex(i)
                setStep('capture')
              }}
              onRestart={() => {
                setPhotos([])
                setStep('layout')
              }}
            />
          </div>
        )}
      </main>
    </div>
  )
}