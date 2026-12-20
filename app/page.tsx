'use client'

import { useState } from 'react'
import Metronome from './components/Metronome'
import Tuner from './components/Tuner'
import { useWakeLock } from './hooks/useWakeLock'

export default function Home() {
  const [isTunerActive, setIsTunerActive] = useState(false)
  const [isMetronomeActive, setIsMetronomeActive] = useState(false)

  useWakeLock(isTunerActive || isMetronomeActive)

  return (
    <div className="container">
      <Tuner onActiveChange={setIsTunerActive} />
      <Metronome onActiveChange={setIsMetronomeActive} />
    </div>
  )
}