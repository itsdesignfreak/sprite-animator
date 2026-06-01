import { useMemo } from "react"
import { CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { type GridConfig } from "@/lib/frameDetection"

interface Props {
  candidates: GridConfig[]
  selected: GridConfig | null
  image: HTMLImageElement
  onSelect: (config: GridConfig) => void
}

function makeThumbnail(img: HTMLImageElement, config: GridConfig, size = 72): string {
  const fw = img.naturalWidth / config.cols
  const fh = img.naturalHeight / config.rows
  const scale = size / Math.max(fw, fh)
  const tw = Math.round(fw * scale)
  const th = Math.round(fh * scale)
  const canvas = document.createElement("canvas")
  canvas.width = tw
  canvas.height = th
  const ctx = canvas.getContext("2d")!
  // Checkerboard background
  const sq = 6
  for (let y = 0; y < th; y += sq) {
    for (let x = 0; x < tw; x += sq) {
      ctx.fillStyle = ((x / sq + y / sq) % 2 === 0) ? "#555" : "#888"
      ctx.fillRect(x, y, sq, sq)
    }
  }
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(img, 0, 0, fw, fh, 0, 0, tw, th)
  return canvas.toDataURL()
}

export function FrameGridPicker({ candidates, selected, image, onSelect }: Props) {
  const thumbnails = useMemo(
    () => candidates.map((c) => makeThumbnail(image, c)),
    [candidates, image]
  )

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
        Detected layouts — pick one
      </p>
      <div className="grid grid-cols-2 gap-2">
        {candidates.map((config, i) => {
          const isSelected = selected?.cols === config.cols && selected?.rows === config.rows
          return (
            <button
              key={`${config.cols}x${config.rows}`}
              onClick={() => onSelect(config)}
              className={cn(
                "relative flex flex-col items-center gap-2 rounded-lg border p-3 text-left transition-colors cursor-pointer",
                isSelected
                  ? "border-primary bg-primary/10"
                  : "border-border bg-card hover:border-muted-foreground hover:bg-accent/30"
              )}
            >
              {isSelected && (
                <CheckCircle2 className="absolute top-2 right-2 h-4 w-4 text-primary" />
              )}
              <img
                src={thumbnails[i]}
                alt={config.label}
                className="rounded object-contain"
                style={{ imageRendering: "pixelated", width: 72, height: 72 }}
              />
              <span className="text-xs text-center leading-tight text-foreground">
                {config.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
