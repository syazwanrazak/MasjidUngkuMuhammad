'use client'
import { useState, useEffect, useRef } from 'react'
import { Timestamp } from 'firebase/firestore'
import { getGallery, addGalleryItem, deleteGalleryItem } from '@/lib/firebase/firestore'
import { uploadFile, deleteFile, galleryPath } from '@/lib/firebase/storage'
import type { GalleryItem } from '@/types'

export default function AdminGaleriPage() {
  const [items, setItems] = useState<GalleryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [caption, setCaption] = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function load() {
    setLoading(true)
    getGallery().then(setItems).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  async function handleUpload(files: FileList) {
    setUploading(true)
    try {
      for (const file of Array.from(files)) {
        const isVideo = file.type.startsWith('video/')
        const url = await uploadFile(galleryPath(file.name), file)
        await addGalleryItem({
          url, caption, type: isVideo ? 'video' : 'image',
          uploadedAt: Timestamp.now(),
        })
        setCaption('')
      }
      load()
    } catch {
      alert('Gagal muat naik.')
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete(item: GalleryItem) {
    if (!confirm('Padam item ini?')) return
    setDeleting(item.id)
    try {
      await deleteFile(item.url)
      await deleteGalleryItem(item.id)
      load()
    } catch {
      alert('Gagal memadam.')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontFamily: 'var(--f-display)', fontWeight: 500, color: 'var(--c-teal-dk)' }}>Galeri</h1>
        <div style={{ fontSize: 13, color: '#6b7280' }}>{items.length} item</div>
      </div>

      {/* Upload zone */}
      <div style={{ background: '#fff', border: '2px dashed #d1d5db', borderRadius: 8, padding: '32px', marginBottom: 28, textAlign: 'center' }}>
        <div style={{ marginBottom: 16 }}>
          <input
            value={caption} onChange={e => setCaption(e.target.value)}
            placeholder="Kapsyen (pilihan)"
            style={{ padding: '8px 14px', fontSize: 13, border: '1px solid #d1d5db', borderRadius: 6, width: 300, marginBottom: 16, display: 'block', margin: '0 auto 12px' }}
          />
        </div>
        <button
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          style={{
            padding: '12px 24px', background: uploading ? '#6b7280' : 'var(--c-teal)',
            color: 'var(--c-cream)', border: 'none', borderRadius: 6, fontSize: 14,
            fontWeight: 600, cursor: uploading ? 'not-allowed' : 'pointer',
          }}
        >
          {uploading ? 'Memuat naik…' : 'Pilih Gambar / Video'}
        </button>
        <div style={{ marginTop: 10, fontSize: 12, color: '#6b7280' }}>Sokongan: JPG, PNG, GIF, MP4</div>
        <input
          ref={fileRef} type="file" multiple
          accept="image/*,video/*"
          style={{ display: 'none' }}
          onChange={e => e.target.files && handleUpload(e.target.files)}
        />
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} style={{ aspectRatio: '4/3', background: '#f3f4f6', borderRadius: 8 }} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div style={{ padding: 48, textAlign: 'center', color: '#6b7280' }}>Galeri kosong. Muat naik gambar pertama anda!</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
          {items.map(item => (
            <div key={item.id} style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', border: '1px solid #e5e7eb', background: '#f9fafb' }}>
              {item.type === 'video' ? (
                <video src={item.url} style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', display: 'block' }} muted />
              ) : (
                <img src={item.url} alt={item.caption} style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', display: 'block' }} loading="lazy" />
              )}
              {item.caption && (
                <div style={{ padding: '6px 10px', fontSize: 11, color: '#6b7280', background: '#fff', borderTop: '1px solid #f3f4f6' }}>
                  {item.caption}
                </div>
              )}
              <button
                onClick={() => handleDelete(item)}
                disabled={deleting === item.id}
                style={{
                  position: 'absolute', top: 6, right: 6,
                  width: 26, height: 26, borderRadius: 13,
                  background: 'rgba(220,38,38,0.9)', border: 'none',
                  color: '#fff', fontSize: 14, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                {deleting === item.id ? '…' : '×'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
