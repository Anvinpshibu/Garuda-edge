# Garuda Edge Core

High-performance computer vision backend for NVIDIA Jetson Nano.

## Features
- **GStreamer Ingestion**: Hardware-accelerated RTSP decoding.
- **TensorRT Inference**: Optimized AI execution.
- **Async Event Engine**: Real-time rule-based triggers.
- **FastAPI**: Modern, high-performance web interface.

## Installation
1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Run the application:
   ```bash
   python -m app.main
   ```

## Development
- API documentation: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/health`
