import { useState } from 'react';
import { supabase } from '../supabaseClient';
import useAuthStore from '../store/authStore';

export default function Login({ onNavigateToRegister }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const login = useAuthStore((state) => state.login);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const { data, error: fetchError } = await supabase.from('users').select('*').eq('username', username).eq('password', password).single(); 
      if (fetchError || !data) setError('Username atau password salah!');
      else login(data);
    } catch (err) {
      setError('Terjadi kesalahan jaringan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0f172a] font-sans selection:bg-indigo-500 selection:text-white">
      <div className="bg-[#1e293b] p-8 sm:p-10 rounded-3xl shadow-2xl border border-slate-700/50 w-full max-w-sm relative overflow-hidden">
        
        {/* Dekorasi Glow di Background */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl"></div>

        <div className="relative">
          {/* Pakai gambar omniflow.png (512x512) untuk icon besar di form Login */}
          <img src="/omniflow.png" alt="Logo OmniFlow" className="w-20 h-20 mx-auto rounded-2xl shadow-xl shadow-indigo-500/30 object-cover mb-6 bg-white p-1" />
          <h1 className="text-2xl font-black text-center text-white mb-8 tracking-tight">Login OmniFlow</h1>
          
          {error && <div className="bg-rose-500/10 text-rose-400 border border-rose-500/20 p-3 rounded-xl mb-6 text-sm text-center font-bold flex items-center justify-center gap-2"><span>⚠️</span> {error}</div>}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Username</label>
              <input type="text" required className="w-full px-4 py-3 bg-slate-900 border border-slate-700 text-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder-slate-600 font-medium" placeholder="Masukkan username" value={username} onChange={(e) => setUsername(e.target.value)} />
            </div>
            
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Password</label>
              <input type="password" required className="w-full px-4 py-3 bg-slate-900 border border-slate-700 text-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder-slate-600 font-medium" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>

            <button type="submit" disabled={loading} className={`w-full py-3.5 px-4 text-white font-bold rounded-xl shadow-lg transition-all active:scale-95 mt-4 ${loading ? 'bg-slate-700 text-slate-400 cursor-not-allowed border border-slate-600' : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 hover:shadow-indigo-500/25 border border-indigo-500/50'}`}>
              {loading ? 'Memproses...' : 'Masuk Ke Sistem 🚀'}
            </button>
          </form>

          <div className="mt-8 text-center text-sm font-medium text-slate-400 pt-6 border-t border-slate-700/50">
            Belum punya akses?{' '}
            <button onClick={onNavigateToRegister} className="text-indigo-400 font-bold hover:text-indigo-300 transition-colors">
              Daftar di sini
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}