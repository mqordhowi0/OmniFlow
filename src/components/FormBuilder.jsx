import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

export default function FormBuilder() {
  const [fields, setFields] = useState([]);
  const [templateId, setTemplateId] = useState(null);
  
  const [name, setName] = useState('');
  const [type, setType] = useState('text');
  const [options, setOptions] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadTemplateAndFields(); }, []);

  // Fungsi kebal error agar tidak crash saat membaca data opsi dari database
  const parseOptionsSafely = (optionsData) => {
    if (!optionsData) return '';
    try {
      return JSON.parse(optionsData).join(', ');
    } catch (e) {
      return optionsData; // Kalau gagal baca JSON, tampilkan string mentahnya saja
    }
  };

  const loadTemplateAndFields = async () => {
    let { data: temps } = await supabase.from('form_templates').select('*').eq('is_default', true).limit(1);
    let temp = temps?.[0];

    if (!temp) {
      const { data: newTemp, error: errTemp } = await supabase.from('form_templates').insert([{ name: 'Template Dinamis', is_default: true }]).select().single();
      if(errTemp) { alert("Gagal membuat template utama."); return; }
      temp = newTemp;
    }
    setTemplateId(temp.id);

    const { data: f } = await supabase.from('form_fields').select('*').eq('template_id', temp.id).order('order_index');
    setFields(f || []);
  };

  const handleAddField = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    if (!templateId) {
      alert("Sistem masih memuat template utama. Coba beberapa detik lagi.");
      setLoading(false); return;
    }

    const { error } = await supabase.from('form_fields').insert([{
      template_id: templateId,
      name: name,
      type: type,
      options: type === 'select' ? JSON.stringify(options.split(',').map(s => s.trim())) : null,
      order_index: fields.length + 1
    }]);

    if (error) {
      alert(`Gagal menyimpan kolom: ${error.message}`);
    } else {
      setName(''); setOptions(''); setType('text');
      loadTemplateAndFields(); 
    }
    setLoading(false);
  };

  const handleDeleteField = async (id) => {
    if(!window.confirm("Hapus kolom ini?")) return;
    const { error } = await supabase.from('form_fields').delete().eq('id', id);
    if(error) alert("Gagal menghapus."); else loadTemplateAndFields();
  };

  return (
    <div className="bg-[#1e293b] p-6 rounded-2xl shadow-xl border border-slate-700/50">
      <h2 className="text-xl font-bold text-white mb-6">⚙️ Pengaturan Form Builder</h2>
      
      <div className="space-y-3 mb-8">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Struktur Form Saat Ini:</h3>
        {fields.length === 0 ? (
          <p className="text-slate-500 text-sm">Belum ada kolom. Silakan tambah di bawah.</p>
        ) : fields.map((f, i) => (
          <div key={f.id} className="flex justify-between items-center bg-slate-800/50 p-3 rounded-xl border border-slate-700">
            <div>
              <span className="font-bold text-slate-200">{i+1}. {f.name}</span>
              <span className="ml-2 text-xs px-2 py-1 bg-indigo-500/20 text-indigo-400 rounded-md uppercase">
                {f.type === 'name' ? 'Auto-Ketik' : f.type === 'address' ? 'Lokasi' : f.type}
              </span>
              {/* DIBUAT AMAN DARI ERROR JSON: */}
              {f.type === 'select' && <p className="text-xs text-slate-500 mt-1">Opsi: {parseOptionsSafely(f.options)}</p>}
            </div>
            <button onClick={() => handleDeleteField(f.id)} className="text-rose-400 hover:text-rose-300 p-2 bg-rose-500/10 rounded-lg font-bold text-sm">Hapus</button>
          </div>
        ))}
      </div>

      <form onSubmit={handleAddField} className="bg-slate-900/50 p-5 rounded-xl border border-slate-700/50 space-y-4">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">+ Tambah Kolom Baru</h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1">Nama Kolom (Misal: Catatan)</label>
            <input type="text" required value={name} onChange={e=>setName(e.target.value)} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none" placeholder="Ketik nama kolom..." />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1">Tipe Input</label>
            <select value={type} onChange={e=>setType(e.target.value)} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none cursor-pointer">
              <option value="text">Teks Singkat</option>
              <option value="textarea">Teks Panjang (Paragraf)</option>
              <option value="name">Nama / Auto-Ketik (Bisa Pilih & Ketik)</option> 
              <option value="address">Alamat / Lokasi (Auto Maps)</option>
              <option value="number">Angka / Nominal</option>
              <option value="date">Tanggal Saja</option>
              <option value="time">Waktu / Jam Saja</option>
              <option value="datetime-local">Tanggal & Waktu</option>
              <option value="select">Pilihan (Dropdown)</option>
            </select>
          </div>
        </div>

        {type === 'select' && (
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1">Opsi Pilihan (Pisahkan dengan koma)</label>
            <input type="text" required value={options} onChange={e=>setOptions(e.target.value)} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-slate-200 rounded-lg outline-none" placeholder="Contoh: Tinggi, Sedang, Biasa" />
          </div>
        )}

        <button type="submit" disabled={loading} className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-all active:scale-95 shadow-lg shadow-indigo-500/20 mt-2">
          {loading ? 'Menyimpan...' : 'Tambahkan Kolom'}
        </button>
      </form>
    </div>
  );
}