import { useCallback } from 'react'
import { useApp } from '../context/AppContext'
import { analyzeFile, getCharts, getInsights } from '../utils/api'

export function useAnalysis() {
  const {
    setAnalysisResult, setNarrative, setCharts,
    setLoadingKey, setError, clearError,
  } = useApp()

  const runAll = useCallback(async (fileId) => {
    // ── 1. Statistical analysis ──────────────────────────────
    setLoadingKey('analyze', true)
    clearError('analyze')
    try {
      const result = await analyzeFile(fileId)
      setAnalysisResult(result)
    } catch (e) {
      setError('analyze', e?.response?.data?.detail || 'Analysis failed.')
      setLoadingKey('analyze', false)
      return
    }
    setLoadingKey('analyze', false)

    // ── 2. Charts (parallel with insights) ───────────────────
    setLoadingKey('charts', true)
    setLoadingKey('insights', true)
    clearError('charts')
    clearError('insights')

    await Promise.allSettled([
      getCharts(fileId)
        .then(c => setCharts(c))
        .catch(e => setError('charts', e?.response?.data?.detail || 'Chart generation failed.'))
        .finally(() => setLoadingKey('charts', false)),

      getInsights(fileId)
        .then(n => setNarrative(n))
        .catch(e => setError('insights', e?.response?.data?.detail || 'AI narrative failed.'))
        .finally(() => setLoadingKey('insights', false)),
    ])
  }, [])

  return { runAll }
}
