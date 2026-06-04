import React from 'react';
import { Rocket } from 'lucide-react';

const RollbackPolicyCard = () => {
  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex flex-col gap-6">
      <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
        <Rocket className="w-6 h-6 text-orange-500 fill-orange-500" />
      </div>

      <div className="space-y-2">
        <h3 className="text-lg font-bold text-slate-900">Automated Rollbacks</h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          System will automatically rollback to previous version if crash looping is detected within 5 minutes of deployment.
        </p>
      </div>

      <button className="text-orange-600 text-sm font-bold hover:text-orange-700 transition-colors flex items-center gap-1 group w-fit">
        Configure policies 
        <span className="transition-transform group-hover:translate-x-1">→</span>
      </button>
    </div>
  );
};

export default RollbackPolicyCard;
