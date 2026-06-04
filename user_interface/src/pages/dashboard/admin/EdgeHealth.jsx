import { useEffect, useState } from 'react';
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import { HeartPulse } from 'lucide-react';

const NODES = [
  { id: 'na', name: 'Edge Node A' },
  { id: 'nb', name: 'Edge Node B' },
  { id: 'wh', name: 'Warehouse Node' },
];

const genHealth = () => ({
  overall: Math.round(70 + Math.random() * 30),
  cpu: Math.round(50 + Math.random() * 50),
  gpu: Math.round(50 + Math.random() * 50),
  ram: Math.round(40 + Math.random() * 60),
  net: Math.round(50 + Math.random() * 50),
});

export default function EdgeHealth() {
  const [health, setHealth] = useState(genHealth());
  const [series, setSeries] = useState(() => Array.from({ length: 24 }, (_, i) => ({ t: i, v: Math.round(70 + Math.random() * 20) })));

  useEffect(() => {
    const id = setInterval(() => {
      setHealth(genHealth());
      setSeries(prev => [...prev.slice(1), { t: prev[prev.length - 1].t + 1, v: Math.round(70 + Math.random() * 20) }]);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center shadow-sm">
          <HeartPulse className="w-5 h-5 text-[#FF8A00]" />
        </div>
        <div>
          <h1 className="text-lg font-bold">Edge Health</h1>
          <p className="text-sm text-gray-500">Node health summary and analytics</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-xs text-gray-500">Overall Health</p>
          <p className="text-3xl font-black text-gray-900 mt-2">{health.overall}<span className="text-sm text-gray-400"> / 100</span></p>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span>CPU</span><span>{health.cpu}%</span></div>
            <div className="w-full bg-gray-100 rounded-full h-2 mt-1"><div className="h-2 rounded-full bg-[#FF8A00]" style={{ width: `${health.cpu}%` }} /></div>

            <div className="flex justify-between mt-2"><span>GPU</span><span>{health.gpu}%</span></div>
            <div className="w-full bg-gray-100 rounded-full h-2 mt-1"><div className="h-2 rounded-full bg-[#7C3AED]" style={{ width: `${health.gpu}%` }} /></div>

            <div className="flex justify-between mt-2"><span>RAM</span><span>{health.ram}%</span></div>
            <div className="w-full bg-gray-100 rounded-full h-2 mt-1"><div className="h-2 rounded-full bg-[#2563EB]" style={{ width: `${health.ram}%` }} /></div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 md:col-span-2">
          <p className="text-sm font-bold">Health Trend</p>
          <div style={{ width: '100%', height: 200 }} className="mt-2">
            <ResponsiveContainer>
              <LineChart data={series} margin={{ top: 6, right: 8, left: -12, bottom: 6 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                <XAxis dataKey="t" hide />
                <YAxis domain={[40, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="v" stroke="#FF8A00" strokeWidth={2} dot={false} isAnimationActive={true} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <p className="text-sm font-bold mb-3">Node Status</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {NODES.map(n => (
            <div key={n.id} className="p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-sm">{n.name}</p>
                <span className="text-xs text-gray-400">Uptime: 12d</span>
              </div>
              <div className="mt-2 text-sm text-gray-600">Status: <span className="text-emerald-600 font-semibold">Healthy</span></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
