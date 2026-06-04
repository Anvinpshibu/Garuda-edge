import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useAuthStore from '../../store/useAuthStore';
import { getDefaultDashboardPath, getLoginPathForRole, ROLE_LABELS, ROLES } from '../../rbac/roles';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Key, Loader2, User, Eye, EyeOff, Lock } from 'lucide-react';
import { toast } from 'sonner';

const LoginPage = ({ role, title }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    clearError();
  }, [location.pathname, clearError]);

  useEffect(() => {
    const handleUnauthorized = () => {
      toast.error('Session expired. Please log in again.');
    };
    window.addEventListener('auth-unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth-unauthorized', handleUnauthorized);
  }, []);

  const getRoleBadge = () => {
    if (role === ROLES.EDGE_ADMIN) return `${ROLE_LABELS[ROLES.EDGE_ADMIN]} Access`;
    if (role === ROLES.SECURITY) return `${ROLE_LABELS[ROLES.SECURITY]} Access`;
    return 'Authorized Edge Access';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { success, user } = await login(username, password);

      if (success) {
        if (role && user.role !== role) {
          toast.error('Unauthorized role for this portal');
          await useAuthStore.getState().logout();
          return;
        }

        toast.success('Authentication successful! Loading dashboard...');

        setTimeout(() => {
          navigate(getDefaultDashboardPath(user.role), { replace: true });
        }, 600);
      }
    } catch (err) {
      console.error('Login error in component:', err);
      if (err.message === 'Network Error' || err.message?.includes('Network')) {
        toast.error('Backend connection failed. System is currently unreachable.');
      } else {
        toast.error(
          err.response?.data?.error?.message ||
            err.response?.data?.message ||
            err.message ||
            'Invalid username or password.'
        );
      }
    }
  };

  const alternatePortal =
    role === ROLES.EDGE_ADMIN
      ? { label: 'Security Portal', path: getLoginPathForRole(ROLES.SECURITY) }
      : { label: 'Edge Admin Portal', path: getLoginPathForRole(ROLES.EDGE_ADMIN) };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-[#F8F9FC] via-[#FFFFFF] to-[#F5F6FA] flex items-center justify-center p-4 relative overflow-hidden font-sans">
      <div className="absolute top-8 left-8 z-20 flex items-center gap-3 select-none">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#FF8A00] to-[#FFA733] flex items-center justify-center shadow-md shadow-orange-500/10">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-black tracking-wider text-[#111827] leading-none">GARUDA EDGE</span>
          <span className="text-[9px] text-[#6B7280] font-bold uppercase tracking-widest mt-1">Edge Operations Console</span>
        </div>
      </div>

      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <motion.div
          animate={{ x: [0, 60, -40, 0], y: [0, -50, 30, 0] }}
          transition={{ duration: 15, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
          className="absolute -top-[15%] -left-[10%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] bg-[#FF8A00]/5 rounded-full blur-[130px]"
        />
        <motion.div
          animate={{ x: [0, -70, 40, 0], y: [0, 30, -50, 0] }}
          transition={{ duration: 18, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
          className="absolute -bottom-[15%] -right-[10%] w-[45vw] h-[45vw] max-w-[500px] max-h-[500px] bg-[#FFA733]/5 rounded-full blur-[130px]"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[420px] bg-white/80 backdrop-blur-2xl border border-gray-200/70 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.05)] hover:border-orange-500/20 p-8 z-10 transition-colors duration-500"
      >
        <div className="text-center mb-6">
          <div className="mx-auto w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center mb-4 border border-orange-100 shadow-sm">
            <Shield className="w-7 h-7 text-[#FF8A00]" />
          </div>

          <h1 className="text-2xl font-black text-[#111827] tracking-tight">{title}</h1>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-orange-50 border border-orange-200/40 text-[#FF8A00] mt-2 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF8A00] animate-pulse" />
            <span>{getRoleBadge()}</span>
          </div>

          <p className="text-[#6B7280] text-xs mt-1.5">
            Sign in with credentials provisioned from GARUDA Cloud Super Admin.
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl mb-5 text-center font-medium"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">Username</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <User className="h-4 w-4 text-[#9CA3AF] group-focus-within:text-[#FF8A00] transition-colors" />
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl bg-[#F5F6FA] hover:bg-[#EFF0F5]/50 text-[#111827] placeholder-gray-400/80 focus:outline-none focus:bg-white focus:border-[#FF8A00] focus:ring-4 focus:ring-[#FF8A00]/8 transition-all text-sm font-medium"
                placeholder="Enter username"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">Password</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Key className="h-4 w-4 text-[#9CA3AF] group-focus-within:text-[#FF8A00] transition-colors" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl bg-[#F5F6FA] hover:bg-[#EFF0F5]/50 text-[#111827] placeholder-gray-400/80 focus:outline-none focus:bg-white focus:border-[#FF8A00] focus:ring-4 focus:ring-[#FF8A00]/8 transition-all text-sm font-medium"
                placeholder="Enter password"
                required
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#9CA3AF] hover:text-[#FF8A00] transition-colors cursor-pointer"
                onClick={() => setShowPassword(!showPassword)}
              >
                <AnimatePresence mode="wait">
                  {showPassword ? (
                    <motion.span key="hide" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.1 }}>
                      <EyeOff className="h-4 w-4" />
                    </motion.span>
                  ) : (
                    <motion.span key="show" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.1 }}>
                      <Eye className="h-4 w-4" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center py-3 px-4 border border-transparent rounded-xl shadow-lg shadow-orange-500/10 text-sm font-semibold text-white bg-gradient-to-r from-[#FF8A00] to-[#FFA733] hover:from-[#FFA733] hover:to-[#FF8A00] focus:outline-none focus:ring-2 focus:ring-[#FF8A00] focus:ring-offset-2 transition-all disabled:opacity-75 disabled:cursor-not-allowed mt-4 cursor-pointer"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Authenticating...</span>
              </div>
            ) : (
              <span>Sign In</span>
            )}
          </motion.button>
        </form>

        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={() => navigate(alternatePortal.path)}
            className="text-xs text-[#6B7280] hover:text-[#FF8A00] font-semibold transition-colors cursor-pointer"
          >
            Switch to {alternatePortal.label}
          </button>
        </div>

        <div className="flex items-center justify-center gap-1.5 mt-6 text-[#9CA3AF]">
          <Lock className="w-3.5 h-3.5" />
          <span className="text-[10px] font-bold uppercase tracking-wider">GARUDA EDGE Secure Login</span>
        </div>
      </motion.div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20">
        <p className="text-[10px] text-[#9CA3AF] font-bold uppercase tracking-widest">
          © 2026 Garuda Edge Platform
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
