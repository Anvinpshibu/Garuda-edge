import { useEffect, useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Thermometer, Clock } from 'lucide-react';

const NODES = [
  { id: 'na', name: 'Edge Node A' },
  { id: 'nb', name: 'Edge Node B' },
  { id: 'wh', name: 'Warehouse Node' },
  { id: 'fc', name: 'Factory Node' },
];

const rand = (base, variance) => Math.round(Math.max(20, Math.min(95, base + (Math.random() - 0.5) * variance)));

const genSeries = (n = 22) => Array.from({ length: n }, (_, i) => ({ t: i, val: rand(60, 12) }));

export default function EdgeTemperature() {
  const [temps, setTemps] = useState(() => NODES.map(n => ({ ...n, cpu: rand(45, 20), gpu: rand(50, 18), board: rand(40, 14) })));
  const [series, setSeries] = useState(() => genSeries(40));

  useEffect(() => {
    const id = setInterval(() => {
      setTemps(prev => prev.map(p => ({
        ...p,
        cpu: Math.round(Math.max(20, Math.min(100, p.cpu + (Math.random() - 0.5) * 4))),
        gpu: Math.round(Math.max(20, Math.min(100, p.gpu + (Math.random() - 0.5) * 3))),
        board: Math.round(Math.max(20, Math.min(100, p.board + (Math.random() - 0.5) * 2))),
      })));

      setSeries(prev => [...prev.slice(1), { t: prev[prev.length - 1].t + 1, val: rand(60, 12) }]);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const status = v => (v > 85 ? 'Critical' : v > 70 ? 'Warning' : 'Normal');

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center shadow-sm">
          <Thermometer className="w-5 h-5 text-[#FF8A00]" />
        </div>
        <div>
          <h1 className="text-lg font-bold">Edge Temperature</h1>
          <p className="text-sm text-gray-500">Real-time node temperature overview</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {temps.map(n => (
          <div key={n.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">{n.name}</p>
                <p className="text-xs text-gray-400">Live temps · updated every 5s</p>
              </div>
              <div className="text-xs font-mono text-gray-500">{new Date().toLocaleTimeString()}</div>
            </div>

            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-500">CPU Temp</div>
                <div className="text-sm font-semibold">{n.cpu}°C</div>
              </div>
              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-500">GPU Temp</div>
                <div className="text-sm font-semibold">{n.gpu}°C</div>
              </div>
              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-500">Board Temp</div>
                <div className="text-sm font-semibold">{n.board}°C</div>
              </div>

              <div className="mt-2">
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${n.cpu > 85 || n.gpu > 85 ? 'bg-red-50 text-red-600 border-red-200' : n.cpu > 70 || n.gpu > 70 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
                  {status(Math.max(n.cpu, n.gpu, n.board))}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-bold">Live Temperature Graph</h2>
          <div className="text-xs text-gray-400 flex items-center gap-2"><Clock className="w-3.5 h-3.5" />Auto refresh: 5s</div>
        </div>
        <div style={{ width: '100%', height: 220 }}>
          <ResponsiveContainer>
            <LineChart data={series} margin={{ top: 6, right: 8, left: -12, bottom: 6 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="t" hide />
              <YAxis domain={[20, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="val" stroke="#FF8A00" strokeWidth={2} dot={false} isAnimationActive={true} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
