import React, { useState } from 'react';
import apiClient from '../../api/apiClient';

const ModalLaporanKeguguran = ({ laporanId, onClose }) => {
  const [formData, setFormData] = useState({
    isi_laporan_keguguran: '', waktu_keguguran: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post(`/api/v1/laporan/keguguran/${laporanId}`, formData);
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
        <h3>Isi Laporan Keguguran</h3>
        <form onSubmit={handleSubmit} className="stack">
          <textarea placeholder="Isi laporan..." value={formData.isi_laporan_keguguran} onChange={e => setFormData({...formData, isi_laporan_keguguran: e.target.value})} required />
          <input type="datetime-local" value={formData.waktu_keguguran} onChange={e => setFormData({...formData, waktu_keguguran: e.target.value})} required />
          
          <div className="row end">
            <button type="button" onClick={onClose}>Batal</button>
            <button type="submit" className="primary">Simpan</button>
          </div>
        </form>
      </div>
    </>
  );
};

export default ModalLaporanKeguguran;
