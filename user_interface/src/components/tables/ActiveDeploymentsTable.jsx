import React from 'react';
import { Settings, Box } from 'lucide-react';

const ActiveDeploymentsTable = ({ deployments = [] }) => {
  return (
    <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.04)] h-full">
      <h3 className="text-xl font-bold text-[#111827] mb-8">Active Deployments</h3>

      {deployments.length === 0 ? (
        <p className="text-center py-16 text-sm text-gray-400">No live pipelines — data from /api/v1/runtime/pipelines</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50/70">
                <th className="text-left py-4 text-[10px] font-semibold text-slate-700 uppercase tracking-wide">Model</th>
                <th className="text-left py-4 text-[10px] font-semibold text-slate-700 uppercase tracking-wide">Version</th>
                <th className="text-left py-4 text-[10px] font-semibold text-slate-700 uppercase tracking-wide">Runtime</th>
                <th className="text-left py-4 text-[10px] font-semibold text-slate-700 uppercase tracking-wide">Status</th>
                <th className="text-left py-4 text-[10px] font-semibold text-slate-700 uppercase tracking-wide">Uptime</th>
                <th className="text-left py-4 text-[10px] font-semibold text-slate-700 uppercase tracking-wide">Throughput</th>
                <th className="text-right py-4 text-[10px] font-semibold text-slate-700 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {deployments.map((item) => (
                <tr key={`${item.model}-${item.version}`} className="group hover:bg-gray-50/50 transition-colors">
                  <td className="py-5">
                    <span className="text-sm font-semibold text-slate-900">{item.model}</span>
                  </td>
                  <td className="py-5">
                    <span className="text-sm text-slate-500">{item.version}</span>
                  </td>
                  <td className="py-5">
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium shadow-sm ${
                      item.runtime === 'TensorRT' ? 'bg-orange-100 text-orange-600' : 'bg-cyan-100 text-cyan-600'
                    }`}>
                      <Box className="w-3 h-3" />
                      <span>{item.runtime}</span>
                    </div>
                  </td>
                  <td className="py-5">
                    {item.status === 'Live' ? (
                      <div className="inline-flex items-center px-3 py-1 rounded-full border border-green-200 bg-green-100 shadow-sm">
                        <span className="text-xs font-semibold text-green-700 uppercase tracking-wide">{item.status}</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center px-3 py-1 rounded-full bg-orange-100 border border-orange-200 shadow-sm">
                        <span className="text-xs font-semibold text-orange-700 uppercase tracking-wide">{item.status}</span>
                      </div>
                    )}
                  </td>
                  <td className="py-5">
                    <span className="text-sm text-slate-600">{item.uptime}</span>
                  </td>
                  <td className="py-5">
                    <span className="text-sm font-semibold text-slate-900">{item.inferences}</span>
                  </td>
                  <td className="py-5 text-right">
                    <button type="button" className="p-2 text-slate-500 hover:text-orange-500 transition-all">
                      <Settings className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ActiveDeploymentsTable;
