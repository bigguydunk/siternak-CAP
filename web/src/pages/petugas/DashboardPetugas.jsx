import React, { useEffect, useState } from 'react';
import apiClient from '../../api/apiClient';
import { getStatusDisplay } from '../../utils/getStatusDisplay';
import { useNavigate } from 'react-router-dom';
import NotifCard from '../../components/NotifCard';

const DashboardPetugas = () => {
  const [counts, setCounts] = useState({ overdue: 0, new: 0 });
  const [tugasList, setTugasList] = useState([]);
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const resCounts = await apiClient.get('/api/v1/notifications/counts');
      setCounts(resCounts.data.data);

      const resTugas = await apiClient.get('/api/v1/petugas/tugas');
      setTugasList(resTugas.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="page">
      <h2>Dashboard Petugas</h2>
      <div className="row">
        <NotifCard title="Tugas Terlambat" count={counts.overdue} color="red" />
      </div>

      <table>
        <thead>
          <tr>
            <th>Sapi EarTag</th>
            <th>Peternak</th>
            <th>Lokasi</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {tugasList.map((t) => {
            const statusDisplay = getStatusDisplay(t, null); // We don't have active laporan directly in this list payload usually, but let's just pass status
            return (
              <tr key={t.id_permintaan}>
                <td>{t.sapi_eartag}</td>
                <td>{t.peternak_nama}</td>
                <td>{t.lokasi_ternak}</td>
                <td><span className={`badge ${statusDisplay.color}`}>{statusDisplay.label}</span></td>
                <td>
                  <button onClick={() => navigate(`/petugas/tugas/${t.id_permintaan}`)}>Detail Tugas</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default DashboardPetugas;
