import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { db, storage } from '../firebase'
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  serverTimestamp,
  updateDoc,
  deleteDoc
} from 'firebase/firestore'
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject
} from 'firebase/storage'
import { useAuth } from '../hooks/useAuth'
import {
  ArrowLeft,
  UploadCloud,
  FileText,
  Trash2,
  Download
} from 'lucide-react'

export default function ProjectDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [project, setProject] = useState(null)
  const [files, setFiles] = useState([])
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    getDoc(doc(db, 'projects', id)).then(snap => {
      if (snap.exists()) setProject({ id: snap.id, ...snap.data() })
    })

    const q = query(collection(db, 'files'), where('projectId', '==', id))
    const unsubscribe = onSnapshot(q, snap => {
      setFiles(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    })
    return () => unsubscribe()
  }, [id])

  const handleUpload = async e => {
    const fileList = Array.from(e.target.files)
    if (fileList.length === 0) return

    setUploading(true)

    try {
      for (const file of fileList) {
        const storageRef = ref(
          storage,
          `projects/${id}/${user.uid}/${file.name}`
        )
        const metadata = {
          contentType: file.type
            ? `${file.type}; charset=utf-8`
            : 'application/octet-stream'
        }

        const snapshot = await uploadBytes(storageRef, file, metadata)
        const downloadUrl = await getDownloadURL(snapshot.ref)

        // Save to db
        await addDoc(collection(db, 'files'), {
          name: file.name,
          size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
          url: downloadUrl,
          projectId: id,
          userId: user.uid,
          createdAt: serverTimestamp(),
          storagePath: `projects/${id}/${user.uid}/${file.name}`
        })
      }

      const newCount = files.length + fileList.length
      await updateDoc(doc(db, 'projects', id), { fileCount: newCount })
    } catch (error) {
      console.error(error)
      alert('Upload Failed: ' + error.message)
    } finally {
      setUploading(false)
      e.target.value = null
    }
  }

  const handleDelete = async file => {
    if (!confirm(`Are you sure you want to delete ${file.name}?`)) return

    try {
      const path = file.storagePath || `projects/${id}/${user.uid}/${file.name}`
      const fileRef = ref(storage, path)
      await deleteObject(fileRef).catch(err =>
        console.log('File not found in storage, skipping...', err)
      )
      await deleteDoc(doc(db, 'files', file.id))
      await updateDoc(doc(db, 'projects', id), {
        fileCount: Math.max(0, files.length - 1)
      })
    } catch (error) {
      console.error('Delete Error', error)
      alert('Could not delete file.')
    }
  }

  if (!project) return <div style={{ padding: '3rem' }}>Loading Project...</div>

  return (
    <div>
      <div className='detail-header'>
        <div>
          <Link to='/' className='back-link'>
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <h1
            className='page-title text-truncate'
            style={{ maxWidth: '400px' }}
          >
            {project.title}
          </h1>
        </div>

        <label
          className='btn btn-primary'
          style={{
            cursor: uploading ? 'not-allowed' : 'pointer',
            opacity: uploading ? 0.7 : 1
          }}
        >
          <UploadCloud size={18} />
          {uploading ? 'Uploading...' : 'Upload File'}
          <input
            type='file'
            multiple
            hidden
            onChange={handleUpload}
            disabled={uploading}
          />
        </label>
      </div>

      {/* FILE TABLE */}
      <div className='file-panel'>
        <div className='file-header'>
          <div>File Name</div>
          <div>Size</div>
          <div style={{ textAlign: 'right' }}>Actions</div>
        </div>

        <div className='file-list'>
          {files.map(file => (
            <div key={file.id} className='file-row'>
              <div className='file-name'>
                <div className='file-icon-box'>
                  <FileText size={18} />
                </div>
                {file.name}
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {file.size}
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: '0.5rem',
                  justifyContent: 'flex-end'
                }}
              >
                {/* Download Button opens the Storage URL */}
                <a
                  href={file.url}
                  target='_blank'
                  rel='noreferrer'
                  className='btn-ghost'
                  title='Download'
                  style={{ padding: '0.5rem' }}
                >
                  <Download size={18} />
                </a>
                <button
                  onClick={() => handleDelete(file)}
                  className='btn-ghost'
                  title='Delete'
                  style={{ padding: '0.5rem', color: '#EF4444' }}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}

          {files.length === 0 && (
            <div
              style={{
                padding: '4rem',
                textAlign: 'center',
                color: 'var(--text-muted)'
              }}
            >
              <p style={{ marginBottom: '0.5rem' }}>No files yet.</p>
              <p style={{ fontSize: '0.8rem' }}>
                Upload documents, images, or assets.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
