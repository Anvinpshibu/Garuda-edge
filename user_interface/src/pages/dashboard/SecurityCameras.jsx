import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Camera, 
  Video, 
  Maximize2, 
  Minimize2, 
  Activity, 
  Power,
  Cpu,
  Clock,
  Compass,
  ShieldAlert
} from 'lucide-react';
import useSecurityStore from '../../store/useSecurityStore';

// Individual Live Feed Canvas Component
const CameraFeedCanvas = ({ camera, isFullscreen = false }) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const threatBoxRef = useRef({ x: 100, y: 105, dx: 1.8, dy: 1.2 });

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
        // Draw static noise
        const imgData = ctx.createImageData(width, height);
        const data = imgData.data;
        for (let i = 0; i < data.length; i += 4) {
          const noise = Math.floor(Math.random() * 45) + 15;
          data[i] = noise;
          data[i + 1] = noise;
          data[i + 2] = noise;
          data[i + 3] = 255;
        }
        ctx.putImageData(imgData, 0, 0);

        // Scanline overlay
        ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
        for (let y = 0; y < height; y += 4) {
          ctx.fillRect(0, y, width, 1.5);
        }

        // Blinking STANDBY text
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (Math.floor(frameCount / 25) % 2 === 0) {
          ctx.fillText('SIGNAL LOSS // STANDBY', width / 2, height / 2);
        }

        // Camera tags
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`ID: ${camera.id.toUpperCase()}`, 15, 25);
        ctx.textAlign = 'right';
        ctx.fillText(`LOC: ${camera.location.toUpperCase()}`, width - 15, 25);
      } else {
        // ONLINE MODE - Dark CRT backdrop for visual fidelity
        const grad = ctx.createRadialGradient(width / 2, height / 2, 10, width / 2, height / 2, width);
        grad.addColorStop(0, '#0f172a');
        grad.addColorStop(1, '#020617');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // Grid lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.lineWidth = 1;
        for (let x = 0; x < width; x += 40) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
        for (let y = 0; y < height; y += 40) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }

        // Crosshairs
        ctx.strokeStyle = 'rgba(255, 138, 0, 0.25)';
        ctx.beginPath();
        ctx.arc(width / 2, height / 2, 20, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(width / 2 - 30, height / 2);
        ctx.lineTo(width / 2 - 10, height / 2);
        ctx.moveTo(width / 2 + 10, height / 2);
        ctx.lineTo(width / 2 + 30, height / 2);
        ctx.moveTo(width / 2, height / 2 - 30);
        ctx.lineTo(width / 2, height / 2 - 10);
        ctx.moveTo(width / 2, height / 2 + 10);
        ctx.lineTo(width / 2, height / 2 + 30);
        ctx.stroke();

        // Scanning overlay line
        const scanlineY = (frameCount * 1.5) % height;
        ctx.fillStyle = 'rgba(255, 138, 0, 0.03)';
        ctx.fillRect(0, scanlineY, width, 4);

        // Overlay text
        ctx.fillStyle = '#ff8a00';
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`CAM_FEED // ${camera.name.toUpperCase()}`, 15, 25);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText(`ISO: 800 | F2.8 | ${camera.quality} | ${camera.fps} FPS`, 15, 42);

        // Pulse recording dot
        if (camera.recording) {
          ctx.fillStyle = Math.floor(frameCount / 15) % 2 === 0 ? '#ef4444' : 'rgba(239, 68, 68, 0.3)';
          ctx.beginPath();
          ctx.arc(width - 45, 21, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ef4444';
          ctx.font = 'bold 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'right';
          ctx.fillText('REC', width - 15, 25);
        }

        // Clock & Latency
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        const now = new Date();
        const timeStr = now.toISOString().replace('T', ' ').substring(0, 23);
        ctx.fillText(timeStr, width - 15, height - 15);
        ctx.textAlign = 'left';
        ctx.fillText(`LATENCY: ${camera.latency}`, 15, height - 15);

        // Simulated AI threat tracking
        if (camera.threatActive) {
          let box = threatBoxRef.current;
          box.x += box.dx;
          box.y += box.dy;

          const boxW = isFullscreen ? 140 : 80;
          const boxH = isFullscreen ? 200 : 120;
          if (box.x < 20 || box.x + boxW > width - 20) box.dx *= -1;
          if (box.y < 50 || box.y + boxH > height - 40) box.dy *= -1;

          ctx.strokeStyle = Math.floor(frameCount / 8) % 2 === 0 ? '#ef4444' : '#f97316';
          ctx.lineWidth = 2;
          ctx.strokeRect(box.x, box.y, boxW, boxH);

          ctx.fillStyle = Math.floor(frameCount / 8) % 2 === 0 ? '#ef4444' : '#f97316';
          ctx.fillRect(box.x, box.y - 18, boxW, 18);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 9px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          const label = camera.detectionStatus === 'Unauthorized Access' ? 'THREAT' : 'DETECTED';
          ctx.fillText(`${label}: 98.4%`, box.x + 4, box.y - 5);

          ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(width / 2, height / 2);
          ctx.lineTo(box.x + boxW / 2, box.y + boxH / 2);
          ctx.stroke();

          ctx.strokeStyle = `rgba(239, 68, 68, ${0.1 + Math.abs(Math.sin(frameCount / 10)) * 0.25})`;
          ctx.lineWidth = 4;
          ctx.strokeRect(2, 2, width - 4, height - 4);

          ctx.fillStyle = '#ef4444';
          ctx.font = 'bold 12px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`AI EVENT TRIGGERED: ${camera.detectionStatus.toUpperCase()}`, width / 2, 60);
        } else {
          const scanX = width / 2 + Math.sin(frameCount / 50) * (width / 3);
          const scanY = height / 2 + Math.cos(frameCount / 30) * (height / 4);
          ctx.strokeStyle = 'rgba(34, 197, 94, 0.25)';
          ctx.lineWidth = 1;
          ctx.strokeRect(scanX - 25, scanY - 25, 50, 50);
          ctx.fillStyle = 'rgba(34, 197, 94, 0.7)';
          ctx.font = '7px "JetBrains Mono", monospace';
          ctx.fillText('SYS_OK', scanX - 22, scanY - 30);
        }
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationRef.current);
      resizeObserver.disconnect();
    };
  }, [camera.status, camera.threatActive, camera.quality, camera.fps, camera.latency, isFullscreen]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full bg-slate-950 block rounded-xl overflow-hidden"
    />
  );
};

const SecurityCameras = () => {
  const { cameras, toggleCamera, triggerSimulatedAlert, fluctuateCameras } = useSecurityStore();
  const [fullscreenCamera, setFullscreenCamera] = useState(null);
  const [threatType, setThreatType] = useState('Unauthorized Access');

  useEffect(() => {
    const timer = setInterval(() => {
      fluctuateCameras();
    }, 3000);
    return () => clearInterval(timer);
  }, [fluctuateCameras]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 text-[#111827] pb-12 font-sans"
    >
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center border border-orange-100">
            <Camera className="w-6 h-6 text-[#FF8A00]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Camera Monitoring Center
            </h1>
            <p className="text-[#6B7280] text-sm">
              Live Edge Node RTSP Streams and Automated AI Vision Diagnostics
            </p>
          </div>
        </div>

        {/* Sim controller */}
        <div className="bg-white border border-gray-200 p-3 rounded-xl flex flex-wrap items-center gap-3 shadow-sm">
          <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-[#FF8A00]" /> Sim Controller:
          </span>
          <select 
            value={threatType}
            onChange={(e) => setThreatType(e.target.value)}
            className="bg-white border border-gray-200 text-gray-800 text-xs rounded-lg px-3 py-1.5 focus:border-[#FF8A00] focus:outline-none"
          >
            <option value="Unauthorized Access">Unauthorized Access</option>
            <option value="Motion Detection">Motion Detection</option>
            <option value="Face Match Detected">Face Match Detected</option>
            <option value="Suspicious Activity">Suspicious Activity</option>
          </select>
          <div className="flex gap-2">
            {cameras.map((c) => (
              <button
                key={c.id}
                disabled={c.status === 'offline'}
                onClick={() => triggerSimulatedAlert(c.id, threatType)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  c.status === 'offline'
                    ? 'border-gray-100 text-gray-300 bg-gray-50/50 cursor-not-allowed'
                    : c.threatActive
                    ? 'border-red-200 text-red-600 bg-red-50 animate-pulse font-bold'
                    : 'border-gray-200 text-gray-700 bg-white hover:border-[#FF8A00] hover:bg-orange-50/30'
                }`}
              >
                + {c.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {cameras.map((camera) => (
          <div 
            key={camera.id}
            className={`group bg-white border rounded-2xl overflow-hidden transition-all duration-300 shadow-sm ${
              camera.threatActive 
                ? 'border-red-300 shadow-[0_0_20px_rgba(239,68,68,0.08)] bg-red-50/10' 
                : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
            }`}
          >
            {/* Header info */}
            <div className="p-4 flex items-center justify-between bg-gray-50/60 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Compass className={`w-4 h-4 ${camera.threatActive ? 'text-red-500 animate-spin' : 'text-[#6B7280]'}`} />
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">{camera.name}</h3>
                  <p className="text-xs text-[#6B7280]">{camera.location}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* AI Badge */}
                <div className={`px-2.5 py-0.5 rounded text-[10px] font-bold border tracking-wider uppercase ${
                  camera.status === 'offline'
                    ? 'border-gray-200 text-[#9CA3AF] bg-gray-50'
                    : camera.threatActive
                    ? 'border-red-200 text-red-600 bg-red-50 animate-pulse'
                    : 'border-emerald-200 text-emerald-600 bg-emerald-50'
                }`}>
                  {camera.detectionStatus}
                </div>

                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${camera.status === 'online' ? 'bg-emerald-500 animate-pulse' : 'bg-[#9CA3AF]'}`} />
                  <span className="text-[11px] font-semibold text-[#6B7280] capitalize">{camera.status}</span>
                </div>
              </div>
            </div>

            {/* Video Canvas Container */}
            <div className="relative aspect-[16/10] bg-slate-950 p-1.5">
              <CameraFeedCanvas camera={camera} />

              <div className="absolute bottom-4 right-4 flex items-center gap-2">
                {camera.status === 'online' && (
                  <button 
                    onClick={() => setFullscreenCamera(camera)}
                    className="p-1.5 rounded-lg bg-gray-900/80 border border-gray-700/80 hover:bg-gray-800 hover:border-[#FF8A00] text-gray-100 hover:text-white transition-all shadow-md cursor-pointer"
                    title="Fullscreen Mode"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Footer controls */}
            <div className="px-4 py-3 flex items-center justify-between bg-gray-50/30 border-t border-gray-100">
              <div className="flex items-center gap-4 text-xs text-[#6B7280]">
                <span className="flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-[#9CA3AF]" />
                  <span>Inference: YOLOv8-N</span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleCamera(camera.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    camera.status === 'online'
                      ? 'border-gray-200 text-gray-700 bg-white hover:bg-red-50 hover:border-red-200 hover:text-red-600'
                      : 'border-emerald-200 text-emerald-600 bg-emerald-50 hover:bg-emerald-100'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>{camera.status === 'online' ? 'Disable' : 'Enable'}</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Fullscreen Overlay Telemetry HUD Modal */}
      <AnimatePresence>
        {fullscreenCamera && (() => {
          const activeCam = cameras.find((c) => c.id === fullscreenCamera.id) || fullscreenCamera;

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4 xl:p-8"
            >
              <motion.div
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 20 }}
                className="w-full max-w-6xl bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[85vh] xl:h-[80vh]"
              >
                {/* Modal Top Bar */}
                <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Video className="w-5 h-5 text-[#FF8A00]" />
                    <div>
                      <h2 className="font-bold text-gray-950 flex items-center gap-2 text-base">
                        {activeCam.name} 
                        <span className="text-xs font-normal text-[#6B7280]">[{activeCam.location}]</span>
                      </h2>
                      <p className="text-xs text-[#6B7280]">Tactical HUD & Edge AI Analytics Overlay</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${activeCam.status === 'online' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                      <span className="text-xs font-bold tracking-wide text-gray-800 uppercase">{activeCam.status}</span>
                    </div>

                    <button
                      onClick={() => setFullscreenCamera(null)}
                      className="p-1.5 rounded-lg border border-gray-200 text-[#6B7280] hover:text-[#111827] hover:bg-gray-150 transition-all cursor-pointer"
                    >
                      <Minimize2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
                  <div className="flex-1 bg-black relative p-2 flex items-center justify-center h-full">
                    <CameraFeedCanvas camera={activeCam} isFullscreen={true} />

                    {activeCam.threatActive && (
                      <div className="absolute top-6 left-6 border border-red-500 bg-red-600 px-4 py-2 rounded-lg flex items-center gap-2 animate-bounce shadow-md">
                        <ShieldAlert className="w-5 h-5 text-white" />
                        <span className="text-white font-extrabold text-sm tracking-widest">THREAT DETECTED</span>
                      </div>
                    )}
                  </div>

                  {/* HUD controls panel */}
                  <div className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-gray-200 bg-gray-50/50 p-6 flex flex-col justify-between overflow-y-auto">
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xs font-bold text-[#6B7280] uppercase tracking-widest mb-3">AI Diagnostic Feeds</h3>
                        <div className="space-y-2.5">
                          <div className="flex justify-between items-center text-xs p-2.5 rounded-lg bg-white border border-gray-200">
                            <span className="text-[#6B7280]">Detection Node</span>
                            <span className="text-gray-900 font-semibold">YOLOv8-Nano</span>
                          </div>
                          <div className="flex justify-between items-center text-xs p-2.5 rounded-lg bg-white border border-gray-200">
                            <span className="text-[#6B7280]">Current Threat</span>
                            <span className={`font-bold ${activeCam.threatActive ? 'text-red-600 animate-pulse' : 'text-emerald-600'}`}>
                              {activeCam.detectionStatus}
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-xs p-2.5 rounded-lg bg-white border border-gray-200">
                            <span className="text-[#6B7280]">Stream FPS</span>
                            <span className="text-gray-900 font-semibold">{activeCam.fps} FPS</span>
                          </div>
                          <div className="flex justify-between items-center text-xs p-2.5 rounded-lg bg-white border border-gray-200">
                            <span className="text-[#6B7280]">Network Latency</span>
                            <span className="text-gray-900 font-semibold">{activeCam.latency}</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-xs font-bold text-[#6B7280] uppercase tracking-widest mb-3">HUD Controls</h3>
                        <div className="space-y-3">
                          <button
                            onClick={() => toggleCamera(activeCam.id)}
                            className="w-full flex items-center justify-between p-3 rounded-xl border border-gray-200 hover:border-gray-300 bg-white transition-colors text-left cursor-pointer"
                          >
                            <span className="text-xs text-gray-700">Camera Power Node</span>
                            <Power className={`w-4 h-4 ${activeCam.status === 'online' ? 'text-emerald-500' : 'text-[#9CA3AF]'}`} />
                          </button>

                          <button
                            disabled={activeCam.status === 'offline'}
                            onClick={() => triggerSimulatedAlert(activeCam.id, 'Unauthorized Access')}
                            className="w-full flex items-center justify-between p-3 rounded-xl border border-red-200 hover:border-red-300 bg-red-50/30 hover:bg-red-50 transition-all text-left disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <span className="text-xs text-red-600 font-bold">Inject Critical Threat</span>
                            <ShieldAlert className="w-4 h-4 text-red-600" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-xs font-bold text-[#6B7280] uppercase tracking-widest mb-3">Diagnostic Stream Logs</h3>
                        <div className="p-3 bg-gray-900 border border-gray-800 rounded-xl max-h-36 overflow-y-auto text-[10px] font-mono space-y-1 text-gray-300 scrollbar-thin">
                          <div>[11:08:21] Node handshakes with Cam Manager</div>
                          <div>[11:08:22] WebRTC backup pipeline initialized</div>
                          <div>[11:08:24] YOLOv8 inference thread active</div>
                          {activeCam.threatActive && (
                            <div className="text-red-400 animate-pulse">[11:08:25] DETECTED: {activeCam.detectionStatus}</div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-gray-250 text-[10px] text-[#9CA3AF] flex items-center justify-between">
                      <span>SEC_NODE_ID: {activeCam.id.toUpperCase()}</span>
                      <span>GARUDA_EDGE_AI</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </motion.div>
  );
};

export default SecurityCameras;
