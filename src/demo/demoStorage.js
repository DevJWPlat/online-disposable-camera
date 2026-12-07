const MAX_SHOTS = 5
const TTL = 24 * 60 * 60 * 1000
let connection
function openDatabase() {
  if (!connection) connection = new Promise((resolve, reject) => {
    const request = indexedDB.open('odc-interactive-demo', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('roll')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  }).catch(error => { connection = undefined; throw error })
  return connection
}
async function changeRoll(update = roll => roll) {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('roll', 'readwrite')
    const store = tx.objectStore('roll')
    const request = store.get('current')
    let result, failure
    request.onsuccess = () => {
      try {
        const saved = request.result
        const roll = saved && saved.expiresAt > Date.now() ? saved : { id: crypto.randomUUID(), expiresAt: Date.now() + TTL, photos: [] }
        result = update(roll)
        store.put(result, 'current')
      } catch (error) { failure = error; tx.abort() }
    }
    tx.oncomplete = () => resolve(result)
    tx.onabort = () => reject(failure || tx.error || new Error('Local storage failed.'))
    tx.onerror = () => reject(tx.error || new Error('Local storage failed.'))
  })
}
export const readRoll = () => changeRoll()
export const resetRoll = () => changeRoll(() => ({ id: crypto.randomUUID(), expiresAt: Date.now() + TTL, photos: [] }))
export const savePhoto = (rollId, blob) => changeRoll(roll => {
  if (roll.id !== rollId) throw new Error('Your roll has expired or been reset. Reload the camera.')
  if (roll.photos.length >= MAX_SHOTS) throw new Error('All five photographs have been taken.')
  roll.photos.push({ id: crypto.randomUUID(), createdAt: Date.now(), blob })
  return roll
})

export const updateDemoSettings = (rollId, changes) => changeRoll(roll => {
  if (roll.id !== rollId) throw new Error('Your roll has expired or been reset. Refresh the dashboard.')
  roll.settings = { ...roll.settings, ...changes }
  return roll
})
