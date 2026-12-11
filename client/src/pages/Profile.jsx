import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { clickLink, getProfile } from "../services/api";
import PageTitle from "../components/PageTitle";
import ProfileView from "../components/ProfileView";
import { withDefaults } from "../utils/appearance";
import { shareProfile } from "../utils/share";
import MochiMark from "../components/MochiMark";

export default function Profile() {
  const { username } = useParams();

  const [user, setUser] = useState(null);
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [reservedRoute, setReservedRoute] = useState(false);
  const [error, setError] = useState("");

  const profileTitle = user ? `@${user.username}` : "Perfil";

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      setNotFound(false);
      setReservedRoute(false);
      setError("");

      try {
        const { data } = await getProfile(username);

        setUser(data.user);
        setLinks(data.links);
      } catch (err) {
        if (err.response?.data?.code === 'USER-NOT-FOUND') {
          setNotFound(true);
        } else if (err.response?.data?.code === 'ROUTE-RESERVED') {
          setReservedRoute(true);
        } else {
          setError(err.response?.data?.message || "No se pudo cargar el perfil.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [username]);

  const handleLinkClick = (id) => {
    clickLink(id).catch(() => undefined); // Ignorar errores al registrar el click
  };

  if (loading) {
    return (
      <>
        <PageTitle title={profileTitle} />
        <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
          <p className="text-sm text-slate-500">Cargando perfil...</p>
        </main>
      </>
    );
  }

  if (notFound) {
    return (
      <>
        <PageTitle title="Usuario no encontrado" />
        <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
          <div className="max-w-sm text-center">
            <MochiMark size={56} className="mx-auto text-brand-800" />
            <h1 className="mt-4 text-2xl font-bold text-slate-900">
              Usuario no encontrado
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              El perfil @{username} no existe o ya no está disponible.
            </p>
          </div>
        </main>
      </>
    );
  }

  if (reservedRoute) {
    return (
      <>
        <PageTitle title="Ruta reservada" />
        <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
          <div className="max-w-sm text-center">
            <MochiMark size={56} className="mx-auto text-brand-800" />
            <h1 className="mt-4 text-2xl font-bold text-slate-900">
              Ruta reservada
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              La ruta {username} no está disponible.
            </p>
          </div>
        </main>
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageTitle title="Error al cargar el perfil" />
        <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        </main>
      </>
    );
  }

  // Fuera de la columna, el fondo del perfil oscurecido (como Linktree en escritorio)
  const outer = { background: `linear-gradient(rgb(0 0 0 / 0.65), rgb(0 0 0 / 0.65)), ${withDefaults(user.appearance).background.color}` };

  return (
    <>
      <PageTitle title={profileTitle} />
      <main className="min-h-dvh" style={outer}>
        <div className="mx-auto flex min-h-dvh w-full flex-col md:max-w-[480px]">
          <ProfileView
            profile={user}
            items={links}
            onLinkClick={handleLinkClick}
            onShare={() => shareProfile(user)}
            ctaHref="/register"
            emptyText="Este perfil todavía no tiene enlaces."
          />
        </div>
      </main>
    </>
  );
}
