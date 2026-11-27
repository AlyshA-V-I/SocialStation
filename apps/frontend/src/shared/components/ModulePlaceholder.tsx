interface ModulePlaceholderProps {
  title: string;
  description: string;
}

function ModulePlaceholder({ title, description }: ModulePlaceholderProps) {
  return (
    <main className="main-content">
      <header className="topbar">
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </header>

      <section className="panel">
        <div className="empty-state">
          <div className="empty-icon">◇</div>
          <h4>Módulo preparado</h4>
          <p>Esta área está reservada para a implementação do módulo.</p>
        </div>
      </section>
    </main>
  );
}

export default ModulePlaceholder;
