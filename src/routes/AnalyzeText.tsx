import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { analyzeText } from '@/api/endpoints'
import { useResultsStore } from '@/store/useResultsStore'
import { IconEmotion, IconScale, IconSearch } from '@/components/InfoPanel'

export default function AnalyzeText() {
  const [text, setText] = useState('')
  const [extractClaims, setExtractClaims] = useState(true)
  const navigate = useNavigate()
  const { setLoading, setError, setResults, setProgress, setPhase, setStartedAt } = useResultsStore()

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    setLoading(true)
    setError(undefined)
    setPhase('Processing')
    setProgress(10)
    setStartedAt(Date.now())

    // pseudo progress to 90%
    const timer = window.setInterval(() => {
      const cur = (useResultsStore.getState().progress || 0)
      setProgress(Math.min(90, cur + 1))
    }, 300) as unknown as number

    try {
      const res = await analyzeText(text, extractClaims)
      if (!res.ok) throw new Error(res.error || 'Analysis failed')
      setResults(res.results)
      navigate('/results')
    } catch (err: any) {
      setError(err.message)
    } finally {
      window.clearInterval(timer)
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
          <IconSearch />
          <div>
            <h2 className="text-4xl md:text-5xl font-bold">Analyze Text</h2>
            <p className="text-textMuted">Paste text → run Emotion, Bias, and optional Fact checks — no audio required.</p>
          </div>
        </div>
      </div>

      {/* Distinct layout: editor left, live metrics right */}
      <div className="grid md:grid-cols-3 gap-8">
        {/* Editor (2/3) */}
        <div className="md:col-span-2">
          <form onSubmit={onSubmit} className="glass p-8 min-h-[460px]">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste or type your text here..."
              className="w-full h-80 p-4 rounded-lg bg-black/40 border border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <div className="mt-4 flex items-center justify-between gap-4">
              <label className="flex items-center gap-3">
                <input type="checkbox" checked={extractClaims} onChange={(e) => setExtractClaims(e.target.checked)} />
                <span className="text-textMuted">Enable Fact Verification</span>
              </label>
              <button type="submit" disabled={!text.trim()} className="px-8 py-3 rounded-lg bg-primary text-white disabled:opacity-50">
                Start Analysis
              </button>
            </div>
          </form>
        </div>

        {/* Metrics (1/3) */}
        <div className="space-y-4">
          <div className="glass p-5 text-center">
            <div className="text-textMuted text-sm">Characters</div>
            <div className="text-3xl font-semibold">{text.length}</div>
          </div>
          <div className="glass p-5 text-center">
            <div className="text-textMuted text-sm">Words</div>
            <div className="text-3xl font-semibold">{text.trim() ? text.trim().split(/\s+/).length : 0}</div>
          </div>
          <div className="glass p-5 text-center">
            <div className="text-textMuted text-sm">Sentences</div>
            <div className="text-3xl font-semibold">{text ? (text.match(/[^.!?]+[.!?]+/g)?.length || 1) : 0}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
