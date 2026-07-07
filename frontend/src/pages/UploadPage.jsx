import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart2, ArrowRight } from 'lucide-react'
import FileDropzone from '../components/upload/FileDropzone'
import DataPreview from '../components/upload/DataPreview'
import LoadingState from '../components/ui/LoadingState'
import ErrorBanner from '../components/ui/ErrorBanner'
import { useApp } from '../context/AppContext'
import { uploadFile } from '../utils/api'
import './UploadPage.css'

export default function UploadPage() {
  const navigate = useNavigate()
  const { setUploadResult, resetAll, setLoadingKey, loading, setError, clearError, errors } = useApp()
  const [file, setFile] = useState(null)
  const [progress, setProgress] = useState(0)
  const [localResult, setLocalResult] = useState(null)

  const handleFile = (f) => {
    setFile(f)
    setLocalResult(null)
    resetAll()
    clearError('upload')
  }

  const handleUpload = async () => {
    if (!file) return
    setLoadingKey('upload', true)
    clearError('upload')
    setProgress(0)
    try {
      const result = await uploadFile(file, setProgress)
      setUploadResult(result)
      setLocalResult(result)
    } catch (e) {
      setError('upload', e?.response?.data?.detail || 'Upload failed. Please try again.')
    } finally {
      setLoadingKey('upload', false)
    }
  }

  const handleAnalyze = () => {
    if (!localResult) return
    navigate(`/dashboard/${localResult.file_id}`)
  }

  return (
    <div className="upload-page">
      <div className="upload-inner">

        <div className="upload-header">
          <span className="section-tag">Step 1 of 2</span>
          <h1 className="upload-title">Upload your dataset</h1>
          <p className="upload-sub">
            Drop in a CSV, XLSX, or JSON file. We'll analyze it and generate insights in seconds.
          </p>
        </div>

        <div className="upload-card card">
          <FileDropzone onFile={handleFile} disabled={loading.upload} />

          {errors.upload && (
            <ErrorBanner
              message={errors.upload}
              onDismiss={() => clearError('upload')}
            />
          )}

          {loading.upload && (
            <div className="upload-progress">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: progress + '%' }} />
              </div>
              <span className="progress-label">Uploading… {progress}%</span>
            </div>
          )}

          {file && !localResult && !loading.upload && (
            <button
              className="btn btn-primary upload-btn"
              onClick={handleUpload}
              disabled={loading.upload}
            >
              <BarChart2 size={16} />
              Upload & preview
            </button>
          )}
        </div>

        {loading.upload && (
          <LoadingState message="Uploading your file…" sub="Parsing columns and data types" />
        )}

        {localResult && !loading.upload && (
          <div className="upload-result fade-up">
            <div className="upload-result-header">
              <div>
                <h2 className="upload-result-title">Preview — {localResult.filename}</h2>
                <p className="text-muted" style={{ fontSize: 14 }}>
                  File uploaded successfully. Review the data below then click Analyze.
                </p>
              </div>
              <button className="btn btn-primary" onClick={handleAnalyze}>
                Analyze with AI
                <ArrowRight size={16} />
              </button>
            </div>

            <DataPreview uploadResult={localResult} />

            <div className="upload-dtypes">
              <h3 className="dtypes-title">Detected column types</h3>
              <div className="dtypes-grid">
                {localResult.column_names.map(col => (
                  <div key={col} className="dtype-item">
                    <span className="dtype-col">{col}</span>
                    <span className="badge badge-gray dtype-type">
                      {localResult.dtypes[col]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
