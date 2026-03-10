import { useState } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import DynamicForm from './components/DynamicForm';
import TodoList from './components/TodoList';
import FormBuilder from './components/FormBuilder';
import useAuthStore from './store/authStore';

function App() {
  const { user, logout } = useAuthStore();
  const [refreshKey, setRefreshKey] = useState(0);
  const [authView, setAuthView] = useState('login');
  
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [viewMode, setViewMode] = useState('split'); 

  if (!user) {
    if (authView === 'register') return <Register onNavigateToLogin={() => setAuthView('login')} />;
    return <Login onNavigateToRegister={() => setAuthView('register')} />;
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 p-4 sm:p-6 lg:p-8 font-sans selection:bg-indigo-500 selection:text-white pb-24 sm:pb-8">
      <div className="max-w-7xl mx-auto">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-8 bg-[#1e293b] p-4 sm:px-6 sm:py-4 rounded-2xl shadow-xl border border-slate-700/50 gap-4">
          <div className="flex items-center gap-3">
            <img src="/omniflow1.png" alt="Logo OmniFlow" className="w-10 h-10 rounded-xl shadow-lg shadow-indigo-500/30 object-cover bg-white p-0.5" />
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">OmniFlow</h1>
              {/* Tulisan Role/Jabatan Dihapus, sisa Username saja */}
              <p className="text-xs sm:text-sm text-slate-400 font-medium">Halo, <span className="text-indigo-400 capitalize">{user.username}</span></p>
            </div>
          </div>
          
          <div className="flex gap-2 w-full sm:w-auto">
            {/* Tombol Atur Form sekarang terbuka bebas untuk SEMUA USER */}
            <button onClick={() => setActiveMenu(activeMenu === 'dashboard' ? 'builder' : 'dashboard')} className="flex-1 sm:flex-none px-4 py-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 text-sm font-bold rounded-xl hover:bg-indigo-500/20 transition-all">
              {activeMenu === 'dashboard' ? '⚙️ Atur Form' : '⬅️ Kembali'}
            </button>
            <button onClick={logout} className="px-4 py-2 bg-slate-800 text-rose-400 text-sm font-bold rounded-xl hover:bg-rose-500/10 hover:text-rose-300 border border-slate-700 transition-all">
              Logout
            </button>
          </div>
        </div>
        
        {activeMenu === 'builder' ? (
          <div className="max-w-3xl mx-auto">
            <FormBuilder />
          </div>
        ) : (
          <>
            <div className="flex bg-[#1e293b] p-1.5 rounded-xl mb-6 border border-slate-700/50 shadow-sm max-w-md mx-auto xl:max-w-none xl:w-fit">
              <button onClick={() => setViewMode('split')} className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${viewMode === 'split' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'}`}>Tampil Semua</button>
              <button onClick={() => setViewMode('form')} className={`flex-1 xl:flex-none px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${viewMode === 'form' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'}`}>📝 Form Input</button>
              <button onClick={() => setViewMode('list')} className={`flex-1 xl:flex-none px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${viewMode === 'list' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'}`}>📋 Daftar Tugas</button>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8">
              {(viewMode === 'split' || viewMode === 'form') && (
                <div className={viewMode === 'form' ? 'xl:col-span-12 max-w-3xl mx-auto w-full animate-fade-in' : 'xl:col-span-4'}>
                  <DynamicForm onSuccess={() => {
                    setRefreshKey(old => old + 1);
                    if (viewMode === 'form') setViewMode('list');
                  }} />
                </div>
              )}

              {(viewMode === 'split' || viewMode === 'list') && (
                <div className={viewMode === 'list' ? 'xl:col-span-12 animate-fade-in' : 'xl:col-span-8'}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20"><span className="text-xl">📋</span></div>
                    <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-wide">Daftar Tugas Aktif</h2>
                  </div>
                  <TodoList refreshKey={refreshKey} />
                </div>
              )}
            </div>
          </>
        )}

      </div>
    </div>
  );
}

export default App;