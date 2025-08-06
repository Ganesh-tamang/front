import { useState, useEffect, useRef, useCallback } from "react";
import { Handle, Position, useReactFlow, useStore } from "reactflow";
import "./HandleStyles.css";
import useConnectionCheck from "../hooks/useConnectionCheck";

const COLORS = ["red", "green", "blue", "yellow", "purple"];
const DRAW_MODES = ["rectangle", "line"];

const isPointNearLine = (point, line, threshold = 5) => {
  const { x1, y1, x2, y2 } = line;
  const A = point.x - x1;
  const B = point.y - y1;
  const C = x2 - x1;
  const D = y2 - y1;

  const dot = A * C + B * D;
  const len_sq = C * C + D * D;
  const param = len_sq !== 0 ? dot / len_sq : -1;

  let xx, yy;
  if (param < 0) {
    xx = x1;
    yy = y1;
  } else if (param > 1) {
    xx = x2;
    yy = y2;
  } else {
    xx = x1 + param * C;
    yy = y1 + param * D;
  }

  const dx = point.x - xx;
  const dy = point.y - yy;
  return dx * dx + dy * dy <= threshold * threshold;
};

const isPointInRect = (point, rect) => {
  const minX = Math.min(rect.x, rect.x + rect.width);
  const maxX = Math.max(rect.x, rect.x + rect.width);
  const minY = Math.min(rect.y, rect.y + rect.height);
  const maxY = Math.max(rect.y, rect.y + rect.height);
  return point.x >= minX && point.x <= maxX && point.y >= minY && point.y <= maxY;
};

const RoiInputNode = ({ data,id }) => {
  const edges = useStore((s) => s.edges); 
  const { isTargetConnected } = useConnectionCheck(id);
  console.log("ROI Input Node Data:", data);
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [imgSize, setImgSize] = useState({ width: 0, height: 0 });
  const [startPos, setStartPos] = useState(null);
  const [shapes, setShapes] = useState(data.shapes || []);
  const [selectedColor, setSelectedColor] = useState("red");
  const [drawMode, setDrawMode] = useState("rectangle");
  const { getViewport, setNodes } = useReactFlow();
  const didMount = useRef(false);

  const isImage = typeof data.value === "string" &&
    (data.value.startsWith("data:image/jpeg;base64") || data.value.startsWith("data:image/png;base64"));

  const imageSrc = isImage ? data.value : null;

  useEffect(() => {
    if (didMount.current) {
      setNodes((nodes) =>
        nodes.map((node) =>
          node.id === id ? { ...node, data: { ...node.data, shapes } } : node
        )
      );
    } else {
      didMount.current = true;
    }
  }, [shapes, id, setNodes]);

  const prevImageSrc = useRef(imageSrc);
  useEffect(() => {
    if (prevImageSrc.current !== imageSrc) {
      setShapes([]);
      prevImageSrc.current = imageSrc;
    }
  }, [imageSrc]);

  useEffect(() => {
    if (isImage && imageSrc) {
      const img = new Image();
      img.src = imageSrc;
      img.onload = () => {
        setImgSize({ width: img.naturalWidth, height: img.naturalHeight });
        if (canvasRef.current) {
          canvasRef.current.width = img.naturalWidth;
          canvasRef.current.height = img.naturalHeight;
          const ctx = canvasRef.current.getContext("2d");
          drawAllShapes(ctx);
        }
      };
    }
  }, [imageSrc, isImage]);

  const drawAllShapes = useCallback((ctx) => {
    if (!ctx) return;
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    shapes.forEach((shape) => {
      ctx.strokeStyle = shape.color;
      ctx.lineWidth = 2;
      if (shape.type === "rectangle") {
        ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
      } else if (shape.type === "line") {
        ctx.beginPath();
        ctx.moveTo(shape.x1, shape.y1);
        ctx.lineTo(shape.x2, shape.y2);
        ctx.stroke();
      }
    });
  }, [shapes]);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    drawAllShapes(ctx);
  }, [shapes, drawAllShapes]);

  const getCorrectedMousePosition = (e) => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const containerRect = containerRef.current.getBoundingClientRect();
    const { zoom } = getViewport();
    const relativeX = e.clientX - containerRect.left;
    const relativeY = e.clientY - containerRect.top;
    return {
      x: relativeX / zoom + containerRef.current.scrollLeft,
      y: relativeY / zoom + containerRef.current.scrollTop,
    };
  };

  const handleMouseDown = (e) => {
    e.stopPropagation();
    if (e.button === 0) {
      setStartPos(getCorrectedMousePosition(e));
    }
  };

  const handleMouseMove = (e) => {
    e.stopPropagation();
    if (!startPos) return;

    const { x, y } = getCorrectedMousePosition(e);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;

    drawAllShapes(ctx);
    ctx.strokeStyle = selectedColor;
    ctx.lineWidth = 2;

    if (drawMode === "rectangle") {
      ctx.strokeRect(startPos.x, startPos.y, x - startPos.x, y - startPos.y);
    } else if (drawMode === "line") {
      ctx.beginPath();
      ctx.moveTo(startPos.x, startPos.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const handleMouseUp = (e) => {
    e.stopPropagation();
    if (e.button !== 0 || !startPos) return;
    const { x, y } = getCorrectedMousePosition(e);

    if (drawMode === "rectangle" && Math.abs(x - startPos.x) > 2 && Math.abs(y - startPos.y) > 2) {
      setShapes((prev) => [...prev, { type: "rectangle", x: startPos.x, y: startPos.y, width: x - startPos.x, height: y - startPos.y, color: selectedColor }]);
    } else if (drawMode === "line" && (x !== startPos.x || y !== startPos.y)) {
      setShapes((prev) => [...prev, { type: "line", x1: startPos.x, y1: startPos.y, x2: x, y2: y, color: selectedColor }]);
    }

    setStartPos(null);
  };

  const handleMouseLeave = () => {
    if (startPos) {
      setStartPos(null);
      const ctx = canvasRef.current?.getContext("2d");
      drawAllShapes(ctx);
    }
  };

  const handleContextMenu = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const point = getCorrectedMousePosition(e);
    let updated = false;
    const newShapes = [...shapes];

    for (let i = newShapes.length - 1; i >= 0; i--) {
      const shape = newShapes[i];
      if (
        (shape.type === "rectangle" && isPointInRect(point, shape)) ||
        (shape.type === "line" && isPointNearLine(point, shape))
      ) {
        newShapes.splice(i, 1);
        updated = true;
        break;
      }
    }

    if (updated) {
      setShapes(newShapes);
    }
  };

  return (
    <div className="roi-node" style={{
      width: 640,
      height: 640,
      background: "#f9f9f9",
      borderRadius: 8,
      border: "1px solid #ccc",
      padding: 5,
      display: "flex",
      flexDirection: "column",
      fontFamily: "Inter, sans-serif"
    }}>
      <Handle type="target" position={Position.Left} className="custom-handle" style={{backgroundColor: isTargetConnected("input")?'#4CAF50':'#0eff00'}} id="input" />
      <Handle type="source" position={Position.Right} className="custom-handle" />

      <div className="node-header" style={{ flexShrink: 0 }}>
        <div className="node-label" style={{ marginBottom: 5, fontWeight: "bold" }}>ROI Input</div>
        <select value={selectedColor} onChange={(e) => setSelectedColor(e.target.value)} style={{
          marginBottom: 5, width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #ddd'
        }}>
          {COLORS.map((c) => (<option key={c} value={c}>{c}</option>))}
        </select>
        <select value={drawMode} onChange={(e) => setDrawMode(e.target.value)} style={{
          marginBottom: 5, width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #ddd'
        }}>
          {DRAW_MODES.map((mode) => (<option key={mode} value={mode}>{mode}</option>))}
        </select>
      </div>

      {isImage && (
        <div ref={containerRef} style={{
          position: "relative", flex: 1, overflow: "auto",
          minHeight: 0, borderRadius: '4px', border: '1px solid #eee'
        }}>
          <div style={{ position: 'relative', width: imgSize.width, height: imgSize.height }}>
            <img src={imageSrc} alt="ROI" style={{
              display: "block", width: imgSize.width, height: imgSize.height
            }} />
            <canvas
              ref={canvasRef}
              className="nodrag"
              width={imgSize.width}
              height={imgSize.height}
              style={{ position: "absolute", top: 0, left: 0, cursor: "crosshair" }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseLeave}
              onContextMenu={handleContextMenu}
            />
          </div>
        </div>
      )}
    </div>
  );
};


export default RoiInputNode;
