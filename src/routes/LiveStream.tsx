import { useEffect, useRef, useState } from 'react'
import { analyzeFile } from '@/api/endpoints'
import { useResultsStore } from '@/store/useResultsStore'
import { useNavigate } from 'react-router-dom'
import InfoPanel, { IconEmotion, IconScale, IconSearch } from '@/components/InfoPanel'

export default function LiveStream() {
  const [supported, setSupported] = useState<boolean>(true)
  const [recording, setRecording] = useState<boolean>(false)
  const [error, setError] = useState<string>()
  const [durationSec, setDurationSec] = useState<number>(0)
  const [extractClaims, setExtractClaims] = useState<boolean>(true)

  const mediaRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<BlobPart[]>([])
  const timerRef = useRef<number | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const navigate = useNavigate()
  const { setLoading, setError: setGlobalError, setResults, setProgress, setPhase, setStartedAt } = useResultsStore()

  useEffect(() => {
    if (!('MediaRecorder' in window)) {
      setSupported(false)
    }
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
      mediaRef.current?.stop()
      streamRef.current?.getTracks().forEach(t => t.stop())
    }
  }, [])

  const start = async () => {
    setError(undefined)
    setDurationSec(0)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      // Prefer opus in webm; widely supported in Chromium
      const options: MediaRecorderOptions = { mimeType: 'audio/webm;codecs=opus' }
      const recorder = new MediaRecorder(stream, options)
      mediaRef.current = recorder
      chunksRef.current = []

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data)
        }
      }
      recorder.onstop = () => {
        // Nothing extra here; upload happens when user clicks Stop
      }

      recorder.start(1000)
      setRecording(true)
      timerRef.current = window.setInterval(() => setDurationSec((s) => s + 1), 1000)
    } catch (e: any) {
      setError(e?.message || 'Failed to access microphone')
    }
  }

  const stop = async () => {
    try {
      mediaRef.current?.stop()
      streamRef.current?.getTracks().forEach(t => t.stop())
      if (timerRef.current) window.clearInterval(timerRef.current)
      setRecording(false)

      // Build a single blob from recorded chunks
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
      if (blob.size === 0) {
        setError('No audio captured')
        return
      }

      // Name with a supported extension. Backend checks extension only, FFmpeg will decode by content.
      const file = new File([blob], 'live_capture.webm', { type: 'audio/webm' })

      // Upload to backend just like file analysis
      setLoading(true)
      setGlobalError(undefined)
      setPhase('Uploading')
      setProgress(0)
      setStartedAt(Date.now())
      let processingTimer: number | null = null
      const res = await analyzeFile(file, {
        extractClaims,
        onUploadProgress: (pct) => {
          setProgress(Math.min(40, Math.round((pct / 100) * 40)))
          if (pct >= 100 && !processingTimer) {
            setPhase('Processing')
            processingTimer = window.setInterval(() => {
              const cur = (useResultsStore.getState().progress || 0)
              setProgress(Math.min(90, cur + 1))
            }, 300) as unknown as number
          }
        },
      })
      if (!res.ok) throw new Error(res.error || 'Analysis failed')
      setResults(res.results)
      navigate('/results')
    } catch (e: any) {
      setGlobalError(e?.message || 'Live analysis failed')
      setError(e?.message || 'Live analysis failed')
    } finally {
      setPhase('Finalizing')
      setProgress(100)
      setLoading(false)
      setStartedAt(undefined)
    }
  }

  return (
    <div className="max-w-screen-2xl mx-auto">
      {/* Hero banner */}
      <div className="gradient-banner px-8 py-6 mb-6">
        <div className="flex items-center gap-3">
          <IconEmotion />
          <div>
            <h2 className="text-4xl md:text-5xl font-bold">Live (Record & Analyze)</h2>
            <p className="text-textMuted">Capture microphone audio, then analyze the full buffer with the same pipeline.</p>
          </div>
        </div>
      </div>
      {!supported && (
        <div className="text-red-400">Your browser does not support MediaRecorder.</div>
      )}

      {/* Distinct layout: horizontal controls bar + two-column info */}
      <div className="glass p-4 mb-6 flex flex-wrap items-center gap-3">
        <button onClick={start} className="px-8 py-3 rounded-lg bg-primary text-white disabled:opacity-50" disabled={!supported || recording}>Start</button>
        <button onClick={stop} className="px-8 py-3 rounded-lg border border-primary/50 text-white" disabled={!recording}>Stop & Analyze</button>
        <span className="ml-auto text-textMuted">Duration: {durationSec}s</span>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={extractClaims} onChange={(e) => setExtractClaims(e.target.checked)} />
          <span className="text-sm text-textMuted">Enable Fact Verification</span>
        </label>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="glass p-8 min-h-[360px]">
          <p className="text-textMuted">
            Record audio from your mic, then analyze the full buffer — similar to the Streamlit app’s full-buffer analysis.
          </p>
          <div className="mt-4 flex items-center gap-4">
            <span className="text-sm text-textMuted">Duration: {durationSec}s</span>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={extractClaims} onChange={(e) => setExtractClaims(e.target.checked)} />
              <span className="text-sm text-textMuted">Enable Fact Verification</span>
            </label>
          </div>
          {recording && <p className="mt-3 text-green-400">Recording... speak naturally.</p>}
          {error && <p className="mt-3 text-red-400">{error}</p>}
        </div>
        <div className="space-y-4">
          <div className="glass p-5">
            <h4 className="font-semibold mb-2">Recording Tips</h4>
            <ul className="list-disc pl-5 text-textMuted text-sm space-y-1">
              <li>Speak clearly at a normal volume.</li>
              <li>Minimize background noise.</li>
              <li>Pause between sentences for best segmentation.</li>
            </ul>
          </div>
          <div className="glass p-5">
            <h4 className="font-semibold mb-2">What Gets Analyzed</h4>
            <p className="text-textMuted text-sm">Emotion, Bias, and optional Fact verification are applied to the transcript created from your recorded audio.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
