const NotifCard = ({ title, count, color }) => (
  <div className={`card stat ${count > 0 ? color : ''}`}>
    <span>{title}</span>
    <strong>{count}</strong>
  </div>
);

export default NotifCard;
