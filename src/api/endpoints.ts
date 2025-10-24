import { api } from './client'

export type AnalyzeResponse = {
  ok: boolean
  elapsed_sec?: number
  results?: any
  error?: string
}

export async function health() {
  const { data } = await api.get('/health')
  return data
}

export async function analyzeFile(
  file: File,
  opts?: { extractClaims?: boolean; exportOutputs?: boolean; onUploadProgress?: (pct: number) => void }
) {
  const form = new FormData()
  form.append('file', file)
  form.append('extract_claims', String(opts?.extractClaims !== false))
  form.append('export', String(opts?.exportOutputs === true))
  // Let the browser set the correct multipart boundary header automatically.
  const { data } = await api.post<AnalyzeResponse>('/analyze-file', form, {
    onUploadProgress: (evt) => {
      if (!opts?.onUploadProgress) return
      const e: any = evt as any
      const total = e?.total || 0
      if (total) {
        const pct = Math.round((e.loaded / total) * 100)
        opts.onUploadProgress(pct)
      }
    },
  })
  return data
}

export async function analyzeText(text: string, extractClaims = true) {
  const { data } = await api.post<AnalyzeResponse>('/analyze-text', {
    text,
    extract_claims: extractClaims,
  })
  return data
}
