import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage'
import { storage } from './config'

export async function uploadFile(path: string, file: File): Promise<string> {
  const storageRef = ref(storage, path)
  await uploadBytes(storageRef, file)
  return getDownloadURL(storageRef)
}

export async function deleteFile(url: string): Promise<void> {
  const storageRef = ref(storage, url)
  await deleteObject(storageRef)
}

export function galleryPath(filename: string): string {
  return `gallery/${Date.now()}-${filename}`
}

export function eventImagePath(filename: string): string {
  return `events/${Date.now()}-${filename}`
}

export function jenazahImagePath(filename: string): string {
  return `jenazah/${Date.now()}-${filename}`
}
