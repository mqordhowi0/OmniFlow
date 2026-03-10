import { useState } from 'react';
import { supabase } from '../supabaseClient';

export default function Register({ onNavigateToLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('kurir'); 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess('');
    try {
      const { data: existingUser } = await supabase.from('users').select('username').eq('username', username).single();
      if (existingUser) { setError('Username sudah dipakai!'); setLoading(false); return; }

      const { error: insertError } = await supabase.from('users').insert([{ username, password, role }]);
      if (insertError) throw insertError;

      setSuccess('Akun berhasil dibuat!');
      setUsername(''); setPassword('');
    } catch (err) {
      setError('Terjadi kesalahan jaringan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0f172a] font-sans selection:bg-indigo-500 selection:text-white">
      <div className="bg-[#1e293b] p-8 sm:p-10 rounded-3xl shadow-2xl border border-slate-700/50 w-full max-w-sm relative overflow-hidden">
        
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl"></div>

        <div className="relative">
          <h1 className="text-2xl font-black text-center text-white mb-2 tracking-tight">Registrasi OmniFlow</h1>
          <p className="text-center text-sm font-medium text-slate-400 mb-8">Buat akses untuk staf baru</p>
          
          {error && <div className="bg-rose-500/10 text-rose-400 border border-rose-500/20 p-3 rounded-xl mb-6 text-sm text-center font-bold flex justify-center items-center gap-2"><span>⚠️</span> {error}</div>}
          {success && <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 p-3 rounded-xl mb-6 text-sm text-center font-bold flex justify-center items-center gap-2"><span>✅</span> {success}</div>}

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Username</label>
              <input type="text" required className="w-full px-4 py-3 bg-slate-900 border border-slate-700 text-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder-slate-600 font-medium" placeholder="Ketik username unik" value={username} onChange={(e) => setUsername(e.target.value)} />
            </div>
            
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Password</label>
              <input type="password" required minLength="4" className="w-full px-4 py-3 bg-slate-900 border border-slate-700 text-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder-slate-600 font-medium" placeholder="Minimal 4 karakter" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Jabatan</label>
              <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full px-4 py-3 bg-slate-900 border border-slate-700 text-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium appearance-none cursor-pointer">
                <option value="kurir">Staf Lapangan / Kurir</option>
                <option value="admin">Admin Dashboard</option>
              </select>
            </div>

            <button type="submit" disabled={loading} className={`w-full py-3.5 px-4 text-white font-bold rounded-xl shadow-lg transition-all active:scale-95 mt-6 ${loading ? 'bg-slate-700 text-slate-400 cursor-not-allowed border border-slate-600' : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 hover:shadow-indigo-500/25 border border-indigo-500/50'}`}>
              {loading ? 'Memproses...' : 'Buat Akun Sekarang'}
            </button>
          </form>

          <div className="mt-8 text-center text-sm font-medium text-slate-400 pt-6 border-t border-slate-700/50">
            Sudah punya akun?{' '}
            <button onClick={onNavigateToLogin} className="text-indigo-400 font-bold hover:text-indigo-300 transition-colors">
              Masuk di sini
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}