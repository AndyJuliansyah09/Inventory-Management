"use client"

import { useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from "react"
import JsBarcode from "jsbarcode"

export interface BarcodeDisplayRef {
  downloadPng: (filename?: string) => void
  downloadSvg: (filename?: string) => void
}

interface BarcodeDisplayProps {
  value: string
  width?: number
  height?: number
  displayValue?: boolean
  className?: string
}

export const BarcodeDisplay = forwardRef<BarcodeDisplayRef, BarcodeDisplayProps>(
  function BarcodeDisplay(
    { value, width = 2, height = 80, displayValue = true, className },
    ref
  ) {
    const svgRef = useRef<SVGSVGElement>(null)

    useEffect(() => {
      if (svgRef.current && value) {
        try {
          JsBarcode(svgRef.current, value, {
            format: "CODE128",
            width,
            height,
            displayValue,
            fontOptions: "bold",
            fontSize: 14,
            margin: 10,
            background: "transparent",
          })
        } catch {
          // Invalid barcode value — render nothing
        }
      }
    }, [value, width, height, displayValue])

    const downloadSvg = useCallback((filename = "barcode") => {
      if (!svgRef.current) return
      const svgData = new XMLSerializer().serializeToString(svgRef.current)
      const blob = new Blob([svgData], { type: "image/svg+xml" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${filename}.svg`
      a.click()
      URL.revokeObjectURL(url)
    }, [])

    const downloadPng = useCallback((filename = "barcode") => {
      if (!svgRef.current) return
      const svgEl = svgRef.current
      const svgData = new XMLSerializer().serializeToString(svgEl)
      const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" })
      const url = URL.createObjectURL(svgBlob)

      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement("canvas")
        // Use devicePixelRatio for crisp rendering
        const scale = window.devicePixelRatio || 2
        canvas.width = svgEl.clientWidth * scale
        canvas.height = svgEl.clientHeight * scale
        const ctx = canvas.getContext("2d")!
        ctx.scale(scale, scale)
        ctx.fillStyle = "#ffffff"
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 0, 0)
        URL.revokeObjectURL(url)

        canvas.toBlob((blob) => {
          if (!blob) return
          const pngUrl = URL.createObjectURL(blob)
          const a = document.createElement("a")
          a.href = pngUrl
          a.download = `${filename}.png`
          a.click()
          URL.revokeObjectURL(pngUrl)
        }, "image/png")
      }
      img.src = url
    }, [])

    useImperativeHandle(ref, () => ({ downloadPng, downloadSvg }), [downloadPng, downloadSvg])

    if (!value) return null

    return <svg ref={svgRef} className={className} />
  }
)
