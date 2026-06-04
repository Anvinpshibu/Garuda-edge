import numpy as np
from loguru import logger
import os

class InferenceEngine:
    """
    Base class for AI models. Designed to support TensorRT (.engine) and ONNX.
    """
    def __init__(self, model_path: str):
        self.model_path = model_path
        self.engine = None
        self.context = None
        self.input_shape = (640, 640) # Default for many YOLOs

    def load_model(self):
        if self.model_path.endswith('.engine'):
            self._load_tensorrt()
        elif self.model_path.endswith('.onnx'):
            self._load_onnx()
        else:
            raise ValueError("Unsupported model format. Use .engine or .onnx")

    def _load_tensorrt(self):
        # Placeholder for TensorRT initialization
        # requires `import tensorrt as trt` which might not be on dev machine
        logger.info(f"Loading TensorRT engine from {self.model_path}")
        # In real implementation, use trt.Runtime to deserialize engine
        pass

    def _load_onnx(self):
        import onnxruntime as ort
        logger.info(f"Loading ONNX model from {self.model_path}")
        self.session = ort.InferenceSession(self.model_path)

    def run_inference(self, frame):
        """
        Execute model on a frame.
        """
        # Preprocessing -> Inference -> Postprocessing
        processed_frame = self._preprocess(frame)
        # result = self.session.run(None, {self.input_name: processed_frame})
        # return self._postprocess(result)
        return []

    def _preprocess(self, frame):
        # Resize and normalize
        return frame

    def _postprocess(self, results):
        # Extract boxes, scores, classes
        return results

class DynamicModelLoader:
    """
    Handles hot-swapping models without restarting the service.
    """
    def __init__(self):
        self.active_models = {}

    def load(self, model_id: str, path: str):
        engine = InferenceEngine(path)
        engine.load_model()
        self.active_models[model_id] = engine
        logger.info(f"Model {model_id} loaded successfully.")

    def get_model(self, model_id: str):
        return self.active_models.get(model_id)
