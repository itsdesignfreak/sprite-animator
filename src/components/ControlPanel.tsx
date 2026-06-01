import { SkipBack, SkipForward, ChevronLeft, ChevronRight, Play, Pause } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import type { ReactNode } from "react"

type Background = "checkerboard" | "black" | "white"

interface Props {
  isPlaying: boolean
  fps: number
  zoom: number
  currentFrame: number
  frameStart: number
  frameEnd: number
  totalFrames: number
  background: Background
  onGoToStart: () => void
  onStepBack: () => void
  onPlayPause: () => void
  onStepForward: () => void
  onGoToEnd: () => void
  onFpsChange: (v: number) => void
  onZoomChange: (v: number) => void
  onFrameRangeChange: (start: number, end: number) => void
  onBackgroundChange: (bg: Background) => void
}

function TipBtn({ label, onClick, disabled, children }: {
  label: string
  onClick: () => void
  disabled?: boolean
  children: ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon" onClick={onClick} disabled={disabled}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

export function ControlPanel({
  isPlaying,
  fps,
  zoom,
  currentFrame,
  frameStart,
  frameEnd,
  totalFrames,
  background,
  onGoToStart,
  onStepBack,
  onPlayPause,
  onStepForward,
  onGoToEnd,
  onFpsChange,
  onZoomChange,
  onFrameRangeChange,
  onBackgroundChange,
}: Props) {
  return (
    <div className="space-y-4">
      {/* Playback controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <TipBtn label="First frame" onClick={onGoToStart}>
            <SkipBack className="h-4 w-4" />
          </TipBtn>
          <TipBtn label="Step back" onClick={onStepBack}>
            <ChevronLeft className="h-4 w-4" />
          </TipBtn>
          <Button variant="default" size="icon" onClick={onPlayPause} className="h-9 w-9">
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <TipBtn label="Step forward" onClick={onStepForward}>
            <ChevronRight className="h-4 w-4" />
          </TipBtn>
          <TipBtn label="Last frame" onClick={onGoToEnd}>
            <SkipForward className="h-4 w-4" />
          </TipBtn>
        </div>
        <span className="text-sm font-mono tabular-nums text-muted-foreground">
          {currentFrame + 1} / {totalFrames}
        </span>
      </div>

      <Separator />

      {/* FPS */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs text-muted-foreground uppercase tracking-wider">Speed</Label>
          <span className="text-xs font-mono text-foreground">{fps} fps</span>
        </div>
        <Slider
          min={1}
          max={60}
          step={1}
          value={[fps]}
          onValueChange={([v]) => onFpsChange(v)}
        />
      </div>

      {/* Zoom */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs text-muted-foreground uppercase tracking-wider">Zoom</Label>
          <span className="text-xs font-mono text-foreground">{zoom}×</span>
        </div>
        <Slider
          min={1}
          max={8}
          step={1}
          value={[zoom]}
          onValueChange={([v]) => onZoomChange(v)}
        />
      </div>

      {/* Frame range */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs text-muted-foreground uppercase tracking-wider">Frame Range</Label>
          <span className="text-xs font-mono text-foreground">
            {frameStart + 1} – {frameEnd + 1}
          </span>
        </div>
        <Slider
          min={0}
          max={totalFrames - 1}
          step={1}
          value={[frameStart, frameEnd]}
          onValueChange={([s, e]) => onFrameRangeChange(s, e)}
          minStepsBetweenThumbs={1}
        />
      </div>

      <Separator />

      {/* Background */}
      <div className="flex items-center justify-between">
        <Label className="text-xs text-muted-foreground uppercase tracking-wider">Background</Label>
        <ToggleGroup
          type="single"
          value={background}
          onValueChange={(v) => v && onBackgroundChange(v as Background)}
          variant="outline"
          size="sm"
        >
          <ToggleGroupItem value="checkerboard" aria-label="Checkerboard">
            <span className="text-xs">▦</span>
          </ToggleGroupItem>
          <ToggleGroupItem value="black" aria-label="Black">
            <span className="text-xs">■</span>
          </ToggleGroupItem>
          <ToggleGroupItem value="white" aria-label="White">
            <span className="text-xs">□</span>
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  )
}
