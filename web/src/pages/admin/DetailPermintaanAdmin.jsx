import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import apiClient from '../../api/apiClient';
import { getStatusDisplay } from '../../utils/getStatusDisplay';
import StatusTimeline from '../../components/StatusTimeline';
import { getTipeLaporan } from '../../utils/getTipeLaporan';

const DetailPermintaanAdmin = () => {
  const { id } = useParams();
  const [permintaan, setPermintaan] = useState(null);
  const [laporanList, setLaporanList] = useState([]);
  const [petugasList, setPetugasList] = useState([]);
  const [selectedPetugas, setSelectedPetugas] = useState('');
  const [alasan, setAlasan] = useState('');

  const fetchData = async () => {
    try {
      const pRes = await apiClient.get(`/api/v1/permintaan/${id}`);
      setPermintaan(pRes.data.data);
      const lRes = await apiClient.get(`/api/v1/laporan/permintaan/${id}`);
      setLaporanList(lRes.data.data);
      const ptRes = await apiClient.get('/api/v1/petugas');
      setPetugasList(ptRes.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  if (!permintaan) return <div>Loading...</div>;

  const activeLaporan = laporanList[0]; // get the latest phase (now first due to desc order)
  const statusInfo = getStatusDisplay(permintaan, activeLaporan);

  let activeIndex = 0;
  if (permintaan.status_permintaan !== 'Menunggu') activeIndex = 1;
  if (activeLaporan?.flag_laporan_ib) activeIndex = 2;
  if (activeLaporan?.flag_laporan_kebuntingan) activeIndex = 3;
  if (activeLaporan?.flag_laporan_kelahiran || activeLaporan?.flag_laporan_keguguran) activeIndex = 4;
  if (permintaan.status_permintaan === 'Selesai') activeIndex = 5;

  const handleValidasi = async (persetujuan) => {
    if (persetujuan === 'Disetujui' && !selectedPetugas) return alert('Pilih petugas!');
    try {
      await apiClient.put(`/api/v1/permintaan/${id}/validasi`, {
        status_validitas: persetujuan === 'Disetujui' ? 'Valid' : 'Tidak Valid',
        persetujuan_permintaan: persetujuan,
        alasan_penolakan: alasan,
        petugas_id: selectedPetugas || null
      });
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Error updating status');
    }
  };

  const handleTugaskanLanjutan = async (jenis) => {
    if (!selectedPetugas) return alert('Pilih petugas!');
    try {
      await apiClient.put(`/api/v1/permintaan/${id}/tugaskan-lanjutan`, {
        jenis_laporan: jenis,
        petugas_id: selectedPetugas
      });
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Error tugaskan lanjutan');
    }
  };

  const handleDeleteLaporan = async (laporanId) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus laporan #${laporanId}?`)) return;
    try {
      await apiClient.delete(`/api/v1/laporan/${laporanId}`);
      alert('Laporan berhasil dihapus.');
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Gagal menghapus laporan.');
    }
  };

  return (
    <div className="page">
      <h2>Detail Permintaan #{permintaan.id_permintaan}</h2>
      
      <StatusTimeline activeIndex={activeIndex} />

      <div className="grid">
        <div className="card">
          <h3>Info Sapi</h3>
          <p><strong>EarTag:</strong> {permintaan.sapi_eartag}</p>
          <p><strong>Berat:</strong> {permintaan.sapi_berat} kg</p>
          <p><strong>Gender:</strong> {permintaan.sapi_jenis_kelamin}</p>
        </div>
        <div className="card">
          <h3>Info Peternak & Lokasi</h3>
          <p><strong>Nama:</strong> {permintaan.peternak_nama}</p>
          <p><strong>Kontak:</strong> {permintaan.peternak_kontak}</p>
          <p><strong>Lokasi:</strong> {permintaan.lokasi_ternak}</p>
        </div>
      </div>

      <div className="card">
        <h3>Status Saat Ini: <span className={`badge ${statusInfo.color}`}>{statusInfo.label}</span></h3>
        {activeLaporan?.tenggat_waktu && (
          <p style={{ color: new Date(activeLaporan.tenggat_waktu) < new Date() ? 'var(--danger)' : 'inherit' }}>
            <strong>Tenggat Waktu:</strong> {new Date(activeLaporan.tenggat_waktu).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
          </p>
        )}
      </div>

      <div className="card">
        <h3>Riwayat Laporan</h3>
        {laporanList.length === 0 ? (
          <p>Belum ada laporan.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID Laporan</th>
                <th>Tipe</th>
                <th>Tanggal</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {laporanList.map((l) => {
                const tipe = getTipeLaporan(l);
                
                return (
                  <tr key={l.id_laporan}>
                    <td>#{l.id_laporan}</td>
                    <td>{tipe}</td>
                    <td>{new Date(l.tanggal_waktu).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                    <td>
                      <span className={`badge ${l.flag_menunggu_laporan ? (l.petugas_id ? 'orange' : 'blue') : 'green'}`}>
                        {l.flag_menunggu_laporan ? (l.petugas_id ? 'Menunggu Laporan' : 'Menunggu Petugas') : 'Selesai'}
                      </span>
                    </td>
                    <td>
                      <button 
                        onClick={() => handleDeleteLaporan(l.id_laporan)} 
                        className="danger"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h3>Aksi Admin</h3>
        {permintaan.status_permintaan === 'Menunggu' && (
          <div>
            <select value={selectedPetugas} onChange={e => setSelectedPetugas(e.target.value)}>
              <option value="">-- Pilih Petugas --</option>
              {petugasList.map(pt => <option key={pt.petugas_id} value={pt.petugas_id}>{pt.petugas_nama}</option>)}
            </select>
            <button onClick={() => handleValidasi('Disetujui')} className="primary">Setujui & Tugaskan Petugas</button>
            
            <input type="text" placeholder="Alasan tolak" value={alasan} onChange={e => setAlasan(e.target.value)} />
            <button onClick={() => handleValidasi('Ditolak')} className="danger">Tolak Permintaan</button>
          </div>
        )}

        {/* Action needed if waiting for next task */}
        {permintaan.status_permintaan === 'Diproses' && !activeLaporan?.flag_menunggu_laporan && activeLaporan && (
           <div className="row">
             <select value={selectedPetugas} onChange={e => setSelectedPetugas(e.target.value)}>
               <option value="">-- Pilih Petugas Lanjutan --</option>
               {petugasList.map(pt => <option key={pt.petugas_id} value={pt.petugas_id}>{pt.petugas_nama}</option>)}
             </select>
             {/* Evaluate what the next phase should be based on activeLaporan history */}
             <button onClick={() => handleTugaskanLanjutan('kebuntingan')}>Tugaskan Cek Kebuntingan</button>
             <button onClick={() => handleTugaskanLanjutan('kelahiran')}>Tugaskan Cek Kelahiran</button>
             <button onClick={() => handleTugaskanLanjutan('keguguran')}>Tugaskan Verifikasi Keguguran</button>
           </div>
        )}

        {permintaan.status_permintaan === 'Selesai' && <p>Siklus telah selesai. Hasil: {permintaan.hasil_akhir}</p>}
      </div>

    </div>
  );
};

export default DetailPermintaanAdmin;
