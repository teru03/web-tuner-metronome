'use client'

import { useEffect, useRef } from 'react'

export function useWakeLock(active: boolean) {
  const wakeLockRef = useRef<WakeLockSentinel | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined' || !('wakeLock' in navigator)) {
      return
    }

    let isCancelled = false
    let isRequesting = false

    const releaseWakeLock = async () => {
      const sentinel = wakeLockRef.current
      wakeLockRef.current = null
      if (sentinel && !sentinel.released) {
        try {
          await sentinel.release()
        } catch (error) {
          console.warn('Failed to release wake lock:', error)
        }
      }
    }

    const requestWakeLock = async () => {
      if (
        isCancelled ||
        !active ||
        document.visibilityState !== 'visible' ||
        isRequesting ||
        (wakeLockRef.current && !wakeLockRef.current.released)
      ) {
        return
      }

      isRequesting = true
      try {
        const sentinel = await navigator.wakeLock.request('screen')
        if (isCancelled || !active) {
          await sentinel.release()
          return
        }

        wakeLockRef.current = sentinel
        sentinel.addEventListener('release', () => {
          if (wakeLockRef.current === sentinel) {
            wakeLockRef.current = null
          }
        })
      } catch (error) {
        // Ignored when denied by OS (e.g. Low Power Mode) or unsupported context
        console.warn('Failed to acquire wake lock:', error)
      } finally {
        isRequesting = false
      }
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && active) {
        requestWakeLock()
      }
    }

    if (active) {
      requestWakeLock()
      document.addEventListener('visibilitychange', handleVisibilityChange)
    } else {
      releaseWakeLock()
    }

    return () => {
      isCancelled = true
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      releaseWakeLock()
    }
  }, [active])
}
