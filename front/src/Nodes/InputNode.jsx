import { useState } from "react";
import { Handle, Position, useStore } from "reactflow";
import "./InputNode.css";
import useConnectionCheck from "../hooks/useConnectionCheck";


const InputNode = ({ data, id }) => {
  const edges = useStore((s) => s.edges); 
  const { isSourceConnected } = useConnectionCheck(id);
  const [localValue, setLocalValue] = useState(data.value || "");
  console.log("InputNode Data:-------------");
  const handleChange = (e) => {
    const input = e.target.value;
    setLocalValue(input);

    try {
      data.setValue(JSON.parse(input));
    } catch {
      data.setValue(input)
    } 
  };

  return (
    <div className="input-node">     
      <div className="node-content">
        <input
          type="string"
          className="text-input"
          placeholder="Enter value"
          value={localValue}
          onChange={handleChange}
        />
      </div>

      <Handle type="source" position={Position.Right} className="custom-handle" 
      style={{ backgroundColor: isSourceConnected("output") ? "#4CAF50" : "#0eff00" }}
      id="output"
      />
    </div>
  );
};

export default InputNode;