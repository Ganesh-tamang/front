import  { useState, useRef,useEffect } from "react";
import { Handle, Position, useReactFlow } from "reactflow";
import "./CameraInputNode.css";

const CameraInputNode = ({ id,data }) => {
  const [imageSrc, setImageSrc] = useState(null);
  const wsStreamRef = useRef(null);
  const wsTriggerRef = useRef(null);
  const didMount = useRef(false);
  const {setNodes} = useReactFlow();

 useEffect(() => {
    if (didMount.current) {
      setNodes((nodes) =>
        nodes.map((node) =>
          node.id === id ? { ...node, data: { ...node.data, imageSrc } } : node
        )
      );
    } else {
      didMount.current = true;
    }
  }, [imageSrc, id, setNodes]);

  const handleDeviceCommand = async (command) => {
    try {
        const response = await fetch(`http://localhost:8000/${command}`);
        const result = await response.json();  
        console.log("message", result);
    } catch (err) {
      console.error(`Error sending ${command}:`, err);
    }
  };


  const triggerCapture = async () => {
    try {
      await fetch("http://localhost:8000/grab");
      console.log("tigger grab started")
      if (!wsTriggerRef.current || wsTriggerRef.current.readyState !== WebSocket.OPEN) {
        const ws = new WebSocket("ws://127.0.0.1:8000/trigger");
        wsTriggerRef.current = ws;

        ws.onopen = () => {
          console.log("Trigger WebSocket connected");
          ws.send("capture_frame");
        };

        ws.onmessage = (event) => {
          try {
            const dataJson = JSON.parse(event.data);
            console.log("image received",dataJson)
            if (dataJson === "No image available") {
              console.warn("No image available");
            } else {
              const base64Image = `data:image/jpeg;base64,${dataJson}`;
              setImageSrc(base64Image);
              data.setValue(base64Image);
            }
          } catch (err) {
            console.error("Error parsing trigger response:", err);
          }
        };

        ws.onclose = () => console.log("Trigger WebSocket closed");
        ws.onerror = (err) => console.error("Trigger WebSocket error:", err);
      } else {
        wsTriggerRef.current.send("capture_frame");
      }
    } catch (err) {
      console.error("Trigger error:", err);
    }
  };

  const closeDevice = async () => {
    try {
      await fetch("http://localhost:8000/close");
      console.log("Close device command sent");

      if (wsStreamRef.current) {
        wsStreamRef.current.close();
        wsStreamRef.current = null;
      }

      if (wsTriggerRef.current) {
        wsTriggerRef.current.close();
        wsTriggerRef.current = null;
      }
    } catch (err) {
      console.error("Error closing device:", err);
    }
  };

  return (
    <div className="camera-input-node">
      <div className="node-header">
        <span className="node-title">Camera Input</span>
      </div>

      {/* Image preview area */}
      <div className="image-clickable" onClick={triggerCapture}>
        {imageSrc ? (
          <img src={imageSrc} alt="Live Feed" className="image-preview" />
        ) : (
          <div className="image-placeholder">Click to Capture</div>
        )}
      </div>

      {/* Control buttons */}
      <div className="camera-controls">
        <button onClick={() => handleDeviceCommand("enum")}>Enum</button>
        <button onClick={() => handleDeviceCommand("open")}>Open</button>
        <button onClick={triggerCapture}>Trigger</button>
        <button onClick={closeDevice}>Close</button>
      </div>

      <Handle type="source" position={Position.Right} id="imageOut" className="custom-handle" />
    </div>
  );
};

export default CameraInputNode;
