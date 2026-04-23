import { useState, useCallback, useRef } from 'react'
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition'

interface UseVoiceRecognitionProps {
  triggerWord: string
  onTrigger: () => void
  onWordRecorded?: (word: string) => void
}

function clean(s: string): string {
  return s.replace(/[\u064B-\u065F]/g, '').trim()
}

function isSimilar(a: string, b: string): boolean {
  if (!a || !b) return false
  const ca = clean(a)
  const cb = clean(b)
  if (ca === cb) return true
  if (ca.includes(cb) || cb.includes(ca)) return true
  if (Math.abs(ca.length - cb.length) > 2) return false
  let diff = 0
  const longer = ca.length >= cb.length ? ca : cb
  const shorter = ca.length < cb.length ? ca : cb
  for (let i = 0; i < shorter.length; i++) {
    if (longer[i] !== shorter[i]) diff++
    if (diff > 1) return false
  }
  return true
}

export function useVoiceRecognition({
  triggerWord,
  onTrigger,
  onWordRecorded,
}: UseVoiceRecognitionProps) {
  const [isListening, setIsListening] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)

  const isRecordingRef = useRef(false)
  const isListeningRef = useRef(false)
  // ← المفتاح: نحفظ آخر نص اتعدّ عليه عشان نشوف الكلمات الجديدة بس
  const lastProcessedRef = useRef('')

  useSpeechRecognitionEvent('result', (event) => {
    const text = clean(event.results[0]?.transcript ?? '')
    setTranscript(text)

    // وضع التسجيل — خد أول كلمة
    if (isRecordingRef.current && text) {
      const firstWord = text.split(' ')[0]
      onWordRecorded?.(firstWord)
      isRecordingRef.current = false
      setIsRecording(false)
      ExpoSpeechRecognitionModule.stop()
      return
    }

    // وضع الاستماع — شوف الكلمات الجديدة بس
    if (isListeningRef.current && triggerWord) {
      const prev = lastProcessedRef.current
      // الكلمات الجديدة اللي مجاتش في الـ result السابق
      const newPart = text.startsWith(prev)
        ? text.slice(prev.length).trim()
        : text

      if (newPart) {
        const newWords = newPart.split(' ').filter(Boolean)
        const triggered = newWords.some(word => isSimilar(word, triggerWord))
        if (triggered) {
          onTrigger()
          // بعد ما نعدّ، احفظ النص الحالي عشان مننعدّش تاني
          lastProcessedRef.current = text
        }
      }
    }
  })

  useSpeechRecognitionEvent('error', (event) => {
    setError(event.error)
    setIsListening(false)
    setIsRecording(false)
    isListeningRef.current = false
    isRecordingRef.current = false
  })

  useSpeechRecognitionEvent('end', () => {
    if (isListeningRef.current && !isRecordingRef.current) {
      // reset الـ lastProcessed عند كل جلسة جديدة
      lastProcessedRef.current = ''
      ExpoSpeechRecognitionModule.start({
        lang: 'ar-EG',
        continuous: true,
        interimResults: true,
      })
    }
  })

  const requestPermission = async (): Promise<boolean> => {
    const { granted } = await ExpoSpeechRecognitionModule.requestPermissionsAsync()
    if (!granted) {
      setError('Microphone permission denied')
      return false
    }
    return true
  }

  const startRecording = useCallback(async () => {
    setError(null)
    setTranscript('')
    const ok = await requestPermission()
    if (!ok) return
    isRecordingRef.current = true
    setIsRecording(true)
    ExpoSpeechRecognitionModule.start({
      lang: 'ar-EG',
      continuous: false,
      interimResults: false,
    })
  }, [])

  const stopRecording = useCallback(() => {
    ExpoSpeechRecognitionModule.stop()
    isRecordingRef.current = false
    setIsRecording(false)
  }, [])

  const startListening = useCallback(async () => {
    setError(null)
    setTranscript('')
    lastProcessedRef.current = ''  // ← reset عند البداية
    const ok = await requestPermission()
    if (!ok) return
    isListeningRef.current = true
    setIsListening(true)
    ExpoSpeechRecognitionModule.start({
      lang: 'ar-EG',
      continuous: true,
      interimResults: true,
    })
  }, [])

  const stopListening = useCallback(() => {
    ExpoSpeechRecognitionModule.stop()
    isListeningRef.current = false
    lastProcessedRef.current = ''
    setIsListening(false)
    setTranscript('')
  }, [])

  return {
    isListening, isRecording, transcript, error,
    startListening, stopListening,
    startRecording, stopRecording,
  }
}