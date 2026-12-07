// ZIP (STORE): JPEGs are already compressed. No dependencies or network calls.
const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let i = 0; i < 8; i++) n = (n >>> 1) ^ ((n & 1) ? 0xedb88320 : 0)
  return n >>> 0
})
function crc32(bytes) {
  let crc = 0xffffffff
  for (const byte of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255]
  return (crc ^ 0xffffffff) >>> 0
}
export const photoFilename = photo => `odc-demo-${photo.id}.jpg`
export async function makePhotoZip(photos) {
  const files = [], central = []
  let offset = 0, centralSize = 0
  for (const photo of photos) {
    const name = new TextEncoder().encode(photoFilename(photo))
    const bytes = new Uint8Array(await photo.blob.arrayBuffer())
    const crc = crc32(bytes)
    const date = new Date(photo.createdAt)
    const dosTime = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1)
    const dosDate = ((Math.max(1980, Math.min(2107, date.getFullYear())) - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()
    const header = new Uint8Array(30 + name.length), h = new DataView(header.buffer)
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true)
    h.setUint16(10, dosTime, true); h.setUint16(12, dosDate, true)
    h.setUint32(14, crc, true); h.setUint32(18, bytes.length, true); h.setUint32(22, bytes.length, true); h.setUint16(26, name.length, true)
    header.set(name, 30)
    const entry = new Uint8Array(46 + name.length), c = new DataView(entry.buffer)
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true)
    c.setUint16(12, dosTime, true); c.setUint16(14, dosDate, true); c.setUint32(16, crc, true)
    c.setUint32(20, bytes.length, true); c.setUint32(24, bytes.length, true); c.setUint16(28, name.length, true); c.setUint32(42, offset, true)
    entry.set(name, 46)
    files.push(header, photo.blob); central.push(entry)
    offset += header.length + bytes.length; centralSize += entry.length
  }
  const end = new Uint8Array(22), e = new DataView(end.buffer)
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, photos.length, true); e.setUint16(10, photos.length, true)
  e.setUint32(12, centralSize, true); e.setUint32(16, offset, true)
  return new Blob([...files, ...central, end], { type: 'application/zip' })
}
