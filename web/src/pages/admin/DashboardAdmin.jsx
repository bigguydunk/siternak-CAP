import React, { useEffect, useState } from 'react';
import apiClient from '../../api/apiClient';
import { useNavigate } from 'react-router-dom';
import NotifCard from '../../components/NotifCard';
import { getTipeLaporan } from '../../utils/getTipeLaporan';

const DashboardAdmin = () => {
  const [counts, setCounts] = useState({ overdue: 0, new: 0 });
  const [laporanList, setLaporanList] = useState([]);
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const resCounts = await apiClient.get('/api/v1/notifications/counts');
      setCounts(resCounts.data.data);

      const resLaporan = await apiClient.get('/api/v1/laporan');
      setLaporanList(resLaporan.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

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

  // Apply filters locally
  const filteredLaporan = laporanList.filter(l => {
    // Type Filter
    if (typeFilter === 'ib' && !l.flag_laporan_ib) return false;
    if (typeFilter === 'kebuntingan' && !l.flag_laporan_kebuntingan) return false;
    if (typeFilter === 'kelahiran' && !l.flag_laporan_kelahiran) return false;
    if (typeFilter === 'keguguran' && !l.flag_laporan_keguguran) return false;

    // Status Filter
    if (statusFilter === 'menunggu' && !l.flag_menunggu_laporan) return false;
    if (statusFilter === 'selesai' && l.flag_menunggu_laporan) return false;

    return true;
  });

  return (
    <div className="page">
      <h2>Dashboard Admin - Daftar Laporan</h2>
      <div className="row">
        <NotifCard title="Permintaan Baru" count={counts.new} color="blue" />
        <NotifCard title="Laporan Terlambat" count={counts.overdue} color="red" />
      </div>

      <div className="row">
        <div>
          <label>Filter Tipe Laporan: </label>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">Semua Tipe</option>
            <option value="ib">Inseminasi Buatan (IB)</option>
            <option value="kebuntingan">Pemeriksaan Kebuntingan</option>
            <option value="kelahiran">Cek Kelahiran</option>
            <option value="keguguran">Verifikasi Keguguran</option>
          </select>
        </div>

        <div>
          <label>Filter Status: </label>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Semua Status</option>
            <option value="menunggu">Menunggu Laporan</option>
            <option value="selesai">Selesai</option>
          </select>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>No.</th>
            <th>ID Laporan</th>
            <th>Peternak</th>
            <th>Sapi EarTag</th>
            <th>Lokasi</th>
            <th>Tipe Laporan</th>
            <th>Tanggal</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {filteredLaporan.map((l, idx) => {
            const tipe = getTipeLaporan(l);

            return (
              <tr key={l.id_laporan}>
                <td>{idx + 1}</td>
                <td>#{l.id_laporan}</td>
                <td>{l.peternak_nama || '-'}</td>
                <td>{l.sapi_eartag || '-'}</td>
                <td>{l.lokasi_ternak || '-'}</td>
                <td>{tipe}</td>
                <td>{new Date(l.tanggal_waktu).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                <td>
                      <span className={`badge ${l.flag_menunggu_laporan ? (l.petugas_id ? 'orange' : 'blue') : 'green'}`}>
                        {l.flag_menunggu_laporan ? (l.petugas_id ? 'Menunggu Laporan' : 'Menunggu Petugas') : 'Selesai'}
                      </span>
                    </td>
                <td>
                  <button 
                    onClick={() => navigate(`/admin/permintaan/${l.id_permintaan}`)}
                   
                  >
                    Detail
                  </button>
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
    </div>
  );
};

export default DashboardAdmin;
