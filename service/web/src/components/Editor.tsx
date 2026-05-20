import { useRef, useEffect, useState, useCallback } from "react";

type Tool = "arrow" | "rect" | "text" | "blur" | "crop" | "pan";

interface Annotation {
  type: Tool;
  x: number;
  y: number;
  w?: number;
  h?: number;
  text?: string;
  color: string;
}

interface Props {
  image: string | null;
}

export default function Editor({ image }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tool, setTool] = useState<Tool>("pan");
  const [color, setColor] = useState("#ff0000");
  const [lineWidth, setLineWidth] = useState(3);
  const [drawing, setDrawing] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const bgImg = useRef<HTMLImageElement | null>(null);

  // Load image onto canvas background
  useEffect(() => {
    if (!image) return;
    const img = new Image();
    img.onload = () => {
      bgImg.current = img;
      renderCanvas();
    };
    img.src = image;
  }, [image]);

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background image
    if (bgImg.current) {
      canvas.width = bgImg.current.naturalWidth;
      canvas.height = bgImg.current.naturalHeight;
      ctx.drawImage(bgImg.current, 0, 0);
    }

    // Draw annotations
    for (const a of annotations) {
      ctx.strokeStyle = a.color;
      ctx.fillStyle = a.color;
      ctx.lineWidth = lineWidth;
      ctx.font = "18px sans-serif";

      switch (a.type) {
        case "arrow":
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(a.x + (a.w || 0), a.y + (a.h || 0));
          ctx.stroke();
          // Arrow head
          const angle = Math.atan2(a.h || 0, a.w || 0);
          ctx.beginPath();
          ctx.moveTo(a.x + (a.w || 0), a.y + (a.h || 0));
          ctx.lineTo(
            a.x + (a.w || 0) - 12 * Math.cos(angle - 0.4),
            a.y + (a.h || 0) - 12 * Math.sin(angle - 0.4)
          );
          ctx.lineTo(
            a.x + (a.w || 0) - 12 * Math.cos(angle + 0.4),
            a.y + (a.h || 0) - 12 * Math.sin(angle + 0.4)
          );
          ctx.closePath();
          ctx.fill();
          break;
        case "rect":
          ctx.strokeRect(a.x, a.y, a.w || 0, a.h || 0);
          break;
        case "text":
          ctx.fillText(a.text || "", a.x, a.y);
          break;
        case "blur":
          ctx.fillStyle = "rgba(200,200,200,0.7)";
          ctx.fillRect(a.x, a.y, a.w || 0, a.h || 0);
          break;
      }
    }
  }, [annotations, lineWidth]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  const getCanvasPos = (e: React.MouseEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (tool === "pan") return;
    const pos = getCanvasPos(e);
    setDrawing(true);
    setStartPos(pos);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!drawing || tool === "pan") return;
    const pos = getCanvasPos(e);
    // Preview
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    renderCanvas();
    const w = pos.x - startPos.x;
    const h = pos.y - startPos.y;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(startPos.x, startPos.y, w, h);
    ctx.setLineDash([]);
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!drawing || tool === "pan") return;
    setDrawing(false);
    const pos = getCanvasPos(e);
    const w = pos.x - startPos.x;
    const h = pos.y - startPos.y;
    setAnnotations((prev) => [
      ...prev,
      {
        type: tool,
        x: startPos.x,
        y: startPos.y,
        w: Math.abs(w),
        h: Math.abs(h),
        text: tool === "text" ? "text" : undefined,
        color,
      },
    ]);
  };

  const handleSave = () => {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = "snow-shot-edit.png";
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  };

  const handleClearAll = () => {
    setAnnotations([]);
    renderCanvas();
  };

  if (!image) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🖼️</div>
        <h2>暂无图片</h2>
        <p>点击「打开」选择图片，或按 Ctrl+V 粘贴剪贴板图片</p>
      </div>
    );
  }

  return (
    <div className="editor-layout">
      <div className="editor-toolbox">
        {(["pan", "arrow", "rect", "text", "blur"] as Tool[]).map((t) => (
          <button
            key={t}
            className={`tool-btn ${tool === t ? "active" : ""}`}
            onClick={() => setTool(t)}
            title={t}
          >
            {t === "pan" && "✋"}
            {t === "arrow" && "→"}
            {t === "rect" && "□"}
            {t === "text" && "Ｔ"}
            {t === "blur" && "●"}
          </button>
        ))}
        <div className="tool-separator" />
        <input
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          title="颜色"
        />
        <input
          type="range"
          min="1"
          max="10"
          value={lineWidth}
          onChange={(e) => setLineWidth(Number(e.target.value))}
          title="线宽"
          className="line-width"
        />
        <div className="tool-separator" />
        <button className="tool-btn" onClick={handleClearAll} title="清除标注">
          🗑️
        </button>
        <button className="tool-btn" onClick={handleSave} title="保存">
          💾
        </button>
      </div>
      <canvas
        ref={canvasRef}
        className="editor-canvas"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => setDrawing(false)}
      />
    </div>
  );
}
