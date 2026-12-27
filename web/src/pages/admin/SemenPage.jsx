import React, { useEffect, useState } from 'react';
import apiClient from '../../api/apiClient';

const SemenPage = () => {
  const [semen, setSemen] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ kode_straw: '', semen_batch: '', tanggal_produksi: '', tanggal_kadaluarsa: '' });

  const fetchSemen = async () => {
    try {
      const res = await apiClient.get('/api/v1/semen');
      setSemen(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchSemen(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post('/api/v1/semen', formData);
      setShowForm(false);
      setFormData({ kode_straw: '', semen_batch: '', tanggal_produksi: '', tanggal_kadaluarsa: '' });
      fetchSemen();
    } catch (err) {
      console.error(err);
      alert('Error registering semen');
    }
  };

  const handleDelete = async (kode) => {
    if (!window.confirm('Yakin hapus?')) return;
    try {
      await apiClient.delete(`/api/v1/semen/${kode}`);
      fetchSemen();
    } catch (err) {
      console.error(err);
      alert('Error hapus semen');
    }
  };

  return (
    <div className="page">
      <h2>Manajemen Semen (Straw)</h2>
      <button onClick={() => setShowForm(!showForm)} className="primary add">
        {showForm ? 'Batal' : 'Tambah Straw'}
      </button>

      {showForm && (
        <form onSubmit={handleSubmit} className="card narrow">
          <div className="field"><input placeholder="Kode Straw" value={formData.kode_straw} onChange={e => setFormData({...formData, kode_straw: e.target.value})} required /></div>
          <div className="field"><input placeholder="Batch" value={formData.semen_batch} onChange={e => setFormData({...formData, semen_batch: e.target.value})} required /></div>
          <div className="field"><input type="date" placeholder="Produksi" value={formData.tanggal_produksi} onChange={e => setFormData({...formData, tanggal_produksi: e.target.value})} required /></div>
          <div className="field"><input type="date" placeholder="Kadaluarsa" value={formData.tanggal_kadaluarsa} onChange={e => setFormData({...formData, tanggal_kadaluarsa: e.target.value})} required /></div>
          <button type="submit">Simpan</button>
        </form>
      )}

      <table>
        <thead>
          <tr>
            <th>Kode Straw</th>
            <th>Batch</th>
            <th>Tanggal Produksi</th>
            <th>Tanggal Kadaluarsa</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {semen.map(s => {
            const isExpired = new Date(s.tanggal_kadaluarsa) < new Date();
            return (
              <tr key={s.kode_straw} style={{ color: isExpired ? 'var(--danger)' : 'inherit' }}>
                <td>{s.kode_straw}</td>
                <td>{s.semen_batch}</td>
                <td>{new Date(s.tanggal_produksi).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</td>
                <td>{new Date(s.tanggal_kadaluarsa).toLocaleDateString('id-ID', { dateStyle: 'medium' })} {isExpired && '(Expired)'}</td>
                <td>
                  <button onClick={() => handleDelete(s.kode_straw)}>Hapus</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default SemenPage;
