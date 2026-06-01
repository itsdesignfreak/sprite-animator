import { useRef, useState, type DragEvent, type ChangeEvent } from "react"
import { Upload, ImageIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { detectFrameConfigs, type GridConfig } from "@/lib/frameDetection"

interface Props {
  onLoad: (img: HTMLImageElement, candidates: GridConfig[]) => void
}

export function UploadZone({ onLoad }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function processFile(file: File) {
    setError(null)
    if (!file.type.startsWith("image/")) {
      setError("Please upload a PNG, WebP, or GIF image.")
      return
    }
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const candidates = detectFrameConfigs(img)
      onLoad(img, candidates)
      URL.revokeObjectURL(url)
    }
    img.onerror = () => {
      setError("Failed to load image.")
      URL.revokeObjectURL(url)
    }
    img.src = url
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) processFile(file)
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-10 text-center transition-colors cursor-pointer select-none",
        dragging
          ? "border-primary bg-primary/5"
          : "border-border hover:border-muted-foreground hover:bg-accent/30"
      )}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
        {dragging ? (
          <ImageIcon className="h-7 w-7 text-primary" />
        ) : (
          <Upload className="h-7 w-7 text-muted-foreground" />
        )}
      </div>
      <div>
        <p className="text-sm font-medium text-foreground">
          {dragging ? "Drop to load sprite sheet" : "Drop your sprite sheet here"}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          or click to browse · PNG, WebP, GIF
        </p>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onChange}
      />
    </div>
  )
}
