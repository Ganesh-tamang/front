import ReactFlow, { MiniMap, Controls, Background,useReactFlow } from "reactflow";
import "reactflow/dist/style.css";

import { useNodeDrop } from "../hooks/useNodeDrop";

const rfStyle = {
  backgroundColor: "#F8FAFC",
};
const FlowCanvasInner = ({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onEdgeUpdate,
  onEdgeUpdateStart,
  onEdgeUpdateEnd,
  onConnect,
  nodeTypes,
  setSelectedNodeId,
  // onDrop,
  onInit,
  nodeId,
  inputNodeCount,
  functionDict ,
  setInputs,
  setNodes,
  setEdges,
  setNodeId,
  setInputNodeCount
}) => {
  const { screenToFlowPosition } = useReactFlow();

  // ⚠️ useNodeDrop is now called inside FlowCanvas
  const { onDrop } = useNodeDrop({
    nodeId,
    inputNodeCount,
    functionDict,
    setInputs,
    setNodes,
    setEdges,
    setNodeId,
    setInputNodeCount,
    screenToFlowPosition,  // now valid

  });
  return (
    <div
      className="drop-area"
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onEdgeUpdate={onEdgeUpdate}
        onEdgeUpdateStart={onEdgeUpdateStart}
        onEdgeUpdateEnd={onEdgeUpdateEnd}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        onDragOver={(event) => event.preventDefault()}
        onDrop={onDrop}
        onNodeClick={(event, node) => setSelectedNodeId(node.id)}
        onInit={onInit}
        style={rfStyle}
      >
        <MiniMap />
        <Controls />
        <Background />
      </ReactFlow>
    </div>
  );
};

// const FlowCanvas = (props) => (
//   // <ReactFlowProvider>
//     <FlowCanvasInner {...props} />
//   // </ReactFlowProvider>
// );

export default FlowCanvasInner;
