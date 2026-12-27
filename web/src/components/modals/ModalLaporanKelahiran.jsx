import React, { useState } from 'react';
import apiClient from '../../api/apiClient';

const ModalLaporanKelahiran = ({ laporanId, onClose }) => {
  const [formData, setFormData] = useState({
    isi_laporan_kelahiran: '', kondisi_anak_sapi: 'selamat', jenis_kelamin_anak_sapi: 'jantan', waktu_kelahiran: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post(`/api/v1/laporan/kelahiran/${laporanId}`, formData);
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
        <h3>Isi Laporan Kelahiran</h3>
        <form onSubmit={handleSubmit} className="stack">
          <textarea placeholder="Isi laporan..." value={formData.isi_laporan_kelahiran} onChange={e => setFormData({...formData, isi_laporan_kelahiran: e.target.value})} required />
          <input type="datetime-local" value={formData.waktu_kelahiran} onChange={e => setFormData({...formData, waktu_kelahiran: e.target.value})} required />
          
          <div>
            <label>Kondisi: </label>
            <select value={formData.kondisi_anak_sapi} onChange={e => setFormData({...formData, kondisi_anak_sapi: e.target.value})}>
              <option value="selamat">Selamat</option>
              <option value="mati lahir">Mati Lahir</option>
            </select>
          </div>

          <div>
            <label>Jenis Kelamin: </label>
            <label><input type="radio" checked={formData.jenis_kelamin_anak_sapi === 'jantan'} onChange={() => setFormData({...formData, jenis_kelamin_anak_sapi: 'jantan'})} /> Jantan</label>
            <label><input type="radio" checked={formData.jenis_kelamin_anak_sapi === 'betina'} onChange={() => setFormData({...formData, jenis_kelamin_anak_sapi: 'betina'})} /> Betina</label>
          </div>

          <div className="row end">
            <button type="button" onClick={onClose}>Batal</button>
            <button type="submit" className="primary">Simpan</button>
          </div>
        </form>
      </div>
    </>
  );
};

export default ModalLaporanKelahiran;
