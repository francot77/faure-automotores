"use client"

import type React from "react"
import { useState, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input, Textarea } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Upload, Download, Share2 } from "lucide-react"
import CanvasEditor from "@/components/canvas-editor"
import ColorPicker from "@/components/color-picker"

// Template definition interface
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

interface Template {
  id: string
  name: string
  backgroundStrip?: {
    x: number
    y: number
    width: number
    height: number
    fill: string
    opacity?: number
  }
  textSlots: TextSlot[]
}

const defaultTemplate: Template = {
  id: "vehicle-seller",
  name: "Plantilla Vehículos",
  textSlots: [
    {
      id: "marcaModelo",
      label: "Marca y Modelo",
      defaultText: "Ingresar Vehiculo",
      x: 580, // Moved to right side
      y: 1160, // Moved to bottom frame area
      width: 450, // Reduced width
      height: 40, // Reduced height
      fontSize: 50, // Adjusted font size
      minFontSize: 28,
      fontFamily: "Arial Black",
      fill: "#ffffff",
      align: "left",
      stroke: "#000000",
      strokeWidth: 1,
    },
    {
      id: "detalles",
      label: "Detalles",
      defaultText: "Ingresar detalles",
      x: 580, // Moved to right side
      y: 1210, // Moved to bottom frame area
      width: 450, // Reduced width
      height: 60, // Adjusted height
      fontSize: 30, // Adjusted font size
      minFontSize: 16,
      fontFamily: "Arial",
      fill: "#cccccc",
      align: "left",
    },
    {
      id: "precio",
      label: "Precio",
      defaultText: "$123456",
      x: 70, // Moved to left side in price box
      y: 1175, // Positioned in price box
      width: 210, // Reduced width to fit price box
      height: 30, // Reduced height
      fontSize: 30, // Adjusted font size
      minFontSize: 20,
      fontFamily: "Arial Black",
      fill: "#ffffff",
      align: "center",
    },
    {
      id: "contacto",
      label: "Contacto",
      defaultText: "📍 Villa Elisa, Entre Ríos | 📞 +54 9 3447 123456",
      x: 150, // Centered between price and right text
      y: 1310, // Positioned at bottom of frame
      width: 500, // Adjusted width
      height: 30, // Reduced height
      fontSize: 26, // Adjusted font size
      minFontSize: 14,
      fontFamily: "Arial",
      fill: "#cccccc",
      align: "left",
    },
    {
      id: "instagram",
      label: "Instagram",
      defaultText: "📷Faure Automotores",
      x: 800, // Centered between price and right text
      y: 1310, // Positioned at bottom of frame
      width: 500, // Adjusted width
      height: 30, // Reduced height
      fontSize: 26, // Adjusted font size
      minFontSize: 14,
      fontFamily: "Arial",
      fill: "#cccccc",
      align: "left",
    },
  ],
}

interface TextData {
  id: string
  text: string
  x: number
  y: number
  fontSize: number
}

export default function InstagramEditor() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [frameColor, setFrameColor] = useState<string>("#1a1a1a")
  const [secondaryColor, setSecondaryColor] = useState<string>("#656565")
  const [textData, setTextData] = useState<TextData[]>(
    defaultTemplate.textSlots.map((slot) => ({
      id: slot.id,
      text: slot.defaultText,
      x: slot.x,
      y: slot.y,
      fontSize: slot.fontSize,
    })),
  )
  const stageRef = useRef<any>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Calculate font size based on text length and slot constraints
  const calculateFontSize = useCallback((text: string, slot: any): number => {
    const baseSize = slot.fontSize
    const minSize = slot.minFontSize
    const maxChars = Math.floor(slot.width / (baseSize * 0.6)) // Rough estimation

    if (text.length <= maxChars) return baseSize

    const ratio = maxChars / text.length
    const newSize = Math.max(baseSize * ratio, minSize)
    return Math.floor(newSize)
  }, [])

  // Handle image upload
  const handleImageUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setUploadedImage(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }, [])

  // Handle text change
  const handleTextChange = useCallback(
    (id: string, newText: string) => {
      const slot = defaultTemplate.textSlots.find((s) => s.id === id)
      if (!slot) return

      /* const newFontSize = calculateFontSize(newText, slot) */

      setTextData(prev =>
        prev.map(item => item.id === id ? { ...item, text: newText } : item)
      )
    },
    [calculateFontSize],
  )

  // Handle text drag
  const handleTextDrag = useCallback((id: string, x: number, y: number) => {
    setTextData((prev) => prev.map((item) => (item.id === id ? { ...item, x, y } : item)))
  }, [])

  const handleTextDragEnd = useCallback((id: string) => {
    // Text now stays in the position where it was released
  }, [])

  // Export as PNG
  const handleExport = useCallback(async () => {
    if (!stageRef.current) return

    try {
      const uri = await stageRef.current.toDataURL({
        mimeType: "image/png",
        quality: 1,
        pixelRatio: 1,
      })

      if (!uri) {
        console.error("Failed to generate image data")
        return
      }

      const link = document.createElement("a")
      link.download = "instagram-post.png"
      link.href = uri
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      console.error("Export failed:", error)
    }
  }, [])

  // Share using Web Share API
  const handleShare = useCallback(async () => {
    if (!stageRef.current) return

    try {
      const uri = await stageRef.current.toDataURL({
        mimeType: "image/png",
        quality: 1,
        pixelRatio: 1,
      })

      if (!uri) {
        console.error("Failed to generate image data")
        return
      }

      if (navigator.share && navigator.canShare) {
        try {
          // Convert data URL to blob
          const response = await fetch(uri)
          const blob = await response.blob()
          const file = new File([blob], "instagram-post.png", { type: "image/png" })

          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: "Mi Post de Instagram",
              files: [file],
            })
            return
          }
        } catch (error) {
          console.log("Error sharing:", error)
        }
      }

      // Fallback to download
      const link = document.createElement("a")
      link.download = "instagram-post.png"
      link.href = uri
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      console.error("Share failed:", error)
    }
  }, [])

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-md mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground">Faure Automotores</h1>
        </div>

        {/* Image Upload */}
        <Card className="p-4">
          <div className="space-y-4">
            <Button onClick={() => fileInputRef.current?.click()} className="w-full" variant="outline">
              <Upload className="w-4 h-4 mr-2" />
              Subir Foto del Vehículo
            </Button>
            <Input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="space-y-4">
            <h3 className="font-semibold">Personalización</h3>
            <ColorPicker
              currentColor={frameColor}
              onColorChange={setFrameColor}
              secondaryColor={secondaryColor}
              onSecondaryColorChange={setSecondaryColor}
            />
          </div>
        </Card>

        {/* Text Inputs */}
        <Card className="p-4">
          <div className="space-y-4">
            <h3 className="font-semibold">Información del Vehículo</h3>
            {defaultTemplate.textSlots.map((slot) => {
              const currentText = textData.find((t) => t.id === slot.id)?.text || ""
              return (
                <div key={slot.id}>
                  <label className="block text-sm font-medium mb-1">{slot.label}</label>
                  {slot.id === "detalles" ? (
                    <Textarea
                      value={currentText}
                      onChange={(e) => handleTextChange(slot.id, e.target.value)}
                      placeholder={slot.defaultText}
                      rows={3}
                      className="resize-none"
                    />
                  ) : (
                    <Input
                      value={currentText}
                      onChange={(e) => handleTextChange(slot.id, e.target.value)}
                      placeholder={slot.defaultText}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </Card>

        {/* Canvas */}
        <Card className="p-4">
          <CanvasEditor
            uploadedImage={uploadedImage}
            textData={textData}
            onTextDrag={handleTextDrag}
            onTextDragEnd={handleTextDragEnd}
            stageRef={stageRef}
            frameColor={frameColor}
            secondaryColor={secondaryColor}
          />
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button onClick={handleExport} className="flex-1">
            <Download className="w-4 h-4 mr-2" />
            Descargar
          </Button>
          <Button onClick={handleShare} variant="outline" className="flex-1 bg-transparent">
            <Share2 className="w-4 h-4 mr-2" />
            Compartir
          </Button>
        </div>
      </div>
    </div>
  )
}
