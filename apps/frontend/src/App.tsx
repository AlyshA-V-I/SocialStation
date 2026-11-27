
import { useEffect, useState } from 'react';
import './App.css';

interface HealthStatus {
  status: string;
  application: string;
  version: string;
  timestamp: string;
}

function App() {
  const [api, setApi] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkApi() {
      try {
        const response = await fetch('http://localhost:3000/health');

        if (!response.ok) {
          throw new Error('Falha na conexão');
        }

        const data: HealthStatus = await response.json();
        setApi(data);
      } catch {
        setApi(null);
      } finally {
        setLoading(false);
      }
    }

    checkApi();

    const interval = setInterval(checkApi, 10000);

    return () => clearInterval(interval);
  }, []);

  return (
    <main className="dashboard">
      <header>
        <h1>SocialStation</h1>
        <p>Painel de controle</p>
      </header>

      <section className="connection-card">
        <h2>Conexão com o servidor</h2>

        {loading ? (
          <p>Verificando conexão...</p>
        ) : api ? (
          <>
            <p className="online">● ONLINE</p>
            <p>Aplicação: {api.application}</p>
            <p>Versão: {api.version}</p>
          </>
        ) : (
          <p className="offline">● OFFLINE</p>
        )}
      </section>
    </main>
  );
}

export default App;
