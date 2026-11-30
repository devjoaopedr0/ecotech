import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { NavLink, matchPath, useLocation } from 'react-router-dom';
import type { NavItem } from '../Sidebar';
import { ChevronRightIcon, GridIcon } from '../icons';
import './TabBar.css';

/** Acima disso a barra fica apertada demais para o polegar (HIG da Apple: até 5 abas). */
const MAX_ABAS = 5;
/** Quanto o usuário precisa arrastar a folha "Mais" para baixo para fechá-la. */
const ARRASTE_PARA_FECHAR = 80;

function rotulo(item: NavItem) {
  return item.shortLabel ?? item.label;
}

function textoBadge(badge: number) {
  return badge > 9 ? '9+' : String(badge);
}

/** Esconde a barra enquanto o teclado virtual está aberto, para não cobrir o campo em edição. */
function useTecladoAberto() {
  const [aberto, setAberto] = useState(false);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => setAberto(window.innerHeight - vv.height > 150);
    vv.addEventListener('resize', onResize);
    return () => vv.removeEventListener('resize', onResize);
  }, []);
  return aberto;
}

/** Navegação inferior do celular, no estilo da tab bar do iOS. Some no desktop (lá vale a Sidebar). */
export default function TabBar({ items }: { items: NavItem[] }) {
  const { pathname } = useLocation();
  // Guarda em qual rota a folha foi aberta: trocar de tela (inclusive pelo botão voltar) já a fecha.
  const [maisAbertoEm, setMaisAbertoEm] = useState<string | null>(null);
  const maisAberto = maisAbertoEm === pathname;
  const fecharMais = useCallback(() => setMaisAbertoEm(null), []);
  const tecladoAberto = useTecladoAberto();

  const temMais = items.length > MAX_ABAS;
  const abas = temMais ? items.slice(0, MAX_ABAS - 1) : items;
  const extras = temMais ? items.slice(MAX_ABAS - 1) : [];
  const extraAtivo = extras.some(({ to, end }) => matchPath({ path: to, end: end ?? false }, pathname));
  const badgeExtras = extras.reduce((soma, { badge }) => soma + (badge ?? 0), 0);

  return (
    <>
      <nav className={`tabbar ${tecladoAberto ? 'tabbar-oculta' : ''}`} aria-label="Navegação principal">
        {abas.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `tabbar-item ${isActive ? 'tabbar-item-ativo' : ''}`}
          >
            <IconeComBadge item={item} />
            <span className="tabbar-rotulo">{rotulo(item)}</span>
          </NavLink>
        ))}
        {temMais && (
          <button
            type="button"
            className={`tabbar-item ${extraAtivo || maisAberto ? 'tabbar-item-ativo' : ''}`}
            onClick={() => setMaisAbertoEm(pathname)}
            aria-haspopup="dialog"
            aria-expanded={maisAberto}
            aria-current={extraAtivo ? 'page' : undefined}
          >
            <IconeComBadge item={{ to: '', label: 'Mais', icon: GridIcon, badge: badgeExtras }} />
            <span className="tabbar-rotulo">Mais</span>
          </button>
        )}
      </nav>
      {temMais && maisAberto && <FolhaMais items={extras} onClose={fecharMais} />}
    </>
  );
}

function IconeComBadge({ item: { icon: Icon, badge, label } }: { item: NavItem }) {
  return (
    <span className="tabbar-icone">
      <Icon width={24} height={24} aria-hidden="true" />
      {badge !== undefined && badge > 0 && (
        <span className="tabbar-badge" aria-label={`${label}: ${badge} pendentes`}>
          {textoBadge(badge)}
        </span>
      )}
    </span>
  );
}

/** Folha que sobe do rodapé com os itens que não couberam na barra. Fecha no fundo, no Esc ou arrastando para baixo. */
function FolhaMais({ items, onClose }: { items: NavItem[]; onClose: () => void }) {
  const folhaRef = useRef<HTMLDivElement>(null);
  const inicioArraste = useRef<number | null>(null);
  const [deslocamento, setDeslocamento] = useState(0);

  useEffect(() => {
    folhaRef.current?.querySelector<HTMLElement>('a')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    // Trava a rolagem da página por trás enquanto a folha está aberta.
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflowAnterior;
    };
  }, [onClose]);

  function iniciarArraste(e: ReactPointerEvent<HTMLDivElement>) {
    inicioArraste.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function arrastar(e: ReactPointerEvent<HTMLDivElement>) {
    if (inicioArraste.current === null) return;
    setDeslocamento(Math.max(0, e.clientY - inicioArraste.current));
  }
  function soltar() {
    if (inicioArraste.current === null) return;
    inicioArraste.current = null;
    if (deslocamento > ARRASTE_PARA_FECHAR) onClose();
    else setDeslocamento(0);
  }

  return (
    <div className="folha-mais-camada">
      <div className="folha-mais-fundo" onClick={onClose} aria-hidden="true" />
      <div
        ref={folhaRef}
        className={`folha-mais ${deslocamento > 0 ? 'folha-mais-arrastando' : ''}`}
        style={deslocamento > 0 ? { transform: `translateY(${deslocamento}px)` } : undefined}
        role="dialog"
        aria-modal="true"
        aria-label="Mais opções"
      >
        <div
          className="folha-mais-alca"
          onPointerDown={iniciarArraste}
          onPointerMove={arrastar}
          onPointerUp={soltar}
          onPointerCancel={soltar}
        >
          <span aria-hidden="true" />
        </div>
        <div className="folha-mais-titulo">Mais</div>
        <nav className="folha-mais-lista">
          {items.map(({ to, end, label, icon: Icon, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) => `folha-mais-item ${isActive ? 'folha-mais-item-ativo' : ''}`}
            >
              <span className="folha-mais-item-icone">
                <Icon width={20} height={20} aria-hidden="true" />
              </span>
              <span className="folha-mais-item-rotulo">{label}</span>
              {badge !== undefined && badge > 0 && <span className="tabbar-badge tabbar-badge-inline">{textoBadge(badge)}</span>}
              <ChevronRightIcon width={18} height={18} className="folha-mais-item-seta" aria-hidden="true" />
            </NavLink>
          ))}
        </nav>
        <button type="button" className="folha-mais-cancelar" onClick={onClose}>
          Fechar
        </button>
      </div>
    </div>
  );
}
