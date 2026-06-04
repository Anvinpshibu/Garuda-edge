import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  PlayCircle, 
  Tv, 
  Wifi,
  Sparkles,
  Zap
} from 'lucide-react';
import useSecurityStore from '../../store/useSecurityStore';

// Standalone Canvas Stream Component for Streams view
const InteractiveCanvasStream = ({ camera, isPrimary = false, showOverlay = true }) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const threatBoxRef = useRef({ x: 80, y: 80, dx: 1.8, dy: 1.2 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const resizeObserver = new ResizeObserver(() => {
      if (canvas) {
        width = canvas.width = canvas.offsetWidth;
        height = canvas.height = canvas.offsetHeight;
      }
    });
    resizeObserver.observe(canvas);

    let frameCount = 0;

    const render = () => {
      frameCount++;
      ctx.clearRect(0, 0, width, height);

      if (camera.status === 'offline') {
        // Render digital noise
        const imgData = ctx.createImageData(width, height);
        const data = imgData.data;
        for (let i = 0; i < data.length; i += 4) {
          const val = Math.floor(Math.random() * 50) + 10;
          data[i] = val;
          data[i+1] = val;
          data[i+2] = val;
          data[i+3] = 255;
        }
        ctx.putImageData(imgData, 0, 0);

        ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
        ctx.fillRect(0, 0, width, height);

        ctx.fillStyle = '#ef4444';
        ctx.font = isPrimary ? 'bold 16px "JetBrains Mono", monospace' : 'bold 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('NO SIGNAL', width / 2, height / 2);
      } else {
        // ONLINE - Dark CRT backdrop for high-contrast feeds
        const grad = ctx.createRadialGradient(width/2, height/2, 20, width/2, height/2, width);
        grad.addColorStop(0, '#020617');
        grad.addColorStop(1, '#090d1f');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // Technical Grid
        ctx.strokeStyle = 'rgba(255, 122, 0, 0.03)';
        ctx.lineWidth = 0.5;
        const spacing = isPrimary ? 30 : 20;
        for (let x = 0; x < width; x += spacing) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
        }
        for (let y = 0; y < height; y += spacing) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
        }

        // Circular reticle (Primary only)
        if (isPrimary) {
          ctx.strokeStyle = 'rgba(255, 122, 0, 0.15)';
          ctx.beginPath();
          ctx.arc(width/2, height/2, width/6, 0, Math.PI*2);
          ctx.stroke();

          // Pulse target cursor
          const targetX = width / 2 + Math.sin(frameCount / 40) * (width / 5);
          const targetY = height / 2 + Math.cos(frameCount / 45) * (height / 5);
          ctx.strokeStyle = 'rgba(255, 122, 0, 0.3)';
          ctx.beginPath();
          ctx.arc(targetX, targetY, 8, 0, Math.PI*2);
          ctx.stroke();
          ctx.fillStyle = 'rgba(255, 122, 0, 0.15)';
          ctx.beginPath();
          ctx.arc(targetX, targetY, 4, 0, Math.PI*2);
          ctx.fill();
        }

        // Scanline scrolling
        const scanlineY = (frameCount * 2) % height;
        ctx.fillStyle = 'rgba(255, 122, 0, 0.02)';
        ctx.fillRect(0, scanlineY, width, 5);

        // Text HUD overlays
        ctx.fillStyle = '#ff7a00';
        ctx.font = isPrimary ? 'bold 11px "JetBrains Mono", monospace' : '9px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`STREAM // ${camera.name.toUpperCase()}`, 10, 18);

        ctx.fillStyle = '#64748b';
        ctx.font = '9px "JetBrains Mono", monospace';
        ctx.fillText(`${camera.quality} // ${camera.fps} FPS // ${camera.latency}`, 10, height - 10);

        // Recording dot
        ctx.fillStyle = Math.floor(frameCount / 12) % 2 === 0 ? '#ef4444' : 'rgba(239, 68, 68, 0.2)';
        ctx.beginPath();
        ctx.arc(width - 32, 14, 3, 0, Math.PI*2);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 8px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText('LIVE', width - 10, 17);

        // AI Inference overlays
        if (showOverlay) {
          if (camera.threatActive) {
            let box = threatBoxRef.current;
            box.x += box.dx;
            box.y += box.dy;

            const boxW = isPrimary ? 130 : 60;
            const boxH = isPrimary ? 180 : 90;
            if (box.x < 10 || box.x + boxW > width - 10) box.dx *= -1;
            if (box.y < 30 || box.y + boxH > height - 20) box.dy *= -1;

            ctx.strokeStyle = Math.floor(frameCount / 6) % 2 === 0 ? '#ef4444' : '#ff7a00';
            ctx.lineWidth = isPrimary ? 2 : 1;
            ctx.strokeRect(box.x, box.y, boxW, boxH);

            ctx.fillStyle = Math.floor(frameCount / 6) % 2 === 0 ? '#ef4444' : '#ff7a00';
            ctx.fillRect(box.x, box.y - 12, boxW, 12);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 7px "JetBrains Mono", monospace';
            ctx.fillText(` ${camera.detectionStatus.toUpperCase()}`, box.x, box.y - 4);

            if (isPrimary) {
              ctx.strokeStyle = `rgba(239, 68, 68, ${0.1 + Math.abs(Math.sin(frameCount / 12)) * 0.2})`;
              ctx.lineWidth = 4;
              ctx.strokeRect(2, 2, width - 4, height - 4);
            }
          } else {
            const sX = width / 2 + Math.cos(frameCount / 25) * (width / 4);
            const sY = height / 2 + Math.sin(frameCount / 30) * (height / 4);
            ctx.strokeStyle = 'rgba(16, 185, 129, 0.3)';
            ctx.strokeRect(sX - 15, sY - 15, 30, 30);
          }
        }
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationRef.current);
      resizeObserver.disconnect();
    };
  }, [camera.status, camera.threatActive, camera.quality, camera.fps, camera.latency, isPrimary, showOverlay]);

  return (
    <canvas
      ref={canvasRef}
      className={`w-full h-full bg-slate-950 block rounded-xl overflow-hidden ${
        camera.threatActive && camera.status !== 'offline' ? 'ring-1 ring-red-500/30' : ''
      }`}
    />
  );
};

const SecurityStreams = () => {
  const { 
    cameras, 
    primaryCameraId, 
    setPrimaryCamera, 
    aiOverlayEnabled, 
    toggleAiOverlay, 
    changeCameraQuality 
  } = useSecurityStore();

  const primaryCamera = cameras.find((c) => c.id === primaryCameraId) || cameras[0];
  const secondaryCameras = cameras.filter((c) => c.id !== primaryCameraId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 text-[#111827] pb-12 font-sans"
    >
      {/* Page Title */}
      <div className="flex items-center gap-3 border-b border-gray-200 pb-6">
        <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center border border-orange-100">
          <PlayCircle className="w-6 h-6 text-[#FF8A00]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Live Stream Operations
          </h1>
          <p className="text-[#6B7280] text-sm">
            Focus View, Telemetry Parameters, and Direct AI Inference Overlays
          </p>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Focused Screen */}
        <div className="xl:col-span-3 space-y-4">
          <div className="relative aspect-[16/9] bg-slate-950 border border-gray-200 rounded-2xl overflow-hidden shadow-md p-1">
            <InteractiveCanvasStream 
              camera={primaryCamera} 
              isPrimary={true} 
              showOverlay={aiOverlayEnabled} 
            />

            {primaryCamera.status === 'online' && (
              <div className="absolute top-4 right-4 flex items-center gap-2">
                <div className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border tracking-wider uppercase flex items-center gap-1.5 backdrop-blur-md ${
                  primaryCamera.threatActive
                    ? 'border-red-500/40 text-red-500 bg-red-950/80 animate-pulse'
                    : 'border-emerald-500/30 text-emerald-400 bg-emerald-950/80'
                }`}>
                  <Sparkles className="w-3 h-3" />
                  <span>AI: {primaryCamera.detectionStatus}</span>
                </div>
              </div>
            )}
          </div>

          {/* Controls Strip */}
          <div className="bg-white border border-gray-200 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <Tv className="w-5 h-5 text-[#6B7280]" />
              <div>
                <h4 className="font-bold text-gray-950 text-sm">{primaryCamera.name}</h4>
                <p className="text-xs text-[#6B7280]">{primaryCamera.location}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
              <div className="flex items-center gap-1 text-xs text-gray-800 border border-gray-150 bg-[#F5F6FA] px-3 py-2 rounded-xl">
                <Zap className="w-3.5 h-3.5 text-[#FF8A00]" />
                <span>Latency: {primaryCamera.latency}</span>
              </div>

              <select
                disabled={primaryCamera.status === 'offline'}
                value={primaryCamera.quality}
                onChange={(e) => changeCameraQuality(primaryCamera.id, e.target.value)}
                className="bg-white border border-gray-200 text-xs text-gray-850 rounded-xl px-3 py-2 focus:border-[#FF8A00] focus:outline-none disabled:opacity-40 cursor-pointer"
              >
                <option value="720p">720p (Low bandwidth)</option>
                <option value="1080p">1080p (Standard HD)</option>
                <option value="4K">4K Ultra (High capacity)</option>
              </select>

              <button
                onClick={toggleAiOverlay}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  aiOverlayEnabled
                    ? 'border-orange-200 text-[#FF8A00] bg-orange-50'
                    : 'border-gray-200 text-[#6B7280] hover:border-gray-300 hover:text-gray-900 bg-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Inference Overlay</span>
              </button>
            </div>
          </div>
        </div>

        {/* Secondary Streams Sidebar */}
        <div className="xl:col-span-1 space-y-4">
          <div className="px-1">
            <h3 className="text-xs font-bold text-[#6B7280] uppercase tracking-wider flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5 text-[#6B7280]" /> Secondary Feed Nodes
            </h3>
          </div>

          <div className="space-y-4 max-h-[68vh] overflow-y-auto pr-1 custom-scrollbar">
            {secondaryCameras.map((camera) => (
              <div
                key={camera.id}
                onClick={() => setPrimaryCamera(camera.id)}
                className="group relative border border-gray-200 hover:border-[#FF8A00] rounded-xl overflow-hidden cursor-pointer transition-all duration-300 bg-white shadow-sm hover:shadow-md hover:-translate-y-0.5"
              >
                <div className="aspect-[16/10] relative">
                  <InteractiveCanvasStream 
                    camera={camera} 
                    isPrimary={false} 
                    showOverlay={aiOverlayEnabled} 
                  />
                  <div className="absolute inset-0 bg-slate-950/10 group-hover:bg-transparent transition-colors" />
                </div>

                <div className="p-3 bg-gray-50 flex items-center justify-between border-t border-gray-100">
                  <div>
                    <h5 className="font-bold text-gray-900 text-xs">{camera.name}</h5>
                    <p className="text-[10px] text-[#6B7280]">{camera.location}</p>
                  </div>

                  <div className="flex items-center gap-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${camera.status === 'online' ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                    <span className="text-[10px] text-[#6B7280] capitalize font-medium">{camera.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SecurityStreams;
