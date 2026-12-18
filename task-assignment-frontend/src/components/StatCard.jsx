export default function StatCard({ label, value, note, icon: Icon, tone = 'blue' }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{Icon && <Icon size={20}/>}</div><div><p>{label}</p><strong>{value}</strong><small>{note}</small></div></div>;
}
