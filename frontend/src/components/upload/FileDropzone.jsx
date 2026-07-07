import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { UploadCloud, FileText, X, CheckCircle2 } from 'lucide-react'
import { fileSize } from '../../utils/formatters'
import './FileDropzone.css'

const ACCEPT = {
  'text/csv':                                            ['.csv'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'application/vnd.ms-excel':                           ['.xls'],
  'application/json':                                   ['.json'],
}

export default function FileDropzone({ onFile, disabled }) {
  const [selected, setSelected] = useState(null)

  const onDrop = useCallback((accepted) => {
    if (!accepted.length) return
    const f = accepted[0]
    setSelected(f)
    onFile(f)
  }, [onFile])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPT,
    maxFiles: 1,
    disabled,
  })

  const clear = (e) => {
    e.stopPropagation()
    setSelected(null)
    onFile(null)
  }

  return (
    <div
      {...getRootProps()}
      className={[
        'dropzone',
        isDragActive ? 'drag-active' : '',
        selected ? 'has-file' : '',
        disabled ? 'disabled' : '',
      ].join(' ')}
    >
      <input {...getInputProps()} />

      {selected ? (
        <div className="dropzone-file">
          <CheckCircle2 size={28} color="var(--accent)" />
          <div className="dropzone-file-info">
            <span className="dropzone-filename">{selected.name}</span>
            <span className="dropzone-filesize">{fileSize(selected.size)}</span>
          </div>
          {!disabled && (
            <button className="dropzone-clear" onClick={clear} title="Remove file">
              <X size={16} />
            </button>
          )}
        </div>
      ) : (
        <div className="dropzone-prompt">
          <div className="dropzone-icon">
            <UploadCloud size={32} color="var(--accent)" strokeWidth={1.5} />
          </div>
          <p className="dropzone-title">
            {isDragActive ? 'Drop it here…' : 'Drag & drop your dataset'}
          </p>
          <p className="dropzone-sub">or <span className="dropzone-link">click to browse</span></p>
          <div className="dropzone-formats">
            <FileText size={12} />
            CSV · XLSX · JSON — up to 50 MB
          </div>
        </div>
      )}
    </div>
  )
}
