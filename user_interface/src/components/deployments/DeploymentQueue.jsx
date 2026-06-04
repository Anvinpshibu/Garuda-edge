import React from 'react';
import { Clock } from 'lucide-react';

const DeploymentQueue = ({ queue = [] }) => {
  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
      <div className="flex items-center gap-2 mb-6">
        <Clock className="w-5 h-5 text-orange-500" />
        <h3 className="text-lg font-bold text-slate-900">Deployment Queue</h3>
      </div>

      {queue.length === 0 ? (
        <p className="text-center py-8 text-xs text-gray-400">No queued pipelines</p>
      ) : (
        <div className="space-y-3">
          {queue.map((item, i) => (
            <div key={`${item.model}-${i}`} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 bg-gray-50/80">
              <span className="text-sm font-medium text-slate-900">{item.model}</span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-orange-50 text-orange-600 text-[10px] font-semibold tracking-wide uppercase">
                {item.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DeploymentQueue;
