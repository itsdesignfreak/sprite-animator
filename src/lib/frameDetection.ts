export interface GridConfig {
  cols: number
  rows: number
  frameCount: number
  confidence: number
  label: string
}

export function detectFrameConfigs(img: HTMLImageElement): GridConfig[] {
  const canvas = document.createElement("canvas")
  canvas.width = img.naturalWidth
  canvas.height = img.naturalHeight
  const ctx = canvas.getContext("2d")!
  ctx.drawImage(img, 0, 0)

  const { width, height } = canvas
  const imageData = ctx.getImageData(0, 0, width, height)
  const candidates: GridConfig[] = []

  // Strategy 1: scan for fully-transparent vertical columns (gap-separated frames)
  const gapCols = findTransparentColumnBoundaries(imageData, width, height)
  if (gapCols.length >= 1 && gapCols.length <= 63) {
    const frameCount = gapCols.length + 1
    candidates.push({
      cols: frameCount,
      rows: 1,
      frameCount,
      confidence: 0.95,
      label: `${frameCount} frames — ${frameCount}×1 horizontal strip`,
    })
  }

  // Strategy 2: scan for fully-transparent horizontal rows
  const gapRows = findTransparentRowBoundaries(imageData, width, height)
  if (gapRows.length >= 1 && gapRows.length <= 63) {
    const frameCount = gapRows.length + 1
    candidates.push({
      cols: 1,
      rows: frameCount,
      frameCount,
      confidence: 0.93,
      label: `${frameCount} frames — 1×${frameCount} vertical strip`,
    })
  }

  // Strategy 3: divisibility + heuristics for common grid layouts
  const FRAME_COUNTS = [2, 3, 4, 6, 8, 9, 10, 12, 16, 20, 24, 32, 48, 64]
  const ratio = width / height

  for (const count of FRAME_COUNTS) {
    const configs = factorPairs(count)
    for (const [c, r] of configs) {
      if (width % c !== 0 || height % r !== 0) continue
      const fw = width / c
      const fh = height / r
      if (fw < 4 || fh < 4) continue

      let conf = 0.4
      // square frames score higher
      conf += (Math.min(fw, fh) / Math.max(fw, fh)) * 0.2
      // power-of-2 count bonus
      if (isPow2(count)) conf += 0.1
      // ratio match bonus
      const expectedRatio = c / r
      conf += (1 - Math.min(Math.abs(ratio - expectedRatio) / Math.max(ratio, expectedRatio, 0.01), 1)) * 0.2
      // strip bonus
      if (c === 1 || r === 1) conf += 0.05

      candidates.push({
        cols: c,
        rows: r,
        frameCount: count,
        confidence: Math.min(conf, 0.89),
        label:
          r === 1
            ? `${count} frames — ${count}×1 horizontal`
            : c === 1
              ? `${count} frames — 1×${count} vertical`
              : `${count} frames — ${c}×${r} grid`,
      })
    }
  }

  return dedupe(candidates)
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 4)
}

function findTransparentColumnBoundaries(data: ImageData, width: number, height: number): number[] {
  const boundaries: number[] = []
  let inGap = false
  for (let x = 0; x < width; x++) {
    let allTransparent = true
    for (let y = 0; y < height; y++) {
      if (data.data[(y * width + x) * 4 + 3] > 0) {
        allTransparent = false
        break
      }
    }
    if (allTransparent && !inGap) {
      boundaries.push(x)
      inGap = true
    } else if (!allTransparent) {
      inGap = false
    }
  }
  return boundaries
}

function findTransparentRowBoundaries(data: ImageData, width: number, height: number): number[] {
  const boundaries: number[] = []
  let inGap = false
  for (let y = 0; y < height; y++) {
    let allTransparent = true
    for (let x = 0; x < width; x++) {
      if (data.data[(y * width + x) * 4 + 3] > 0) {
        allTransparent = false
        break
      }
    }
    if (allTransparent && !inGap) {
      boundaries.push(y)
      inGap = true
    } else if (!allTransparent) {
      inGap = false
    }
  }
  return boundaries
}

function factorPairs(n: number): [number, number][] {
  const pairs: [number, number][] = []
  for (let i = 1; i <= n; i++) {
    if (n % i === 0) pairs.push([i, n / i])
  }
  return pairs
}

function isPow2(n: number): boolean {
  return n > 0 && (n & (n - 1)) === 0
}

function dedupe(configs: GridConfig[]): GridConfig[] {
  const seen = new Set<string>()
  const result: GridConfig[] = []
  for (const c of configs) {
    const key = `${c.cols}x${c.rows}`
    if (!seen.has(key)) {
      seen.add(key)
      result.push(c)
    }
  }
  return result
}
