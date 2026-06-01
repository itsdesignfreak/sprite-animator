import { useState, useEffect, useRef, useCallback } from "react"
import { Layers } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { TooltipProvider } from "@/components/ui/tooltip"
import { UploadZone } from "@/components/UploadZone"
import { AnimationCanvas } from "@/components/AnimationCanvas"
import { ControlPanel } from "@/components/ControlPanel"
import { FrameGridPicker } from "@/components/FrameGridPicker"
import { type GridConfig } from "@/lib/frameDetection"

type Background = "checkerboard" | "black" | "white"

export default function App() {
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [candidates, setCandidates] = useState<GridConfig[]>([])
  const [grid, setGrid] = useState<GridConfig | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [fps, setFps] = useState(12)
  const [zoom, setZoom] = useState(2)
  const [currentFrame, setCurrentFrame] = useState(0)
  const [frameStart, setFrameStart] = useState(0)
  const [frameEnd, setFrameEnd] = useState(0)
  const [background, setBackground] = useState<Background>("checkerboard")

  const rafRef = useRef<number>(0)
  const lastTimeRef = useRef<number>(0)

  // RAF animation loop
  useEffect(() => {
    if (!isPlaying || !grid) return
    const animate = (ts: number) => {
      if (lastTimeRef.current === 0) lastTimeRef.current = ts
      const delta = ts - lastTimeRef.current
      const frameDur = 1000 / fps
      if (delta >= frameDur) {
        lastTimeRef.current = ts - (delta % frameDur)
        setCurrentFrame((prev) => {
          const range = frameEnd - frameStart + 1
          return frameStart + ((prev - frameStart + 1) % range)
        })
      }
      rafRef.current = requestAnimationFrame(animate)
    }
    lastTimeRef.current = 0
    rafRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(rafRef.current)
  }, [isPlaying, fps, frameStart, frameEnd, grid])

  const handleImageLoad = useCallback((img: HTMLImageElement, detectedCandidates: GridConfig[]) => {
    setImage(img)
    setCandidates(detectedCandidates)
    const best = detectedCandidates[0] ?? null
    setGrid(best)
    setIsPlaying(false)
    setCurrentFrame(0)
    setFrameStart(0)
    setFrameEnd(best ? best.frameCount - 1 : 0)
    if (best && best.confidence >= 0.85) {
      setTimeout(() => setIsPlaying(true), 100)
    }
  }, [])

  const handleGridSelect = useCallback((config: GridConfig) => {
    setGrid(config)
    setCurrentFrame(0)
    setFrameStart(0)
    setFrameEnd(config.frameCount - 1)
    setIsPlaying(true)
  }, [])

  const stepFrame = useCallback((dir: 1 | -1) => {
    if (!grid) return
    setIsPlaying(false)
    setCurrentFrame((prev) => {
      const range = frameEnd - frameStart + 1
      return frameStart + ((prev - frameStart + dir + range) % range)
    })
  }, [grid, frameStart, frameEnd])

  const handleFrameRangeChange = useCallback((start: number, end: number) => {
    setFrameStart(start)
    setFrameEnd(end)
    setCurrentFrame((prev) => Math.max(start, Math.min(end, prev)))
  }, [])

  const showPicker = candidates.length > 1

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        {/* Header */}
        <header className="border-b border-border px-6 py-4">
          <div className="mx-auto max-w-6xl flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Layers className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-sm font-semibold leading-none">Sprite Animator</h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                Upload a sprite sheet — frames auto-detected
              </p>
            </div>
            {grid && (
              <Badge variant="secondary" className="ml-auto">
                {grid.frameCount} frames · {grid.cols}×{grid.rows}
              </Badge>
            )}
          </div>
        </header>

        {/* Main */}
        <main className="mx-auto max-w-6xl w-full flex-1 p-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_1fr]">

            {/* Left panel */}
            <div className="space-y-4">
              <Card>
                <CardContent className="p-4">
                  <UploadZone onLoad={handleImageLoad} />
                </CardContent>
              </Card>

              {showPicker && image && (
                <Card>
                  <CardContent className="p-4">
                    <FrameGridPicker
                      candidates={candidates}
                      selected={grid}
                      image={image}
                      onSelect={handleGridSelect}
                    />
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Right panel */}
            <div className="space-y-4">
              <Card>
                <CardContent className="p-4">
                  {image && grid ? (
                    <div className="flex items-center justify-center overflow-auto rounded-lg bg-muted/20 p-4" style={{ minHeight: 200 }}>
                      <AnimationCanvas
                        image={image}
                        grid={grid}
                        currentFrame={currentFrame}
                        zoom={zoom}
                        background={background}
                      />
                    </div>
                  ) : (
                    <div className="flex items-center justify-center rounded-lg bg-muted/20" style={{ minHeight: 200 }}>
                      <p className="text-sm text-muted-foreground">
                        Upload a sprite sheet to preview
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {grid && (
                <Card>
                  <CardContent className="p-4">
                    <Separator className="mb-4" />
                    <ControlPanel
                      isPlaying={isPlaying}
                      fps={fps}
                      zoom={zoom}
                      currentFrame={currentFrame}
                      frameStart={frameStart}
                      frameEnd={frameEnd}
                      totalFrames={grid.frameCount}
                      background={background}
                      onGoToStart={() => { setIsPlaying(false); setCurrentFrame(frameStart) }}
                      onStepBack={() => stepFrame(-1)}
                      onPlayPause={() => setIsPlaying((p) => !p)}
                      onStepForward={() => stepFrame(1)}
                      onGoToEnd={() => { setIsPlaying(false); setCurrentFrame(frameEnd) }}
                      onFpsChange={setFps}
                      onZoomChange={setZoom}
                      onFrameRangeChange={handleFrameRangeChange}
                      onBackgroundChange={setBackground}
                    />
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </main>
      </div>
    </TooltipProvider>
  )
}
