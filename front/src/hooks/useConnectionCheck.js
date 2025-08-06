import { useReactFlow, useStore } from "reactflow";

export default function useConnectionCheck(nodeId) {
  const edges = useStore((store) => store.edges);

  const { getEdges } = useReactFlow();

  const isTargetConnected = (handleId) =>
    getEdges().some(
      (edge) => edge.target === nodeId && edge.targetHandle === handleId
    );

  const isSourceConnected = (handleId) =>
    getEdges().some(
      (edge) => edge.source === nodeId && edge.sourceHandle === handleId
    );

  return { isTargetConnected, isSourceConnected };
}
