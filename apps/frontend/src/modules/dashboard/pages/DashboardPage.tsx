import { useEffect, useState } from "react";

import type { HealthResponse } from "@socialstation/contracts";

import { http } from "../../../shared/services/http/client";
import { API_ENDPOINTS } from "../../../shared/services/api/endpoints";

function DashboardPage() {
  const [api, setApi] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function checkApi() {
      try {
        const data = await http.get<HealthResponse>(API_ENDPOINTS.HEALTH);

        if (active) {
          setApi(data);
        }
      } catch {
        if (active) {
          setApi(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    checkApi();

    const interval = setInterval(checkApi, 10000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <main className="main-content">
      <header className="topbar">
        <div>
          <h1>Dashboard</h1>
          <p>Visão geral da sua operação</p>
        </div>

        <div className="system-status">
          <span className={`status-dot ${api ? "online" : "offline"}`} />

          {loading
            ? "Verificando sistema"
            : api
              ? "Sistema online"
              : "Sistema offline"}
        </div>
      </header>

      <section className="welcome-section">
        <div>
          <h2>Bem-vindo ao SocialStation</h2>
          <p>Sua central inteligente de atendimento e relacionamento.</p>
        </div>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Atendimentos</span>
          <h3>—</h3>
          <span className="stat-description">Módulo em desenvolvimento</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Contatos</span>
          <h3>—</h3>
          <span className="stat-description">Módulo em desenvolvimento</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Conversas ativas</span>
          <h3>—</h3>
          <span className="stat-description">Módulo em desenvolvimento</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Agentes IA</span>
          <h3>—</h3>
          <span className="stat-description">Módulo em desenvolvimento</span>
        </div>
      </section>

      <section className="content-grid">
        <div className="panel">
          <div className="panel-header">
            <h3>Central de operações</h3>
            <span className="coming-soon">EM BREVE</span>
          </div>

          <p className="panel-description">
            Aqui ficará a visão geral dos atendimentos, conversas e atividades
            dos agentes inteligentes.
          </p>

          <div className="empty-state">
            <div className="empty-icon">▦</div>
            <h4>Seu espaço de operações</h4>
            <p>
              Os dados aparecerão aqui quando os módulos forem implementados.
            </p>
          </div>
        </div>

        <div className="panel system-panel">
          <h3>Status do sistema</h3>

          <div className="system-item">
            <span>Backend API</span>
            <strong className={api ? "text-online" : "text-offline"}>
              {loading ? "Verificando" : api ? "Online" : "Offline"}
            </strong>
          </div>

          <div className="system-item">
            <span>Frontend</span>
            <strong className="text-online">Online</strong>
          </div>

          <div className="system-item">
            <span>Versão</span>
            <strong>0.1.0</strong>
          </div>

          <div className="system-item">
            <span>API</span>
            <strong>localhost:3000</strong>
          </div>
        </div>
      </section>
    </main>
  );
}

export default DashboardPage;
