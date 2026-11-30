import { useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { LimiteDeErro, PaginaCarregando } from '../components/EstadosPagina';
import './MainLayout.css';

interface MainLayoutProps {
  /** Menu alternativo. Padrão: menu da dashboard avançada. */
  sidebar?: ReactNode;
  children: ReactNode;
}

/** Primeira abertura da sessão: mostra o esqueleto enquanto os dados iniciais são montados (será o tempo real da API). */
const CHAVE_CARREGADO = 'ecotech-carregado';
const TEMPO_PRIMEIRA_CARGA_MS = 450;

function usePrimeiraCarga() {
  const [carregando, setCarregando] = useState(() => {
    try {
      return sessionStorage.getItem(CHAVE_CARREGADO) !== '1';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    if (!carregando) return;
    const t = setTimeout(() => {
      try { sessionStorage.setItem(CHAVE_CARREGADO, '1'); } catch { /* sem armazenamento: só não lembra */ }
      setCarregando(false);
    }, TEMPO_PRIMEIRA_CARGA_MS);
    return () => clearTimeout(t);
  }, [carregando]);
  return carregando;
}

export default function MainLayout({ children, sidebar }: MainLayoutProps) {
  const carregando = usePrimeiraCarga();
  const { pathname } = useLocation();

  return (
    <div className="main-layout">
      <div className="bg-glow" aria-hidden="true" />
      <div className="sidebar-shell">{sidebar ?? <Sidebar />}</div>
      <main className="main-content" id="conteudo">
        {carregando ? <PaginaCarregando /> : <LimiteDeErro chave={pathname}>{children}</LimiteDeErro>}
      </main>
    </div>
  );
}
