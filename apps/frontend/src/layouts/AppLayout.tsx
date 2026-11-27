import { NavLink, Outlet } from "react-router-dom";
import "../App.css";

function AppLayout() {
  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">S</div>

          <div>
            <h2>SocialStation</h2>
            <span>Management Platform</span>
          </div>
        </div>

        <div className="menu-section">
          <span className="menu-title">PRINCIPAL</span>

          <NavLink to="/" end className="menu-item">
            <span>▦</span> Dashboard
          </NavLink>

          <NavLink to="/attendance" className="menu-item">
            <span>◉</span> Atendimento
          </NavLink>

          <NavLink to="/contacts" className="menu-item">
            <span>♧</span> Contatos
          </NavLink>

          <NavLink to="/conversations" className="menu-item">
            <span>▤</span> Conversas
          </NavLink>
        </div>

        <div className="menu-section">
          <span className="menu-title">AUTOMAÇÃO</span>

          <NavLink to="/agents" className="menu-item">
            <span>◇</span> Agentes IA
          </NavLink>

          <NavLink to="/automations" className="menu-item">
            <span>⟳</span> Automações
          </NavLink>

          <NavLink to="/campaigns" className="menu-item">
            <span>◷</span> Campanhas
          </NavLink>
        </div>

        <div className="menu-section">
          <span className="menu-title">SISTEMA</span>

          <NavLink to="/settings" className="menu-item">
            <span>⚙</span> Configurações
          </NavLink>

          <NavLink to="/integrations" className="menu-item">
            <span>▣</span> Integrações
          </NavLink>
        </div>

        <div className="sidebar-footer">
          <span className="footer-dot"></span>
          SocialStation v0.1.0
        </div>
      </aside>

      <Outlet />
    </div>
  );
}

export default AppLayout;
