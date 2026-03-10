import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

export default function TodoList({ refreshKey }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [filterName, setFilterName] = useState('Semua');
  const [expandedRows, setExpandedRows] = useState({}); 

  // Fungsi merapikan huruf agar grouping presisi
  const toTitleCase = (str) => {
    if (!str) return '';
    return str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
  };

  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted") Notification.requestPermission();
  }, []);

  useEffect(() => { fetchOrders(); }, [refreshKey]);

  const fetchOrders = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('orders')
      .select('id, status, created_at, order_values (id, value, form_fields (name, type, order_index))')
      .order('created_at', { ascending: false });

    if (!error) setOrders(data);
    setLoading(false);
  };

  const updateStatus = async (orderId, currentStatus) => {
    let newStatus = currentStatus === 'Belum dikerjakan' ? 'Sedang diproses' : currentStatus === 'Sedang diproses' ? 'Selesai' : '';
    if(!newStatus) return;
    const { error } = await supabase.from('orders').update({ status: newStatus }).eq('id', orderId);
    if (!error) fetchOrders();
  };

  const handleDelete = async (orderId) => {
    if (!window.confirm("Yakin ingin menghapus tugas ini?")) return;
    const { error } = await supabase.from('orders').delete().eq('id', orderId);
    if (!error) fetchOrders();
  };

  const handleEditValue = async (valueId, currentVal, fieldName) => {
    const newVal = prompt(`Edit data [${fieldName}]:`, currentVal || '');
    if (newVal !== null && newVal !== currentVal) {
      const { error } = await supabase.from('order_values').update({ value: newVal }).eq('id', valueId);
      if (!error) fetchOrders();
    }
  };

  const toggleRowDetail = (orderId) => {
    setExpandedRows(prev => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  // ================= LOGIKA PENGELOMPOKAN (GROUPING) & FILTER =================
  const groupedOrders = {};
  const availableNames = new Set();

  orders.forEach(order => {
    const nameField = order.order_values.find(v => v.form_fields?.type === 'name' || v.form_fields?.name.toLowerCase().includes('nama'));
    
    const customerName = nameField?.value ? toTitleCase(nameField.value.trim()) : 'Tanpa Nama';
    availableNames.add(customerName);

    if (filterStatus !== 'Semua' && order.status !== filterStatus) return;
    if (filterName !== 'Semua' && customerName !== filterName) return;

    if (!groupedOrders[customerName]) groupedOrders[customerName] = [];
    groupedOrders[customerName].push(order);
  });
  // ============================================================================

  if (loading) return <div className="text-center p-6 text-slate-400 animate-pulse bg-[#1e293b] rounded-2xl border border-slate-700/50">Memuat daftar tugas...</div>;

  return (
    <div>
      {/* FILTER BAR */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6 bg-[#1e293b] p-4 rounded-xl border border-slate-700/50 shadow-lg">
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="w-full px-4 py-2 bg-slate-900 border border-slate-700 text-slate-200 rounded-lg outline-none cursor-pointer">
          <option value="Semua">Semua Status</option>
          <option value="Belum dikerjakan">🔴 Belum dikerjakan</option>
          <option value="Sedang diproses">🟡 Sedang diproses</option>
          <option value="Selesai">🟢 Selesai</option>
        </select>
        
        <select value={filterName} onChange={(e) => setFilterName(e.target.value)} className="w-full px-4 py-2 bg-slate-900 border border-slate-700 text-slate-200 rounded-lg outline-none cursor-pointer">
          <option value="Semua">Semua Orang / Nama</option>
          {[...availableNames].sort().map(n => <option key={n} value={n}>{n}</option>)}
        </select>
      </div>

      {orders.length === 0 ? (
        <div className="bg-[#1e293b] p-6 rounded-2xl shadow-sm border border-slate-700/50 text-center text-slate-500 font-medium">Belum ada tugas aktif.</div>
      ) : Object.keys(groupedOrders).length === 0 ? (
        <div className="text-center p-6 text-slate-500">Tidak ada tugas yang cocok dengan filter.</div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedOrders).sort().map(([personName, tasks]) => (
            
            <div key={personName} className="flex flex-col sm:flex-row rounded-2xl border border-slate-700/50 overflow-hidden shadow-xl bg-[#1e293b] transition-all hover:border-indigo-500/30">
              
              {/* KOLOM KIRI: Nama (Merge Cell) */}
              <div className="sm:w-1/3 p-5 border-b sm:border-b-0 sm:border-r border-slate-700/50 bg-slate-800/40 flex flex-row sm:flex-col items-center sm:justify-center justify-between gap-2">
                <div className="flex items-center gap-3 sm:flex-col sm:text-center">
                  <div className="w-10 h-10 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-black text-lg border border-indigo-500/30">
                    {personName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-200 text-sm sm:text-base break-words">{personName}</h3>
                    <p className="text-xs text-slate-400 mt-1 font-medium">{tasks.length} Tugas</p>
                  </div>
                </div>
              </div>

              {/* KOLOM KANAN: Daftar Baris Tugas */}
              <div className="sm:w-2/3 flex flex-col">
                {tasks.map((order, idx) => {
                  const sortedValues = order.order_values.sort((a, b) => a.form_fields?.order_index - b.form_fields?.order_index);
                  const isExpanded = expandedRows[order.id];

                  return (
                    <div key={order.id} className={`flex flex-col ${idx !== tasks.length - 1 ? 'border-b border-slate-700/50' : ''}`}>
                      
                      {/* BARIS HEADER TUGAS (Selalu Terlihat) */}
                      <div className="p-4 flex flex-wrap justify-between items-center gap-3 hover:bg-slate-800/20 transition-colors">
                        <div className="flex flex-col gap-1.5">
                          <span className={`w-fit px-2.5 py-1 text-[10px] font-black rounded-lg uppercase tracking-wider border ${
                            order.status === 'Belum dikerjakan' ? 'bg-slate-800 text-slate-300 border-slate-600' :
                            order.status === 'Sedang diproses' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                            'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          }`}>
                            {order.status}
                          </span>
                          <span className="text-xs text-slate-400 font-medium font-mono">{new Date(order.created_at).toLocaleString('id-ID')}</span>
                        </div>
                        
                        <div className="flex gap-2">
                          {order.status !== 'Selesai' && (
                            <button onClick={() => updateStatus(order.id, order.status)} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-all shadow-lg shadow-indigo-500/20">
                              Proses
                            </button>
                          )}
                          <button onClick={() => toggleRowDetail(order.id)} className="px-3 py-1.5 bg-slate-800 border border-slate-600 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg transition-all flex items-center gap-1">
                            {isExpanded ? 'Tutup 🔼' : 'Detail 🔽'}
                          </button>
                        </div>
                      </div>

                      {/* AREA DETAIL (Sudah Diperbaiki untuk Mobile!) */}
                      {isExpanded && (
                        <div className="p-4 bg-slate-900/40 border-t border-slate-700/50 flex flex-col gap-4">
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {sortedValues.map((item, i) => {
                              const fName = item.form_fields?.name || '';
                              const fType = item.form_fields?.type || '';
                              const isAlamat = fType === 'address' || ['alamat','lokasi','tempat','tujuan','posisi'].some(k => fName.toLowerCase().includes(k));
                              
                              // Sembunyikan field Nama di dalam detail karena sudah di Header Kiri
                              if(fType === 'name' || fName.toLowerCase().includes('nama')) return null;

                              return (
                                <div key={i} className={`${isAlamat ? 'sm:col-span-2' : 'col-span-1'} bg-slate-800/50 p-3 rounded-xl border border-slate-700/50 shadow-sm`}>
                                  
                                  <div className="flex justify-between items-center mb-2">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{fName}</span>
                                    
                                    {/* TOMBOL EDIT PERMANEN UNTUK HP */}
                                    <button onClick={() => handleEditValue(item.id, item.value, fName)} className="text-slate-400 hover:text-indigo-400 bg-slate-900 hover:bg-slate-700 p-1.5 rounded-lg border border-slate-700 transition-colors shadow-sm flex items-center gap-1" title="Edit Data">
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                                      </svg>
                                    </button>
                                  </div>
                                  
                                  {isAlamat && item.value ? (
                                    <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.value)}`} target="_blank" rel="noreferrer" className="text-sm font-bold text-sky-400 hover:underline flex items-start gap-1.5 break-words">
                                      <span className="text-base shrink-0">📍</span> 
                                      <span className="mt-0.5">{item.value}</span>
                                    </a>
                                  ) : (
                                    <span className="text-sm text-slate-200 font-bold block break-words">{item.value || '-'}</span>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          {/* TOMBOL HAPUS - DIPINDAH KE BAWAH BIAR GAK NABRAK */}
                          <div className="flex justify-end mt-2 pt-4 border-t border-slate-700/50">
                            <button onClick={() => handleDelete(order.id)} className="flex items-center gap-2 px-4 py-2 text-rose-400 hover:text-white bg-rose-500/10 hover:bg-rose-500 border border-rose-500/20 rounded-xl text-xs font-bold transition-all">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                              </svg>
                              Hapus Tugas Ini
                            </button>
                          </div>

                        </div>
                      )}

                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}