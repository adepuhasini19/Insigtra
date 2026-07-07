import { createContext, useContext, useState } from 'react'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [uploadResult, setUploadResult]   = useState(null)  // UploadResponse
  const [analysisResult, setAnalysisResult] = useState(null) // AnalysisResult
  const [narrative, setNarrative]         = useState(null)  // NarrativeResponse
  const [charts, setCharts]               = useState([])    // ChartData[]
  const [loading, setLoading]             = useState({
    upload: false,
    analyze: false,
    insights: false,
    charts: false,
  })
  const [errors, setErrors] = useState({})

  const setLoadingKey = (key, val) =>
    setLoading(prev => ({ ...prev, [key]: val }))

  const setError = (key, msg) =>
    setErrors(prev => ({ ...prev, [key]: msg }))

  const clearError = (key) =>
    setErrors(prev => { const n = { ...prev }; delete n[key]; return n })

  const resetAll = () => {
    setUploadResult(null)
    setAnalysisResult(null)
    setNarrative(null)
    setCharts([])
    setErrors({})
  }

  return (
    <AppContext.Provider value={{
      uploadResult,   setUploadResult,
      analysisResult, setAnalysisResult,
      narrative,      setNarrative,
      charts,         setCharts,
      loading,        setLoadingKey,
      errors,         setError, clearError,
      resetAll,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}
