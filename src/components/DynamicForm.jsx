import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { supabase } from '../supabaseClient';

export default function DynamicForm({ onSuccess }) {
  const [template, setTemplate] = useState(null);
  const [fields, setFields] = useState([]);
  const [existingNames, setExistingNames] = useState([]);
  
  // State untuk melacak apakah user sedang mau ketik nama baru
  const [newNameMode, setNewNameMode] = useState({});
  
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Pastikan setValue diekstrak dari useForm
  const { register, handleSubmit, reset, setValue } = useForm();

  // Fungsi merapikan huruf (budi -> Budi, SITI holirah -> Siti Holirah)
  const toTitleCase = (str) => {
    if (!str) return '';
    return str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
  };

  const parseOptions = (optionsData) => {
    if (!optionsData) return [];
    if (Array.isArray(optionsData)) return optionsData;
    if (typeof optionsData === 'string') {
      try { return JSON.parse(optionsData); } 
      catch (e) { return optionsData.split(',').map(opt => opt.trim()); }
    }
    return [];
  };

  useEffect(() => { fetchTemplateAndFields(); }, []);

  const fetchTemplateAndFields = async () => {
    setLoading(true);
    let { data: temps } = await supabase.from('form_templates').select('*').eq('is_default', true).limit(1);
    let tempData = temps?.[0];

    if (tempData) {
      setTemplate(tempData);
      const { data: fieldData } = await supabase.from('form_fields').select('*').eq('template_id', tempData.id).order('order_index', { ascending: true });

      if (fieldData) {
        setFields(fieldData);
        const nameField = fieldData.find(f => f.type === 'name' || f.name.toLowerCase().includes('nama'));
        if (nameField) {
          const { data: nameValues } = await supabase.from('order_values').select('value').eq('field_id', nameField.id);
          if (nameValues) {
            // Bersihkan spasi dan rapikan huruf sebelum masuk dropdown
            const uniqueNames = [...new Set(nameValues.map(v => toTitleCase(v.value.trim())).filter(Boolean))];
            setExistingNames(uniqueNames.sort());
          }
        }
      }
    } else {
      setTemplate(null);
    }
    setLoading(false);
  };

  const onSubmit = async (formData) => {
    setSubmitLoading(true); setMessage('');
    try {
      const nameField = fields.find(f => f.type === 'name' || f.name.toLowerCase().includes('nama'));
      let previousDataMap = {};
      
      // Jika ada nama, pastikan hurufnya dirapikan dulu sebelum dicari di riwayat
      const cleanCustomerName = nameField && formData[nameField.name] ? toTitleCase(formData[nameField.name].trim()) : null;

      if (nameField && cleanCustomerName) {
        const { data: pastOrders } = await supabase.from('order_values').select('order_id').eq('field_id', nameField.id).ilike('value', cleanCustomerName).order('order_id', { ascending: false }).limit(1);
        if (pastOrders?.length > 0) {
          const { data: pastValues } = await supabase.from('order_values').select('field_id, value').eq('order_id', pastOrders[0].order_id);
          if (pastValues) pastValues.forEach(pv => previousDataMap[pv.field_id] = pv.value);
        }
      }

      const { data: orderData, error: orderError } = await supabase.from('orders').insert([{ template_id: template.id, status: 'Belum dikerjakan' }]).select().single();
      if (orderError) throw orderError;

      const valuesToInsert = fields.map((field) => {
        const isNameField = field.type === 'name' || field.name.toLowerCase().includes('nama');
        let rawVal = formData[field.name];
        
        let finalValue = (!rawVal || rawVal.trim() === '') ? (previousDataMap[field.id] || '') : rawVal;
        
        // Wajib rapikan nama saat disimpan ke database agar grouping sempurna
        if (isNameField && finalValue) {
          finalValue = toTitleCase(finalValue.trim());
        }

        return { order_id: orderData.id, field_id: field.id, value: finalValue };
      });

      const { error: valuesError } = await supabase.from('order_values').insert(valuesToInsert);
      if (valuesError) throw valuesError;

      setMessage('Tugas berhasil ditambahkan!'); 
      reset(); 
      setNewNameMode({}); // Reset mode input nama
      if (onSuccess) onSuccess(); 
      fetchTemplateAndFields();
    } catch (error) {
      setMessage('Gagal menyimpan data ke server.');
    } finally {
      setSubmitLoading(false); setTimeout(() => setMessage(''), 3000);
    }
  };

  if (loading) return <div className="text-center p-6 text-slate-400 animate-pulse bg-[#1e293b] rounded-2xl border border-slate-700">Mempersiapkan...</div>;
  if (!template) return <div className="text-center p-6 text-rose-400 font-bold bg-rose-500/10 rounded-2xl border border-rose-500/20">Belum ada form aktif.</div>;

  return (
    <div className="bg-[#1e293b] p-5 sm:p-6 rounded-2xl shadow-xl border border-slate-700/50 backdrop-blur-sm">
      <h2 className="text-lg sm:text-xl font-extrabold mb-1 text-white break-words tracking-wide">{template.name}</h2>
      <p className="text-xs text-slate-400 mb-6 leading-relaxed">Isi form di bawah. Kosongkan detail untuk menyalin data otomatis dari riwayat nama.</p>
      
      {message && (
        <div className={`p-3 mb-5 rounded-xl text-sm font-bold border flex items-center gap-2 ${message.includes('berhasil') ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
          <span>{message.includes('berhasil') ? '✅' : '⚠️'}</span> {message}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-5">
        {fields.map((field) => {
          const isNameField = field.type === 'name' || field.name.toLowerCase().includes('nama');
          const isRequired = isNameField;
          
          return (
            <div key={field.id} className="w-full">
              <label className="block font-bold text-slate-300 mb-2 uppercase tracking-wider text-[10px] sm:text-xs">
                {field.name} {isRequired && <span className="text-rose-500">*</span>}
              </label>
              
              {field.type === 'select' ? (
                <select {...register(field.name, { required: isRequired })} className="w-full px-4 py-3 bg-slate-900 border border-slate-700 text-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all cursor-pointer">
                  <option value="" className="text-slate-500">-- Pilih Opsi --</option>
                  {parseOptions(field.options).map((opt, idx) => <option key={idx} value={opt}>{opt}</option>)}
                </select>
              ) : (field.type === 'textarea' || field.type === 'address') ? (
                <textarea {...register(field.name, { required: isRequired })} rows="3" className="w-full px-4 py-3 bg-slate-900 border border-slate-700 text-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder-slate-600" placeholder={field.type === 'address' ? "Ketik alamat..." : "Ketik detail..."}></textarea>
              ) : isNameField ? (
                
                // --- COMBO BOX PINTAR UNTUK NAMA ---
                (existingNames.length === 0 || newNameMode[field.id]) ? (
                  <div className="flex gap-2">
                    <input type="text" {...register(field.name, { required: true })} className="w-full px-4 py-3 bg-slate-900 border border-slate-700 text-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder-slate-600" placeholder="Ketik nama baru..." autoComplete="off" autoFocus />
                    {existingNames.length > 0 && (
                      <button type="button" onClick={() => { setNewNameMode({...newNameMode, [field.id]: false}); setValue(field.name, ''); }} className="px-4 py-3 bg-slate-800 text-slate-300 border border-slate-700 rounded-xl hover:bg-slate-700 text-sm font-bold transition-all">Batal</button>
                    )}
                  </div>
                ) : (
                  <select {...register(field.name, { 
                    required: true, 
                    onChange: (e) => {
                      if (e.target.value === '___NEW___') {
                        setNewNameMode({...newNameMode, [field.id]: true});
                        setValue(field.name, '');
                      }
                    }
                  })} className="w-full px-4 py-3 bg-slate-900 border border-slate-700 text-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all cursor-pointer">
                    <option value="" className="text-slate-500">-- Pilih dari riwayat --</option>
                    {existingNames.map((n, idx) => <option key={idx} value={n}>{n}</option>)}
                    <option value="___NEW___" className="font-bold text-indigo-400">➕ Tambah Nama Baru...</option>
                  </select>
                )
                // -----------------------------------

              ) : (
                <input type={field.type} {...register(field.name, { required: isRequired })} className="w-full px-4 py-3 bg-slate-900 border border-slate-700 text-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder-slate-600" placeholder="Opsional" />
              )}
            </div>
          );
        })}

        <button type="submit" disabled={submitLoading || fields.length === 0} className={`w-full mt-8 text-white text-sm sm:text-base font-bold py-3.5 px-4 rounded-xl shadow-lg transition-all active:scale-95 flex justify-center items-center gap-2 ${submitLoading || fields.length === 0 ? 'bg-slate-700 text-slate-400 cursor-not-allowed border border-slate-600' : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 hover:shadow-indigo-500/25 border border-indigo-500/50'}`}>
          {submitLoading ? 'Menyimpan...' : '🚀 Simpan Tugas Baru'}
        </button>
      </form>
    </div>
  );
}