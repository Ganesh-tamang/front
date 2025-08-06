import FunctionNode from "../Nodes/FunctionNode";
import ImageInputNode from "../Nodes/ImageInputNode";
import InputNode from "../Nodes/InputNode";
import ResultNode from "../Nodes/ResultNode";
import ModelInputNode from "../Nodes/ModelInputNode";
import RoiInputNode from "../Nodes/ROINode";
import DetectionResultNode from "../Nodes/DetectionResultNode";
import CameraInputNode from "../Nodes/CameraInputNode";


export const DefaultInputList = [
    { id: "string-input", label: "String Input" },
    { id: "number-input", label: "Number Input" },
    { id: "image-input", label: "Image Input" },
    { id: "model-input", label: "Model Input"},
    { id: "roi-input", label: "ROI Input" },
    { id: "detection-result", label: "Detection Result" },
    { id: "camera-input", label: 'Camera Input'},

  ];
  
  export const nodeTypes = {
    functionNode: FunctionNode,
    inputNode: InputNode,
    imageInputNode: ImageInputNode,
    resultNode: ResultNode,
    modelInputNode: ModelInputNode,
    roiInputNode: RoiInputNode,
    detectionResultNode: DetectionResultNode,
    cameraInputNode: CameraInputNode
  };