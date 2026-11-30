/**
 * Portrait particle file (public/assets/portrait-points.bin), made by
 * scripts/make-portrait-points.mjs:
 *   bytes 0-3  "RWPT"
 *   4-5        grid columns (u16 LE)
 *   6-7        grid rows    (u16 LE)
 *   8-11       point count  (u32 LE)
 *   then 4 bytes per point: column, row, luminance 0-255, edge strength 0-255
 */
export type PortraitPoints = {
  cols: number
  rows: number
  count: number
  /** count × [column, row, luminance, edge] */
  data: Uint8Array
}

const HEADER_BYTES = 12
const BYTES_PER_POINT = 4

export const parsePortraitPoints = (buffer: ArrayBuffer): PortraitPoints => {
  const view = new DataView(buffer)
  const signature = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3))
  if (signature !== 'RWPT') throw new Error(`Bad portrait points signature: ${signature}`)
  const cols = view.getUint16(4, true)
  const rows = view.getUint16(6, true)
  const count = view.getUint32(8, true)
  if (buffer.byteLength < HEADER_BYTES + count * BYTES_PER_POINT)
    throw new Error(`Portrait points file is truncated: expected ${count} points`)
  return { cols, rows, count, data: new Uint8Array(buffer, HEADER_BYTES, count * BYTES_PER_POINT) }
}
