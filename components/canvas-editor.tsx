"use client"

import React, { useCallback, useEffect, useRef, useState } from "react"

type Align = "left" | "center" | "right"

interface TextSlot {
  id: string
  label: string
  defaultText: string
  x: number
  y: number
  width: number
  height: number
  fontSize: number
  minFontSize: number
  fontFamily: string
  fill: string
  align: Align
  stroke?: string
  strokeWidth?: number
}

export interface TextData {
  id: string
  text: string
  x: number
  y: number
  fontSize: number
}

interface CanvasEditorProps {
  uploadedImage: string | null
  textData: TextData[]
  onTextDrag: (id: string, x: number, y: number) => void
  onTextDragEnd: (id: string) => void
  stageRef: React.RefObject<any>
  frameColor?: string
  secondaryColor?: string
}

const defaultTemplate = {
  headerStrip: { x: 0, y: 0, width: 1080, height: 100 },
  priceBox: { x: 50, y: 1150, width: 250, height: 60 },
  textSlots: [
    {
      id: "marcaModelo",
      label: "Marca y Modelo",
      defaultText: "Ingresar texto",
      x: 580,
      y: 1160,
      width: 450,
      height: 40,
      fontSize: 42,
      minFontSize: 28,
      fontFamily: "Arial Black",
      fill: "#ffffff",
      align: "left" as Align,
      stroke: "#000000",
      strokeWidth: 1,
    },
    {
      id: "detalles",
      label: "Detalles",
      defaultText: "Ingresar detalles \n del vehiculo",
      x: 580,
      y: 1210,
      width: 450,
      height: 60,
      fontSize: 30,
      minFontSize: 16,
      fontFamily: "Arial",
      fill: "#cccccc",
      align: "left" as Align,
    },
    {
      id: "precio",
      label: "Precio",
      defaultText: "$123456",
      x: 70,
      y: 1165,
      width: 210,
      height: 30,
      fontSize: 30,
      minFontSize: 20,
      fontFamily: "Arial Black",
      fill: "#ffffff",
      align: "center" as Align,
    },
    {
      id: "contacto",
      label: "Contacto",
      defaultText: "📍 Villa Elisa, Entre Ríos | 📞 +54 9 3447 123456",
      x: 580,
      y: 1320,
      width: 500,
      height: 30,
      fontSize: 20,
      minFontSize: 14,
      fontFamily: "Arial",
      fill: "#cccccc",
      align: "left" as Align,
    }, {
      id: "instagram",
      label: "Instagram",
      defaultText: "📍Faure Automotores",
      x: 850, // Centered between price and right text
      y: 1320, // Positioned at bottom of frame
      width: 500, // Adjusted width
      height: 30, // Reduced height
      fontSize: 26, // Adjusted font size
      minFontSize: 14,
      fontFamily: "Arial",
      fill: "#cccccc",
      align: "left" as Align,
    },


  ],
}

// SOURCE OF TRUTH (design units)
const DESIGN_W = 1080
const DESIGN_H = 1350

// --- helper to compute image draw rect (returns in design units) ---
function computeImageDrawRect(
  img: HTMLImageElement,
  imagePosition: { x: number; y: number },
  canvasW = DESIGN_W,
  canvasH = DESIGN_H,
) {
  const canvasAspect = canvasW / canvasH
  const imgAspect = img.width / img.height

  let drawWidth: number, drawHeight: number, drawX: number, drawY: number

  if (imgAspect > canvasAspect) {
    drawHeight = canvasH
    drawWidth = drawHeight * imgAspect
    drawX = (canvasW - drawWidth) / 2 + imagePosition.x
    drawY = imagePosition.y
  } else {
    drawWidth = canvasW
    drawHeight = drawWidth / imgAspect
    drawX = imagePosition.x
    drawY = (canvasH - drawHeight) / 2 + imagePosition.y
  }

  return { drawX, drawY, drawWidth, drawHeight }
}

// --- single render function used by both preview and export ---
// draws using design units (0..DESIGN_W / 0..DESIGN_H)
function renderScene(params: {
  ctx: CanvasRenderingContext2D
  width: number
  height: number
  backgroundImage: HTMLImageElement | null
  logoImage: HTMLImageElement | null
  imagePosition: { x: number; y: number }
  textData: TextData[]
  template: typeof defaultTemplate
  frameColor: string
  secondaryColor: string
}) {
  const {
    ctx,
    width,
    height,
    backgroundImage,
    logoImage,
    imagePosition,
    textData,
    template,
    frameColor,
    secondaryColor,
  } = params

  ctx.save()
  // assume caller handled devicePixelRatio scaling (or not in export)
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = "#0f0f0f"
  ctx.fillRect(0, 0, width, height)

  // background image
  if (backgroundImage && backgroundImage.naturalWidth > 0) {
    const { drawX, drawY, drawWidth, drawHeight } = computeImageDrawRect(backgroundImage, imagePosition, width, height)
    ctx.drawImage(backgroundImage, drawX, drawY, drawWidth, drawHeight)
  }

  // header strip
  ctx.fillStyle = frameColor
  ctx.globalAlpha = 0.95
  ctx.fillRect(template.headerStrip.x, template.headerStrip.y, template.headerStrip.width, template.headerStrip.height)

  // diagonal / accent shapes (same geometry for preview & export)
  ctx.globalAlpha = 1
  ctx.fillStyle = frameColor
  ctx.beginPath()
  ctx.moveTo(450, 1100)
  ctx.lineTo(1080, 1100)
  ctx.lineTo(1180, 1350)
  ctx.lineTo(0, 1350)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = secondaryColor
  ctx.beginPath()
  ctx.moveTo(800, 0)
  ctx.lineTo(1080, 0)
  ctx.lineTo(1080, 100)
  ctx.lineTo(880, 100)
  ctx.closePath()
  ctx.fill()

  // price box mejorado con borde interno y sombra
  const radius = 15; // bordes redondeados
  const { x, y } = template.priceBox;
  const pbWidth = 250;
  const pbHeight = 80;
  const offset = 10; // offset para borde interno

  // --- fondo externo (gris) ---
  ctx.fillStyle = "#656565"; // gris
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + pbWidth - radius, y);
  ctx.quadraticCurveTo(x + pbWidth, y, x + pbWidth, y + radius);
  ctx.lineTo(x + pbWidth, y + pbHeight - radius);
  ctx.quadraticCurveTo(x + pbWidth, y + pbHeight, x + pbWidth - radius, y + pbHeight);
  ctx.lineTo(x + radius, y + pbHeight);
  ctx.quadraticCurveTo(x, y + pbHeight, x, y + pbHeight - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.fill();

  // --- rectángulo interno (blanco) ---
  ctx.fillStyle = "#656565"; // blanco
  ctx.beginPath();
  ctx.moveTo(x + radius + offset, y + offset);
  ctx.lineTo(x + pbWidth - radius - offset, y + offset);
  ctx.quadraticCurveTo(x + pbWidth - offset, y + offset, x + pbWidth - offset, y + radius + offset);
  ctx.lineTo(x + pbWidth - offset, y + pbHeight - radius - offset);
  ctx.quadraticCurveTo(x + pbWidth - offset, y + pbHeight - offset, x + pbWidth - radius - offset, y + pbHeight - offset);
  ctx.lineTo(x + radius + offset, y + pbHeight - offset);
  ctx.quadraticCurveTo(x + offset, y + pbHeight - offset, x + offset, y + pbHeight - radius - offset);
  ctx.lineTo(x + offset, y + radius + offset);
  ctx.quadraticCurveTo(x + offset, y + offset, x + radius + offset, y + offset);
  ctx.closePath();
  ctx.fill();

  // --- borde interno gris suave ---
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#cccccc";
  ctx.stroke();

  // --- sombra suave ---
  ctx.shadowColor = "rgba(0,0,0,0.15)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 4;
  ctx.fill(); // aplicar sombra al rectángulo blanco
  ctx.shadowColor = "transparent"; // reset sombra

  // price box
  /* ctx.fillStyle = secondaryColor
  ctx.fillRect(template.priceBox.x, template.priceBox.y, template.priceBox.width, template.priceBox.height) */

  // fixed text (brand)
  ctx.font = `bold 32px Arial`
  ctx.fillStyle = "#ffffff"
  ctx.textAlign = "left"
  ctx.textBaseline = "alphabetic"
  ctx.fillText("Faure Automotores", 50, 55)

  // logo
  if (logoImage && logoImage.naturalWidth > 0) {
    const logoHeight = 70
    const logoWidth = (logoImage.width / logoImage.height) * logoHeight
    const logoX = width - logoWidth - 50
    ctx.drawImage(logoImage, logoX, 15, logoWidth, logoHeight)
  }

  // dynamic texts
  textData.forEach((text) => {
    const slot = template.textSlots.find((s) => s.id === text.id)
    if (!slot) return

    const isBold = slot.fontFamily.includes("Black") ? "bold " : ""
    const family = slot.fontFamily.replace(" Black", "")
    ctx.font = `${isBold}${text.fontSize}px ${family}`
    ctx.fillStyle = slot.fill
    ctx.strokeStyle = slot.stroke || "#000000"
    ctx.lineWidth = slot.strokeWidth || 0
    ctx.textAlign = slot.align
    ctx.textBaseline = "alphabetic"

    let textX = text.x
    if (slot.align === "center") textX += slot.width / 2
    else if (slot.align === "right") textX += slot.width

    const lines = text.text.split("\n")
    lines.forEach((line, index) => {
      const textY = text.y + text.fontSize * 0.8 + index * text.fontSize * 1.2
      if (slot.strokeWidth && slot.strokeWidth > 0) {
        ctx.strokeText(line, textX, textY)
      }
      ctx.fillText(line, textX, textY)
    })
  })

  ctx.restore()
}

export default function CanvasEditor({
  uploadedImage,
  textData,
  onTextDrag,
  onTextDragEnd,
  stageRef,
  frameColor = "#1a1a1a",
  secondaryColor = "#656565",
}: CanvasEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [draggedText, setDraggedText] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [backgroundImage, setBackgroundImage] = useState<HTMLImageElement | null>(null)
  const [logoImage, setLogoImage] = useState<HTMLImageElement | null>(null)
  const [draggedImage, setDraggedImage] = useState(false)
  const [imagePosition, setImagePosition] = useState({ x: 0, y: 0 })

  // load logo once
  useEffect(() => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => setLogoImage(img)
    img.onerror = () => setLogoImage(null)
    img.src = "/faure-logo.png"
  }, [])

  // load uploaded image
  useEffect(() => {
    if (!uploadedImage) {
      setBackgroundImage(null)
      return
    }
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => setBackgroundImage(img)
    img.onerror = () => setBackgroundImage(null)
    img.src = uploadedImage
  }, [uploadedImage])

  // resize canvas buffer to design units * devicePixelRatio, but keep CSS responsive
  const resizeCanvasBuffer = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = Math.max(1, window.devicePixelRatio || 1)
    canvas.width = DESIGN_W * dpr
    canvas.height = DESIGN_H * dpr
    // CSS: make it responsive outside (container keeps aspect ratio)
    canvas.style.width = "100%"
    canvas.style.height = "auto"
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    // reset and apply scaling so renderScene can draw in design units
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }, [])

  // draw preview
  const drawPreview = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // render using design units (ctx already scaled by DPR)
    renderScene({
      ctx,
      width: DESIGN_W,
      height: DESIGN_H,
      backgroundImage,
      logoImage,
      imagePosition,
      textData,
      template: defaultTemplate,
      frameColor,
      secondaryColor,
    })
  }, [backgroundImage, logoImage, imagePosition, textData, frameColor, secondaryColor])

  // initial resize + resize on window change
  useEffect(() => {
    resizeCanvasBuffer()
    window.addEventListener("resize", resizeCanvasBuffer)
    return () => window.removeEventListener("resize", resizeCanvasBuffer)
  }, [resizeCanvasBuffer])

  // redraw when needed
  useEffect(() => {
    drawPreview()
  }, [drawPreview])

  // helper: load image from src (returns HTMLImageElement)
  const loadImage = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = "anonymous"
      img.onload = () => resolve(img)
      img.onerror = (e) => reject(e)
      img.src = src
    })

  // expose export on stageRef (async)
  useEffect(() => {
    if (!stageRef) return
      ; (stageRef as any).current = {
        toDataURL: async (options?: { mimeType?: string; quality?: number }) => {
          try {
            // create export canvas at exact design resolution (1:1)
            const exportCanvas = document.createElement("canvas")
            exportCanvas.width = DESIGN_W
            exportCanvas.height = DESIGN_H
            const exportCtx = exportCanvas.getContext("2d")
            if (!exportCtx) return ""

            // ensure images are available on this context (use existing loaded elements if possible)
            let bgImg = backgroundImage
            if (!bgImg && uploadedImage) {
              try {
                bgImg = await loadImage(uploadedImage)
              } catch {
                bgImg = null
              }
            }

            let lgImg = logoImage
            if (!lgImg) {
              try {
                lgImg = await loadImage("/faure-logo.png")
              } catch {
                lgImg = null
              }
            }

            renderScene({
              ctx: exportCtx,
              width: DESIGN_W,
              height: DESIGN_H,
              backgroundImage: bgImg,
              logoImage: lgImg,
              imagePosition,
              textData,
              template: defaultTemplate,
              frameColor,
              secondaryColor,
            })

            const mime = options?.mimeType || "image/png"
            const quality = options?.quality ?? 1
            return exportCanvas.toDataURL(mime, quality)
          } catch (err) {
            console.error("Export failed:", err)
            return ""
          }
        },
      }
  }, [stageRef, backgroundImage, logoImage, uploadedImage, imagePosition, textData, frameColor, secondaryColor])

  // Hit testing helpers (all in design units)
  const getTextAtPosition = (x: number, y: number): string | null => {
    for (const text of textData) {
      const slot = defaultTemplate.textSlots.find((s) => s.id === text.id)
      if (!slot) continue
      if (x >= text.x && x <= text.x + slot.width && y >= text.y - slot.fontSize && y <= text.y + slot.height) {
        return text.id
      }
    }
    return null
  }

  const getImageAtPosition = (x: number, y: number): boolean => {
    if (!backgroundImage) return false
    const { drawX, drawY, drawWidth, drawHeight } = computeImageDrawRect(backgroundImage, imagePosition, DESIGN_W, DESIGN_H)
    return x >= drawX && x <= drawX + drawWidth && y >= drawY && y <= drawY + drawHeight
  }

  // map client coords (mouse/touch) => design units
  const clientToDesign = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    const x = ((clientX - rect.left) / rect.width) * DESIGN_W
    const y = ((clientY - rect.top) / rect.height) * DESIGN_H
    return { x, y }
  }

  // Handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = clientToDesign(e.clientX, e.clientY)
    const tid = getTextAtPosition(x, y)
    if (tid) {
      const text = textData.find((t) => t.id === tid)!
      setDraggedText(tid)
      setDragOffset({ x: x - text.x, y: y - text.y })
      return
    }
    if (getImageAtPosition(x, y)) {
      setDraggedImage(true)
      setDragOffset({ x: x - imagePosition.x, y: y - imagePosition.y })
    }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = clientToDesign(e.clientX, e.clientY)
    const targetX = x - dragOffset.x
    const targetY = y - dragOffset.y
    if (draggedText) {
      onTextDrag(draggedText, targetX, targetY)
    } else if (draggedImage) {
      setImagePosition({ x: targetX, y: targetY })
    }
  }

  const handleMouseUp = () => {
    if (draggedText) {
      onTextDragEnd(draggedText)
      setDraggedText(null)
    } else if (draggedImage) {
      setDraggedImage(false)
    }
  }

  // touch equivalents
  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!e.touches || e.touches.length !== 1) return
    const t = e.touches[0]
    const { x, y } = clientToDesign(t.clientX, t.clientY)
    const tid = getTextAtPosition(x, y)
    if (tid) {
      const text = textData.find((t) => t.id === tid)!
      setDraggedText(tid)
      setDragOffset({ x: x - text.x, y: y - text.y })
      return
    }
    if (getImageAtPosition(x, y)) {
      setDraggedImage(true)
      setDragOffset({ x: x - imagePosition.x, y: y - imagePosition.y })
    }
  }

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!e.touches || e.touches.length !== 1) return
    const t = e.touches[0]
    const { x, y } = clientToDesign(t.clientX, t.clientY)
    const targetX = x - dragOffset.x
    const targetY = y - dragOffset.y
    if (draggedText) onTextDrag(draggedText, targetX, targetY)
    else if (draggedImage) setImagePosition({ x: targetX, y: targetY })
  }

  const handleTouchEnd = () => {
    if (draggedText) {
      onTextDragEnd(draggedText)
      setDraggedText(null)
    } else if (draggedImage) {
      setDraggedImage(false)
    }
  }

  return (
    <div className="bg-gray-100 rounded-lg overflow-hidden" style={{ aspectRatio: "1080/1350" }}>
      <canvas
        ref={canvasRef}
        width={DESIGN_W}
        height={DESIGN_H}
        className="w-full h-full cursor-move touch-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      />
    </div>
  )
}
