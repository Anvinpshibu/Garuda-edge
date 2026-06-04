import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';
import { getDefaultDashboardPath, getLoginPathForRole, ROLES } from '../../rbac/roles';

const Unauthorized = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const homePath = user?.role
    ? getDefaultDashboardPath(user.role)
    : getLoginPathForRole(ROLES.SECURITY);

  return (
    <div className="min-h-screen bg-[#F5F6FA] flex items-center justify-center p-4 relative overflow-hidden font-sans">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[20%] left-[30%] w-[40%] h-[40%] bg-red-500/5 rounded-full blur-[120px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white/90 backdrop-blur-xl border border-gray-200/80 rounded-2xl shadow-xl p-8 z-10 text-center"
      >
        <div className="mx-auto w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-6 border border-red-100">
          <ShieldAlert className="w-10 h-10 text-red-500" />
        </div>

        <h1 className="text-3xl font-black text-[#111827] tracking-tight mb-4">Access Denied</h1>
        <p className="text-[#6B7280] text-sm leading-relaxed mb-8">
          Your role does not include permission for this edge resource. Contact your edge administrator
          or main GARUDA platform operator if you need access.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center justify-center px-6 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-[#111827] bg-white hover:bg-gray-50 transition-colors shadow-sm cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </button>
          <button
            onClick={() => navigate(homePath, { replace: true })}
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#FF8A00] to-[#FFA733] shadow-sm cursor-pointer"
          >
            Go to Dashboard
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default Unauthorized;
