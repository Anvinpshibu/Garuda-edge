import React from 'react';
import { motion } from 'framer-motion';
import { Download, FileJson, FileSpreadsheet, Loader2 } from 'lucide-react';

const ExportOptionCard = ({ title, description, onExportJson, onExportCsv, loading }) => {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="bg-white p-6 rounded-2xl border border-[#E8E8E8] shadow-sm flex flex-col gap-4 h-full"
    >
      <div>
        <h3 className="text-lg font-bold text-[#111827]">{title}</h3>
        {description && <p className="text-xs text-[#6B7280] mt-1">{description}</p>}
      </div>

      <div className="flex-1 min-h-[80px] bg-gray-50/50 rounded-xl border border-dashed border-[#E8E8E8]" />

      <div className="flex gap-2">
        <button
          type="button"
          disabled={loading}
          onClick={onExportJson}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileJson className="w-3.5 h-3.5" />}
          JSON
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={onExportCsv}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileSpreadsheet className="w-3.5 h-3.5" />}
          CSV
        </button>
      </div>
    </motion.div>
  );
};

export default ExportOptionCard;
