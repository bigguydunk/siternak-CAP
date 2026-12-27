import React, { useState } from 'react';
import apiClient from '../../api/apiClient';

const ModalLaporanKebuntingan = ({ laporanId, onClose }) => {
  const [formData, setFormData] = useState({
    isi_laporan_kebuntingan: '', waktu_kebuntingan: '', hasil_pemeriksaan: 'hamil', tanggal_hpl: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post(`/api/v1/laporan/kebuntingan/${laporanId}`, formData);
      onClose();
    } catch (err) {
      console.error(err);
      alert('Error submit laporan');
    }
  };

  return (
    <>
      <div className="overlay" onClick={onClose}></div>
      <div className="modal">
        <h3>Isi Laporan Kebuntingan</h3>
        <form onSubmit={handleSubmit} className="stack">
          <textarea placeholder="Isi laporan..." value={formData.isi_laporan_kebuntingan} onChange={e => setFormData({...formData, isi_laporan_kebuntingan: e.target.value})} required />
          <input type="datetime-local" value={formData.waktu_kebuntingan} onChange={e => setFormData({...formData, waktu_kebuntingan: e.target.value})} required />
          
          <div>
            <label>Hasil Pemeriksaan: </label>
            <label><input type="radio" checked={formData.hasil_pemeriksaan === 'hamil'} onChange={() => setFormData({...formData, hasil_pemeriksaan: 'hamil'})} /> Bunting</label>
            <label><input type="radio" checked={formData.hasil_pemeriksaan === 'tidak hamil'} onChange={() => setFormData({...formData, hasil_pemeriksaan: 'tidak hamil'})} /> Tidak Bunting</label>
          </div>

          {formData.hasil_pemeriksaan === 'hamil' && (
            <div>
              <label>Tanggal HPL: </label>
              <input type="date" value={formData.tanggal_hpl} onChange={e => setFormData({...formData, tanggal_hpl: e.target.value})} required />
            </div>
          )}
          
          <div className="row end">
            <button type="button" onClick={onClose}>Batal</button>
            <button type="submit" className="primary">Simpan</button>
          </div>
        </form>
      </div>
    </>
  );
};

export default ModalLaporanKebuntingan;
