"use client"

import type React from "react"
import { useState, useEffect, useRef, useCallback } from "react"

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
  align: "left" | "center" | "right"
  stroke?: string
  strokeWidth?: number
}

interface TextData {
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
  // Top header section for logo and branding
  headerStrip: {
    x: 0,
    y: 0,
    width: 1080,
    height: 100,
    fill: "#1a1a1a",
    opacity: 0.95,
  },
  // Bottom frame section for vehicle details
  bottomFrame: {
    x: 0,
    y: 1120, // Moved down for 1350px height
    width: 1080,
    height: 230,
    fill: "#1a1a1a",
    opacity: 0.95,
  },
  // Diagonal accent elements
  diagonalAccent: {
    x: 850,
    y: 0,
    width: 230,
    height: 100,
    fill: "#656565",
  },
  // Price box
  priceBox: {
    x: 50, // Price stays on left
    y: 1270, // Adjusted for new canvas height
    width: 250,
    height: 60,
    fill: "#656565",
  },
  textSlots: [
    {
      id: "marcaModelo",
      label: "Marca y Modelo",
      defaultText: "Ingresar texto",
      x: 580, // Moved to right side
      y: 1160, // Moved further down into bottom frame
      width: 450,
      height: 40,
      fontSize: 42,
      minFontSize: 28,
      fontFamily: "Arial Black",
      fill: "#ffffff",
      align: "left" as const,
      stroke: "#000000",
      strokeWidth: 1,
    },
    {
      id: "detalles",
      label: "Detalles",
      defaultText: "Ingresar detalles \n del vehiculo",
      x: 580, // Moved to right side
      y: 1210, // Moved further down into bottom frame
      width: 450,
      height: 60,
      fontSize: 24,
      minFontSize: 16,
      fontFamily: "Arial",
      fill: "#cccccc",
      align: "left" as const,
    },
    {
      id: "precio",
      label: "Precio",
      defaultText: "$123456",
      x: 70, // Price stays on left
      y: 1285, // Stays in price box
      width: 210,
      height: 30,
      fontSize: 30,
      minFontSize: 20,
      fontFamily: "Arial Black",
      fill: "#ffffff",
      align: "center" as const,
    },
    {
      id: "contacto",
      label: "Contacto",
      defaultText: "📍 Villa Elisa, Entre Ríos | 📞 +54 9 3447 123456",
      x: 580, // Stays between price and right text
      y: 1320, // Positioned at very bottom of frame
      width: 500,
      height: 30,
      fontSize: 20,
      minFontSize: 14,
      fontFamily: "Arial",
      fill: "#cccccc",
      align: "left" as const,
    },
  ],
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
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [draggedText, setDraggedText] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [backgroundImage, setBackgroundImage] = useState<HTMLImageElement | null>(null)
  const [logoImage, setLogoImage] = useState<HTMLImageElement | null>(null)
  const [draggedImage, setDraggedImage] = useState<boolean>(false)
  const [imagePosition, setImagePosition] = useState({ x: 0, y: 0 })
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 })
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null)

  useEffect(() => {
    const logo = new Image()
    logo.crossOrigin = "anonymous"
    logo.onload = () => {
      setLogoImage(logo)
    }
    logo.src = "/faure-logo.png"
  }, [])

  useEffect(() => {
    if (uploadedImage) {
      if (uploadedImage.startsWith("blob:")) {
        fetch(uploadedImage)
          .then((response) => response.blob())
          .then((blob) => {
            const reader = new FileReader()
            reader.onload = (e) => {
              const dataUrl = e.target?.result as string
              setImageDataUrl(dataUrl)

              const img = new Image()
              img.onload = () => {
                setBackgroundImage(img)
              }
              img.onerror = (error) => {
                setBackgroundImage(null)
              }
              img.src = dataUrl
            }
            reader.readAsDataURL(blob)
          })
          .catch((error) => {
            setBackgroundImage(null)
          })
      } else {
        setImageDataUrl(uploadedImage)
        const img = new Image()
        img.onload = () => {
          setBackgroundImage(img)
        }
        img.onerror = (error) => {
          setBackgroundImage(null)
        }
        img.src = uploadedImage
      }
    } else {
      setBackgroundImage(null)
      setImageDataUrl(null)
    }
  }, [uploadedImage])

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const scale = canvas.width / 1080

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = "#0f0f0f"
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    if (backgroundImage) {
      const canvasAspect = 1080 / 1350
      const imgAspect = backgroundImage.width / backgroundImage.height

      let drawWidth, drawHeight, drawX, drawY

      if (imgAspect > canvasAspect) {
        drawHeight = 1350
        drawWidth = drawHeight * imgAspect
        drawX = (1080 - drawWidth) / 2 + imagePosition.x
        drawY = imagePosition.y
      } else {
        drawWidth = 1080
        drawHeight = drawWidth / imgAspect
        drawX = imagePosition.x
        drawY = (1350 - drawHeight) / 2 + imagePosition.y
      }

      if (imageSize.width === 0) {
        setImageSize({ width: drawWidth, height: drawHeight })
      }

      ctx.drawImage(backgroundImage, drawX * scale, drawY * scale, drawWidth * scale, drawHeight * scale)
    }

    ctx.fillStyle = frameColor
    ctx.globalAlpha = 0.95
    ctx.fillRect(
      defaultTemplate.headerStrip.x * scale,
      defaultTemplate.headerStrip.y * scale,
      defaultTemplate.headerStrip.width * scale,
      defaultTemplate.headerStrip.height * scale,
    )

    ctx.fillRect(
      defaultTemplate.bottomFrame.x * scale,
      defaultTemplate.bottomFrame.y * scale,
      defaultTemplate.bottomFrame.width * scale,
      defaultTemplate.bottomFrame.height * scale,
    )

    ctx.fillStyle = secondaryColor
    ctx.beginPath()
    ctx.moveTo(850 * scale, 0)
    ctx.lineTo(1080 * scale, 0)
    ctx.lineTo(1080 * scale, 100 * scale)
    ctx.lineTo(950 * scale, 100 * scale)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = secondaryColor
    ctx.fillRect(
      defaultTemplate.priceBox.x * scale,
      defaultTemplate.priceBox.y * scale,
      defaultTemplate.priceBox.width * scale,
      defaultTemplate.priceBox.height * scale,
    )

    ctx.globalAlpha = 1

    ctx.font = `bold ${32 * scale}px Arial`
    ctx.fillStyle = "#ffffff"
    ctx.textAlign = "left"
    ctx.fillText("Faure Automotores", 50 * scale, 55 * scale)

    if (logoImage) {
      const logoHeight = 70 * scale
      const logoWidth = (logoImage.width / logoImage.height) * logoHeight
      const logoX = (980 - logoWidth - 50) * scale // Right aligned with 50px margin
      ctx.drawImage(logoImage, logoX, 15 * scale, logoWidth, logoHeight)
    }

    textData.forEach((text) => {
      const slot = defaultTemplate.textSlots.find((s) => s.id === text.id)
      if (!slot) return

      ctx.font = `${slot.fontFamily.includes("Black") ? "bold " : ""}${text.fontSize * scale}px ${slot.fontFamily.replace(" Black", "")}`
      ctx.fillStyle = slot.fill
      ctx.strokeStyle = slot.stroke || "#000000"
      ctx.lineWidth = (slot.strokeWidth || 0) * scale
      ctx.textAlign = slot.align

      let textX = text.x * scale
      if (slot.align === "center") {
        textX += (slot.width * scale) / 2
      } else if (slot.align === "right") {
        textX += slot.width * scale
      }

      if (text.id === "detalles" && text.text.includes("\n")) {
        const lines = text.text.split("\n")
        lines.forEach((line, index) => {
          const textY = (text.y + text.fontSize * 0.8 + index * text.fontSize * 1.2) * scale

          if (slot.strokeWidth && slot.strokeWidth > 0) {
            ctx.strokeText(line, textX, textY)
          }
          ctx.fillText(line, textX, textY)
        })
      } else {
        const textY = (text.y + text.fontSize * 0.8) * scale

        if (slot.strokeWidth && slot.strokeWidth > 0) {
          ctx.strokeText(text.text, textX, textY)
        }
        ctx.fillText(text.text, textX, textY)
      }
    })
  }, [backgroundImage, logoImage, textData, imagePosition, frameColor, secondaryColor])

  useEffect(() => {
    drawCanvas()
  }, [drawCanvas])

  useEffect(() => {
    if (stageRef && canvasRef.current) {
      ;(stageRef as any).current = {
        toDataURL: async (options?: { mimeType?: string; quality?: number; pixelRatio?: number }) => {
          try {
            const exportCanvas = document.createElement("canvas")
            exportCanvas.width = 1080
            exportCanvas.height = 1350 // Updated canvas height to 1350
            const exportCtx = exportCanvas.getContext("2d")

            if (!exportCtx) {
              return ""
            }

            // Clear and set background
            exportCtx.clearRect(0, 0, 1080, 1350) // Updated clear rect height
            exportCtx.fillStyle = "#0f0f0f"
            exportCtx.fillRect(0, 0, 1080, 1350) // Updated background rect height

            if (backgroundImage && imageDataUrl) {
              const exportImg = new Image()
              exportImg.crossOrigin = "anonymous"

              // Wait for image to load
              await new Promise<void>((resolve, reject) => {
                exportImg.onload = () => {
                  resolve()
                }
                exportImg.onerror = (error) => {
                  reject(error)
                }
                exportImg.src = imageDataUrl
              })

              const canvasAspect = 1080 / 1350
              const imgAspect = exportImg.width / exportImg.height

              let drawWidth, drawHeight, drawX, drawY

              if (imgAspect > canvasAspect) {
                drawHeight = 1350
                drawWidth = drawHeight * imgAspect
                drawX = (1080 - drawWidth) / 2 + imagePosition.x
                drawY = imagePosition.y
              } else {
                drawWidth = 1080
                drawHeight = drawWidth / imgAspect
                drawX = imagePosition.x
                drawY = (1350 - drawHeight) / 2 + imagePosition.y
              }

              exportCtx.drawImage(exportImg, drawX, drawY, drawWidth, drawHeight)
            }

            // Draw header and bottom frame
            exportCtx.fillStyle = frameColor
            exportCtx.globalAlpha = 0.95
            exportCtx.fillRect(0, 0, 1080, 100)
            exportCtx.fillRect(0, 1120, 1080, 230) // Updated bottom frame position for 1350px height

            // Draw diagonal accent
            exportCtx.fillStyle = secondaryColor
            exportCtx.beginPath()
            exportCtx.moveTo(850, 0)
            exportCtx.lineTo(1080, 0)
            exportCtx.lineTo(1080, 100)
            exportCtx.lineTo(950, 100)
            exportCtx.closePath()
            exportCtx.fill()

            // Draw price box
            exportCtx.fillStyle = secondaryColor
            exportCtx.fillRect(50, 1270, 250, 60) // Updated price box position for 1350px height

            exportCtx.globalAlpha = 1

            exportCtx.font = "bold 32px Arial"
            exportCtx.fillStyle = "#ffffff"
            exportCtx.textAlign = "left"
            exportCtx.fillText("Faure Automotores", 50, 55)

            // Draw logo if available
            if (logoImage) {
              const logoHeight = 70
              const logoWidth = (logoImage.width / logoImage.height) * logoHeight
              const logoX = 1080 - logoWidth - 50 // Right aligned with 50px margin
              const exportLogo = new Image()
              exportLogo.crossOrigin = "anonymous"
              exportLogo.src = "/faure-logo.png"

              // Wait for logo to load before drawing
              await new Promise<void>((resolve) => {
                exportLogo.onload = () => {
                  exportCtx.drawImage(exportLogo, logoX, 15, logoWidth, logoHeight)
                  resolve()
                }
                exportLogo.onerror = () => {
                  resolve()
                }
              })
            }

            // Draw all text elements
            textData.forEach((text) => {
              const slot = defaultTemplate.textSlots.find((s) => s.id === text.id)
              if (!slot) return

              exportCtx.font = `${slot.fontFamily.includes("Black") ? "bold " : ""}${text.fontSize}px ${slot.fontFamily.replace(" Black", "")}`
              exportCtx.fillStyle = slot.fill
              exportCtx.strokeStyle = slot.stroke || "#000000"
              exportCtx.lineWidth = slot.strokeWidth || 0
              exportCtx.textAlign = slot.align

              let textX = text.x
              if (slot.align === "center") {
                textX += slot.width / 2
              } else if (slot.align === "right") {
                textX += slot.width
              }

              if (text.id === "detalles" && text.text.includes("\n")) {
                const lines = text.text.split("\n")
                lines.forEach((line, index) => {
                  const textY = text.y + text.fontSize * 0.8 + index * text.fontSize * 1.2

                  if (slot.strokeWidth && slot.strokeWidth > 0) {
                    exportCtx.strokeText(line, textX, textY)
                  }
                  exportCtx.fillText(line, textX, textY)
                })
              } else {
                const textY = text.y + text.fontSize * 0.8

                if (slot.strokeWidth && slot.strokeWidth > 0) {
                  exportCtx.strokeText(text.text, textX, textY)
                }
                exportCtx.fillText(text.text, textX, textY)
              }
            })

            const dataUrl = exportCanvas.toDataURL(options?.mimeType || "image/png", options?.quality || 1)
            return dataUrl
          } catch (error) {
            console.error("Export failed:", error)
            return ""
          }
        },
      }
    }
  }, [stageRef, backgroundImage, logoImage, textData, imagePosition, frameColor, secondaryColor, imageDataUrl])

  const getImageAtPosition = (x: number, y: number): boolean => {
    if (!backgroundImage) return false

    const canvasAspect = 1080 / 1350
    const imgAspect = backgroundImage.width / backgroundImage.height

    let drawWidth, drawHeight, drawX, drawY

    if (imgAspect > canvasAspect) {
      drawHeight = 1350
      drawWidth = drawHeight * imgAspect
      drawX = (1080 - drawWidth) / 2 + imagePosition.x
      drawY = imagePosition.y
    } else {
      drawWidth = 1080
      drawHeight = drawWidth / imgAspect
      drawX = imagePosition.x
      drawY = (1350 - drawHeight) / 2 + imagePosition.y
    }

    return x >= drawX && x <= drawX + drawWidth && y >= drawY && y <= drawY + drawHeight
  }

  const getTextAtPosition = (x: number, y: number): string | null => {
    for (const text of textData) {
      const slot = defaultTemplate.textSlots.find((s) => s.id === text.id)
      if (!slot) continue

      if (x >= text.x && x <= text.x + slot.width && y >= text.y && y <= text.y + slot.height) {
        return text.id
      }
    }
    return null
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 1080
    const y = ((e.clientY - rect.top) / rect.height) * 1350 // Updated coordinate calculation for 1350px height

    const textId = getTextAtPosition(x, y)
    if (textId) {
      const text = textData.find((t) => t.id === textId)
      if (text) {
        setDraggedText(textId)
        setDragOffset({ x: x - text.x, y: y - text.y })
        return
      }
    }

    if (getImageAtPosition(x, y)) {
      setDraggedImage(true)
      setDragOffset({ x: x - imagePosition.x, y: y - imagePosition.y })
    }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 1080 - dragOffset.x
    const y = ((e.clientY - rect.top) / rect.height) * 1350 - dragOffset.y // Updated coordinate calculation for 1350px height

    if (draggedText) {
      onTextDrag(draggedText, x, y)
    } else if (draggedImage) {
      setImagePosition({ x, y })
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

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    if (!canvasRef.current || e.touches.length !== 1) return

    const rect = canvasRef.current.getBoundingClientRect()
    const touch = e.touches[0]
    const x = ((touch.clientX - rect.left) / rect.width) * 1080
    const y = ((touch.clientY - rect.top) / rect.height) * 1350 // Updated coordinate calculation for 1350px height

    const textId = getTextAtPosition(x, y)
    if (textId) {
      const text = textData.find((t) => t.id === textId)
      if (text) {
        setDraggedText(textId)
        setDragOffset({ x: x - text.x, y: y - text.y })
        return
      }
    }

    if (getImageAtPosition(x, y)) {
      setDraggedImage(true)
      setDragOffset({ x: x - imagePosition.x, y: y - imagePosition.y })
    }
  }

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    if (!canvasRef.current || e.touches.length !== 1) return

    const rect = canvasRef.current.getBoundingClientRect()
    const touch = e.touches[0]
    const x = ((touch.clientX - rect.left) / rect.width) * 1080 - dragOffset.x
    const y = ((touch.clientY - rect.top) / rect.height) * 1350 - dragOffset.y // Updated coordinate calculation for 1350px height

    if (draggedText) {
      onTextDrag(draggedText, x, y)
    } else if (draggedImage) {
      setImagePosition({ x, y })
    }
  }

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault()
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
        width={300}
        height={375} // Updated canvas preview height to maintain 1080:1350 ratio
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
