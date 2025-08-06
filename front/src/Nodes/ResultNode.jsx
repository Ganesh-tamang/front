import { useState, useEffect } from "react";
import { Handle, Position, useStore } from "reactflow";
import "./HandleStyles.css"; // Assuming you have a CSS file for styling
import useConnectionCheck from "../hooks/useConnectionCheck";

const ResultNode = ({ data,id }) => {
  const edges = useStore((s) => s.edges); 
  const { isTargetConnected } = useConnectionCheck(id);
  const [imgWidth, setImgWidth] = useState("auto");
  const [parsedValue, setParsedValue] = useState(null);

  const isImage = typeof data.value === "string" && (
    data.value.startsWith("data:image/jpeg;base64") ||
    data.value.startsWith("data:image/png;base64")
  );

  const imageSrc = isImage ? data.value : null;

  useEffect(() => {
    if (!isImage && typeof data.value === "string") {
      try {
        const parsed = JSON.parse(data.value);
        setParsedValue(parsed);
      } catch {
        setParsedValue(null);
      }
    }
  }, [data.value, isImage]);

  useEffect(() => {
    if (isImage && imageSrc) {
      const img = new Image();
      img.src = imageSrc;
      img.onload = () => setImgWidth(img.width);
    }
  }, [imageSrc, isImage]);

  const renderList = (list) => (
    <ul style={{ paddingLeft: 20 }}>
      {list.map((item, index) => (
        <li key={index}>
          {Array.isArray(item)
            ? renderList(item)
            : typeof item === "object"
            ? JSON.stringify(item)
            : String(item)}
        </li>
      ))}
    </ul>
  );

  const lowerValue = typeof data.value === "string" ? data.value.toLowerCase() : "";
  let backgroundColor = "white"; 

  if (lowerValue.includes("not good")) {
    backgroundColor = "#ffcccc"; 
  } else if (lowerValue.includes("good")) {
    backgroundColor = "#ccffcc"; 
  }

  return (
    <div
      className="result-node"
      style={{ width: isImage ? imgWidth : "auto", backgroundColor }}
    >
      <Handle 
        type="target" 
        position={Position.Left} 
        className="custom-handle"
        style={{ backgroundColor: isTargetConnected("input") ? "#4CAF50" : "#0eff00" }}
        id="input"
      />
      <div className="node-content">
        <div className="node-label">Result</div>
        <div 
          className="result-value" 
          style={{ Height: "100%", overflow: "auto" }}
        >
          {isImage ? (
            <img 
              src={imageSrc} 
              alt="Result" 
              style={{ width: "100%" }} 
            />
          ) : parsedValue && Array.isArray(parsedValue) ? (
            renderList(parsedValue)
          ) : (
            <span>{parsedValue ?? String(data.value)}</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResultNode;
