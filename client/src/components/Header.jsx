export default function Header({ onAdd }) {
  return (
    <header className="app-header">
      <div>
        <div className="brand"><span className="brand-mark">TF</span> TaskForge</div>
        <p>Personal task & project dashboard</p>
      </div>
      <button className="primary-button" onClick={onAdd}>+ Add task</button>
    </header>
  );
}
