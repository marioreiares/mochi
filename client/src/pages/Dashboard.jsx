import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BarChart3, CircleHelp, ExternalLink, Eye, Layers, LogOut, Palette, UserRound, X, IdCard } from "lucide-react";
import { getLinks, getMe, updateAppearance, updateProfile } from "../services/api";
import { useAuth } from "../context/useAuth";
import PageTitle from "../components/PageTitle";
import ProfilePreview from "../components/ProfilePreview";
import ContentPanel from "../components/editor/ContentPanel";
import HeaderPanel from "../components/editor/HeaderPanel";
import DesignPanel from "../components/editor/DesignPanel";
import StatsPanel from "../components/editor/StatsPanel";
import MochiLogo from "../components/MochiLogo";
import MochiMark from "../components/MochiMark";

const TABS = [
  { id: "content", label: "Contenido", Icon: Layers },
  { id: "header", label: "Encabezado", Icon: IdCard },
  { id: "design", label: "Diseño", Icon: Palette },
  { id: "stats", label: "Estadísticas", Icon: BarChart3 },
];
const SAVE_DELAY = 600;
const SAVE_LABEL = { idle: "", saving: "Guardando…", saved: "Guardado", error: "No se pudo guardar" };

export default function Dashboard() {
  return (
    <>
      <PageTitle title="Editor" />
      <Editor />
    </>
  );
}

function UserMenu({ user, onLogout, className = "", menuClass = "right-0 mt-2" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const item = "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-ink/5";

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button type="button" aria-label="Menú de usuario" aria-expanded={open} onClick={() => setOpen(!open)} className="rounded-full ring-2 ring-transparent transition hover:ring-brand-400">
        {user?.avatar ? (
          <img src={user.avatar} alt="" className="h-9 w-9 rounded-full object-cover md:h-10 md:w-10" />
        ) : (
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-gradient font-display font-bold text-ink md:h-10 md:w-10">
            {(user?.name || user?.username || "?").charAt(0).toUpperCase()}
          </span>
        )}
      </button>
      {open && (
        <div role="menu" className={`absolute z-30 w-64 rounded-2xl border border-ink/10 bg-white p-2 shadow-xl ${menuClass}`}>
          <div className="px-3 py-2">
            <p className="truncate text-sm font-semibold">{user?.name}</p>
            <p className="truncate text-xs text-ink/55">{user?.email}</p>
          </div>
          <hr className="my-1 border-ink/10" />
          <button role="menuitem" className={item} onClick={() => navigate("/account")}><UserRound size={18} /> Ajustes de cuenta</button>
          <button role="menuitem" className={item} onClick={() => navigate("/help")}><CircleHelp size={18} /> Centro de ayuda</button>
          <button role="menuitem" className={item} onClick={onLogout}><LogOut size={18} /> Cerrar sesión</button>
        </div>
      )}
    </div>
  );
}

function Editor() {
  const { user: authUser, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("content");
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveState, setSaveState] = useState("idle");
  const [previewOpen, setPreviewOpen] = useState(false);
  const userRef = useRef(null);
  const timers = useRef({});

  useEffect(() => {
    Promise.all([getMe(), getLinks()])
      .then(([{ data: me }, { data: tree }]) => {
        setUser(me);
        setItems(tree);
      })
      .catch((err) => setLoadError(err.response?.data?.message || "No se pudo cargar tu perfil."))
      .finally(() => setLoading(false));
  }, []);

  // Guardado en vivo: cada grupo de cambios se envía 600 ms después de la última edición
  const schedule = (key, save) => {
    clearTimeout(timers.current[key]);
    setSaveState("saving");
    timers.current[key] = setTimeout(async () => {
      try {
        await save(userRef.current);
        setSaveState("saved");
      } catch {
        setSaveState("error");
      }
    }, SAVE_DELAY);
  };

  const update = (patch, key, save) => {
    const next = { ...userRef.current, ...patch };
    userRef.current = next;
    setUser(next);
    schedule(key, save);
  };

  const saveProfile = (u) => updateProfile({ name: u.name, username: u.username, bio: u.bio || "", avatar: u.avatar || "" });
  const saveLook = (u) => updateAppearance({ appearance: u.appearance, socials: u.socials || [] });

  const onProfile = (patch) => update(patch, "profile", saveProfile);
  const onAppearance = (appearance) => update({ appearance }, "look", saveLook);
  const onSocials = (socials) => update({ socials }, "look", saveLook);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (loading || loadError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-paper p-6">
        {loadError ? <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{loadError}</p> : <p className="text-sm text-ink/60">Cargando tu editor…</p>}
      </main>
    );
  }

  const profile = { ...user, username: user?.username || authUser?.username };

  return (
    <div className="flex min-h-screen flex-col bg-paper md:flex-row">
      <nav aria-label="Secciones del editor" className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-ink/10 bg-white/95 py-1 backdrop-blur md:static md:w-24 md:flex-col md:items-center md:justify-start md:border-r md:border-t-0 md:py-6">
        <Link to="/" className="mb-3 hidden md:block" aria-label="Mochi"><MochiMark size={34} /></Link>
        <div className="contents md:flex md:flex-1 md:flex-col md:items-center md:justify-center md:gap-3">
        {TABS.map(({ id, label, Icon }) => (
          <button key={id} type="button" aria-current={tab === id ? "page" : undefined} onClick={() => setTab(id)} className="group flex flex-col items-center gap-0.5 px-2 py-0.5 text-[11px] font-medium md:gap-1 md:px-3 md:text-xs">
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl transition md:h-11 md:w-11 md:rounded-2xl ${tab === id ? "bg-brand-gradient text-ink shadow-md shadow-brand-500/30" : "bg-paper text-ink/65 group-hover:bg-brand-100"}`}>
              <Icon size={20} aria-hidden="true" />
            </span>
            {label}
          </button>
        ))}
        </div>
        <UserMenu user={user} onLogout={handleLogout} className="hidden md:block" menuClass="bottom-0 left-full ml-3" />
      </nav>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-2 px-3 py-2 md:gap-3 md:px-8 md:py-3">
          <p className="text-lg md:hidden"><MochiLogo /></p>
          <p aria-live="polite" className={`text-sm ${saveState === "error" ? "text-red-600" : "text-ink/55"}`}>{SAVE_LABEL[saveState]}</p>
          <div className="flex items-center gap-3">
            <Link to={`/${encodeURIComponent(profile.username)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[13px] font-semibold text-white hover:bg-ink/85 md:gap-2 md:px-4 md:py-2 md:text-sm">
              <ExternalLink size={16} aria-hidden="true" /> Ver mi perfil
            </Link>
            <UserMenu user={user} onLogout={handleLogout} className="md:hidden" />
          </div>
        </header>

        <div className="grid min-h-0 flex-1 gap-4 px-3 pb-24 md:gap-6 md:px-6 md:pb-6 lg:grid-cols-2">
          <main className="min-w-0 rounded-3xl bg-white p-4 shadow-sm md:rounded-[2rem] md:p-10 lg:h-[calc(100vh-5.5rem)] lg:overflow-y-auto">
            <div className="mx-auto w-full max-w-xl">
              <h1 className="mb-4 font-display text-2xl font-bold md:mb-6 md:text-3xl">{TABS.find((t) => t.id === tab).label}</h1>
              {tab === "content" && <ContentPanel user={user} items={items} setItems={setItems} onEditHeader={() => setTab("header")} />}
              {tab === "header" && <HeaderPanel user={user} appearance={user.appearance} onProfile={onProfile} onAppearance={onAppearance} onSocials={onSocials} />}
              {tab === "design" && <DesignPanel appearance={user.appearance} onChange={onAppearance} />}
              {tab === "stats" && <StatsPanel />}
            </div>
          </main>

          <aside aria-label="Vista previa" className="hidden h-[calc(100vh-5.5rem)] items-center justify-center lg:flex">
            <ProfilePreview profile={profile} links={items} className="w-[min(100%,430px,calc((100vh_-_7rem)_*_0.46))]" />
          </aside>
        </div>
      </div>

      <button type="button" onClick={() => setPreviewOpen(true)} className="fixed bottom-16 right-3 z-30 inline-flex items-center gap-1.5 rounded-full bg-brand-gradient px-3.5 py-2.5 text-[13px] font-semibold text-ink shadow-lg lg:hidden">
        <Eye size={18} aria-hidden="true" /> Vista previa
      </button>
      {previewOpen && (
        <div role="dialog" aria-modal="true" aria-label="Vista previa" className="fixed inset-0 z-40 flex items-center justify-center bg-ink/70 p-4 lg:hidden">
          <button type="button" aria-label="Cerrar vista previa" onClick={() => setPreviewOpen(false)} className="absolute right-4 top-4 rounded-full bg-white p-2">
            <X size={20} />
          </button>
          <ProfilePreview profile={profile} links={items} className="w-[min(88vw,calc((100vh_-_6rem)_*_0.46))]" />
        </div>
      )}
    </div>
  );
}
