"use client"

import { useState } from "react"

interface ColorPickerProps {
  currentColor: string
  onColorChange: (color: string) => void
  secondaryColor?: string
  onSecondaryColorChange?: (color: string) => void
}

export default function ColorPicker({
  currentColor,
  onColorChange,
  secondaryColor = "#656565",
  onSecondaryColorChange,
}: ColorPickerProps) {
  const [isFramePickerOpen, setIsFramePickerOpen] = useState(false)
  const [isAccentPickerOpen, setIsAccentPickerOpen] = useState(false)

  return (
    <div className="space-y-3">
      <div className="relative">
        <button
          onClick={() => setIsFramePickerOpen(!isFramePickerOpen)}
          className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 transition-colors w-full"
        >
          <div className="w-6 h-6 rounded border border-gray-300" style={{ backgroundColor: currentColor }} />
          <span className="text-sm font-medium">Color del marco</span>
        </button>

        {isFramePickerOpen && (
          <div className="absolute top-full left-0 mt-2 p-3 bg-white border border-gray-300 rounded-lg shadow-lg z-10 w-full min-w-[200px]">
            <label className="block text-xs font-medium text-gray-700 mb-2">Color</label>
            <input
              type="color"
              value={currentColor}
              onChange={(e) => onColorChange(e.target.value)}
              className="w-full h-10 rounded border border-gray-300 cursor-pointer"
            />
          </div>
        )}
      </div>

      {onSecondaryColorChange && (
        <div className="relative">
          <button
            onClick={() => setIsAccentPickerOpen(!isAccentPickerOpen)}
            className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 transition-colors w-full"
          >
            <div className="w-6 h-6 rounded border border-gray-300" style={{ backgroundColor: secondaryColor }} />
            <span className="text-sm font-medium">Color Secundario</span>
          </button>

          {isAccentPickerOpen && (
            <div className="absolute top-full left-0 mt-2 p-3 bg-white border border-gray-300 rounded-lg shadow-lg z-10 w-full min-w-[200px]">
              <label className="block text-xs font-medium text-gray-700 mb-2">Color</label>
              <input
                type="color"
                value={secondaryColor}
                onChange={(e) => onSecondaryColorChange(e.target.value)}
                className="w-full h-10 rounded border border-gray-300 cursor-pointer"
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
