import React, { useEffect, useRef } from "react"

const GridBackground = () => {
  const canvasRef = useRef(null)
  const rafRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d", { alpha: false, desynchronized: true })

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2) // cap DPR = 2 เพื่อ performance
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0) // รีเซ็ตสเกลทุกครั้ง
    }
    resizeCanvas()

    // พารามิเตอร์กริด
    const gridSize = 80
    const lineWidth = 1.5
    const lineColor = "rgba(255, 255, 255, 0.12)"
    let posX = 0, posY = 0, velX = 0.5, velY = 0.3
    let autoSpeedX = 0.5, autoSpeedY = 0.3
    const autoSpeedMax = 1.2, autoSpeedSmooth = 0.015
    const mousePower = 0.02, friction = 0.96
    let lastMouseX = null, lastMouseY = null, avgMoveX = 0, avgMoveY = 0

    const onMouseMove = (e) => {
      if (lastMouseX !== null && lastMouseY !== null) {
        const dx = e.clientX - lastMouseX
        const dy = e.clientY - lastMouseY
        velX += dx * mousePower
        velY += dy * mousePower
        avgMoveX = avgMoveX * 0.9 + dx * 0.1
        avgMoveY = avgMoveY * 0.9 + dy * 0.1
      }
      lastMouseX = e.clientX
      lastMouseY = e.clientY
    }
    window.addEventListener("mousemove", onMouseMove)

    // สร้าง gradient ล่วงหน้า
    let bgGradient
    const updateGradient = () => {
      const h = window.innerHeight
      bgGradient = ctx.createLinearGradient(0, 0, 0, h)
      bgGradient.addColorStop(0, "#ff0000")
      bgGradient.addColorStop(1, "#000000")
    }
    updateGradient()

    const drawGrid = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      ctx.fillStyle = bgGradient
      ctx.fillRect(0, 0, w, h)

      ctx.strokeStyle = lineColor
      ctx.lineWidth = lineWidth

      const offsetX = posX % gridSize
      const offsetY = posY % gridSize

      ctx.beginPath()
      for (let x = offsetX; x < w + gridSize; x += gridSize) {
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
      }
      ctx.stroke()

      ctx.beginPath()
      for (let y = offsetY; y < h + gridSize; y += gridSize) {
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
      }
      ctx.stroke()
    }

    const animate = () => {
      const targetAutoX = Math.sign(avgMoveX) * autoSpeedMax || autoSpeedX
      const targetAutoY = Math.sign(avgMoveY) * autoSpeedMax || autoSpeedY
      autoSpeedX += (targetAutoX - autoSpeedX) * autoSpeedSmooth
      autoSpeedY += (targetAutoY - autoSpeedY) * autoSpeedSmooth
      posX += autoSpeedX + velX
      posY += autoSpeedY + velY
      velX *= friction
      velY *= friction
      avgMoveX *= 0.98
      avgMoveY *= 0.98

      drawGrid()
      rafRef.current = requestAnimationFrame(animate)
    }
    animate()

    const onResize = () => { resizeCanvas(); updateGradient() }
    window.addEventListener("resize", onResize)

    return () => {
      window.removeEventListener("resize", onResize)
      window.removeEventListener("mousemove", onMouseMove)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return <canvas ref={canvasRef} className="fixed inset-0 w-full h-full" />
}

export default GridBackground
