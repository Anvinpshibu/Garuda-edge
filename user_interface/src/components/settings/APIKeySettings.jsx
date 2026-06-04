import { Key, ShieldCheck } from 'lucide-react';

const APIKeySettings = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white/90 backdrop-blur-xl p-8 rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-xl bg-orange-50">
            <Key className="w-5 h-5 text-[#FF8A00]" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#111827]">API Keys</h3>
            <p className="text-xs text-[#6B7280] mt-1">Edge API access is authenticated via session tokens</p>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-6 flex items-start gap-4">
          <ShieldCheck className="w-8 h-8 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-gray-900">Platform-managed credentials</p>
            <p className="text-sm text-[#6B7280] mt-2 leading-relaxed">
              Service API keys for edge ingestion and external integrations are provisioned by the GARUDA
              platform administrator. This edge node uses JWT session auth for dashboard access and scoped
              bearer tokens for API calls.
            </p>
            <p className="text-xs text-gray-400 mt-4 font-mono">
              Auth: POST /api/auth/login · Watch: GET /api/watch/*
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default APIKeySettings;
