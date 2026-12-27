const STEPS = [
  'Pengajuan Permintaan', 'Validasi Admin', 'IB Awal',
  'Cek Kebuntingan', 'Kelahiran / Keguguran', 'Selesai'
];

const StatusTimeline = ({ activeIndex }) => (
  <ol className="timeline">
    {STEPS.map((step, idx) => (
      <li key={step} className={idx < activeIndex ? 'done' : idx === activeIndex ? 'now' : ''}>{step}</li>
    ))}
  </ol>
);

export default StatusTimeline;
