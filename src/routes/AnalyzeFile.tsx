import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { analyzeFile } from '@/api/endpoints'
import { useResultsStore } from '@/store/useResultsStore'
import { IconEmotion, IconScale, IconSearch } from '@/components/InfoPanel'

export default function AnalyzeFile() {
  const [file, setFile] = useState<File | null>(null)
  const [extractClaims, setExtractClaims] = useState(true)
  const navigate = useNavigate()
  const { setLoading, setError, setResults, setProgress, setPhase, setStartedAt } = useResultsStore()

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return
    setLoading(true)
    setError(undefined)
    setPhase('Uploading')
    setProgress(0)
    setStartedAt(Date.now())

    let processingTimer: number | null = null
    try {
      const res = await analyzeFile(file, {
        extractClaims,
        onUploadProgress: (pct) => {
          // Map upload to 0-40%
          setProgress(Math.min(40, Math.round((pct / 100) * 40)))
          if (pct >= 100) {
            setPhase('Processing')
            // Start a gentle fake progress up to 90%
            if (!processingTimer) {
              processingTimer = window.setInterval(() => {
                const cur = (useResultsStore.getState().progress || 0)
                setProgress(Math.min(90, cur + 1))
              }, 300) as unknown as number
            }
          }
        },
      })
      if (!res.ok) throw new Error(res.error || 'Analysis failed')
      setResults(res.results)
      navigate('/results')
    } catch (err: any) {
      setError(err.message)
    } finally {
      if (processingTimer) window.clearInterval(processingTimer)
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
          <IconScale />
          <div>
            <h2 className="text-4xl md:text-5xl font-bold">Analyze File</h2>
            <p className="text-textMuted">Upload audio/video → extract audio → transcribe → analyze emotions, bias, and optional facts.</p>
          </div>
        </div>
      </div>

      {/* Split layout for file analysis: large dropzone + steps column */}
      <div className="grid md:grid-cols-2 gap-8">
        {/* Left: Dropzone/form */}
        <form onSubmit={onSubmit} className="glass p-8 min-h-[480px] flex flex-col">
          <div className="border-2 border-dashed border-[hsl(0,84%,60%)]/40 rounded-2xl p-10 text-center flex-1 flex items-center justify-center">
            <div className="w-full">
              <input
                id="file-input"
                type="file"
                accept=".wav,.mp3,.m4a,.flac,.mp4,.avi,.mov,.mkv"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="hidden"
              />
              <label htmlFor="file-input" className="inline-flex items-center justify-center gap-3 glow-ring px-6 py-4 rounded-2xl bg-[hsl(0,84%,60%)]/90 hover:bg-[hsl(0,84%,60%)] text-white font-medium cursor-pointer">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 3v12M7 8l5-5 5 5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M4 15v3a3 3 0 003 3h10a3 3 0 003-3v-3" stroke="#fff" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                <span>{file ? 'Change File' : 'Choose a File'}</span>
              </label>
              {file && (
                <div className="mt-3 text-sm text-textMuted">
                  Selected: <span className="text-white">{file.name}</span>
                </div>
              )}
              <p className="mt-3 text-sm text-textMuted">Supported: WAV, MP3, M4A, FLAC, MP4, AVI, MOV, MKV</p>
            </div>
          </div>
          <label className="mt-6 flex items-center gap-3">
            <input type="checkbox" checked={extractClaims} onChange={(e) => setExtractClaims(e.target.checked)} />
            <span className="text-textMuted">Enable Fact Verification</span>
          </label>
          <div className="mt-6 flex justify-end">
            <button type="submit" disabled={!file} className="glow-ring px-8 py-3 rounded-2xl bg-[hsl(0,84%,60%)] text-white font-medium disabled:opacity-50">Start Analysis</button>
          </div>
        </form>

        {/* Right: Vertical steps with icons */}
        <div className="space-y-4">
          <div className="glass p-5 flex items-start gap-3">
            <IconEmotion size={36} />
            <div>
              <h4 className="font-semibold">Emotion detection</h4>
              <p className="text-textMuted text-sm">Measure tone across segments to understand sentiment and delivery.</p>
            </div>
          </div>
          <div className="glass p-5 flex items-start gap-3">
            <IconScale size={36} />
            <div>
              <h4 className="font-semibold">Bias classification</h4>
              <p className="text-textMuted text-sm">Surface potentially toxic or biased phrasing for review and safety.</p>
            </div>
          </div>
          <div className="glass p-5 flex items-start gap-3">
            <IconSearch size={36} />
            <div>
              <h4 className="font-semibold">Fact verification</h4>
              <p className="text-textMuted text-sm">Extract verifiable claims and assess them against trusted sources.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
