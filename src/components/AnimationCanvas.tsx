import { useRef, useEffect } from "react"
import { type GridConfig } from "@/lib/frameDetection"

type Background = "checkerboard" | "black" | "white"

interface Props {
  image: HTMLImageElement
  grid: GridConfig
  currentFrame: number
  zoom: number
  background: Background
}

function drawCheckerboard(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sq = 8
  for (let y = 0; y < h; y += sq) {
    for (let x = 0; x < w; x += sq) {
      ctx.fillStyle = ((x / sq + y / sq) % 2 === 0) ? "#666" : "#999"
      ctx.fillRect(x, y, sq, sq)
    }
  }
}

export function AnimationCanvas({ image, grid, currentFrame, zoom, background }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const fw = Math.floor(image.naturalWidth / grid.cols)
  const fh = Math.floor(image.naturalHeight / grid.rows)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dw = fw * zoom
    const dh = fh * zoom
    canvas.width = dw
    canvas.height = dh

    // Background
    if (background === "checkerboard") {
      drawCheckerboard(ctx, dw, dh)
    } else {
      ctx.fillStyle = background === "black" ? "#000" : "#fff"
      ctx.fillRect(0, 0, dw, dh)
    }

    // Disable smoothing for crisp pixel art at low zoom; enable at zoom 1
    ctx.imageSmoothingEnabled = zoom === 1

    const col = currentFrame % grid.cols
    const row = Math.floor(currentFrame / grid.cols)
    ctx.drawImage(image, col * fw, row * fh, fw, fh, 0, 0, dw, dh)
  }, [image, grid, currentFrame, zoom, background, fw, fh])

  return (
    <canvas
      ref={canvasRef}
      style={{ imageRendering: zoom > 1 ? "pixelated" : "auto", display: "block" }}
    />
  )
}
