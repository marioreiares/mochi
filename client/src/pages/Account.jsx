import { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  getMe,
  updateProfile,
  updatePassword,
  updateEmail,
  startAccountDeletion,
  getAccountDeletionStatus,
  processAccountDeletion,
} from "../services/api";
import { useAuth } from "../context/useAuth";
import PageTitle from "../components/PageTitle";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import MochiLogo from "../components/MochiLogo";

export default function Account() {
  return (
    <>
      <PageTitle title="Mi cuenta" />
      <AccountContent />
    </>
  );
}

function AccountContent() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
  });
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [emailForm, setEmailForm] = useState({
    newEmail: "",
  });

  const [profileForm, setProfileForm] = useState({
    name: "",
    username: "",
    bio: "",
    avatar: "",
  });

  const [deletionPassword, setDeletionPassword] = useState("");
  const [deletionConfirmed, setDeletionConfirmed] = useState(false);
  const [deletionStep, setDeletionStep] = useState("idle");
  const [deletionProgress, setDeletionProgress] = useState({
    deletedLinks: 0,
    deletedSeparators: 0,
    totalLinks: 0,
    totalSeparators: 0,
  });
  const deletionLoopRef = useRef(false);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const [{ data: userData }] = await Promise.all([getMe()]);
        setUserData(userData);
        setProfileForm({
          name: userData.name || "",
          username: userData.username || "",
          bio: userData.bio || "",
          avatar: userData.avatar || "",
        });
      } catch (err) {
        console.error("Error loading user data:", err);
      }
    };

    loadUserData();
  }, []);

  useEffect(() => {
    let cancelled = false;

    const restoreDeletion = async () => {
      try {
        const { data: status } = await getAccountDeletionStatus();

        if (cancelled) return;

        if (status.status === "processing") {
          setDeletionProgress(status);
          setDeletionStep("processing");
        } else if (status.status === "failed") {
          setDeletionProgress(status);
          setDeletionStep("failed");
        }
      } catch (error) {
        if (!cancelled && error.response?.status !== 404) {
          console.error("No se pudo recuperar la eliminación de cuenta:", error);
        }
      }
    };

    restoreDeletion();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (deletionStep !== "processing" || deletionLoopRef.current) return;

    let cancelled = false;
    deletionLoopRef.current = true;

    const continueDeletion = async () => {
      try {
        const { data: status } = await processAccountDeletion();

        if (cancelled) return;

        setDeletionProgress(status);

        if (status.status === "completed") {
          logout();
          navigate("/");
          deletionLoopRef.current = false;
          return;
        }

        await new Promise((resolve) => setTimeout(resolve, 700));
        if (!cancelled) continueDeletion();
      } catch (err) {
        if (!cancelled) {
          setDeletionStep("failed");
          setError(
            err.response?.data?.message || "No se pudo eliminar la cuenta. Inténtalo de nuevo.",
          );
          deletionLoopRef.current = false;
        }
      }
    };

    continueDeletion();

    return () => {
      cancelled = true;
    };
  }, [deletionStep, logout, navigate]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleMenuClick = () => {
    setMenuOpen(!menuOpen);
  };

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfileForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handlePasswordChange = async () => {
    setSaving(true);
    setMessage("");
    setError("");

    try {
      await updatePassword(passwordForm);

      setPasswordForm({
        oldPassword: "",
        newPassword: "",
      });

      setMessage("Contraseña actualizada correctamente.");
    } catch (err) {
      setError(
        err.response?.data?.message || "No se pudo actualizar la contraseña.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEmailChange = async () => {
    setSaving(true);
    setMessage("");
    setError("");

    try {
      await updateEmail(emailForm);

      setEmailForm({
        newEmail: "",
      });

      setMessage("Correo electrónico actualizado correctamente.");
      setUserData((current) => ({ ...current, email: emailForm.newEmail }));
    } catch (err) {
      setError(
        err.response?.data?.message || "No se pudo actualizar el correo electrónico.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      await updateProfile(profileForm);

      setUserData((current) => ({
        ...current,
        ...profileForm,
      }));

      setMessage("Perfil actualizado correctamente.");
    } catch (err) {
      setError(
        err.response?.data?.message || "No se pudo actualizar el perfil.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAccountDeletion = async () => {
    if (!deletionConfirmed || !deletionPassword) {
      setError("Introduce tu contraseña y confirma la eliminación.");
      return;
    }

    setSaving(true);
    setError("");
    setDeletionStep("starting");

    try {
      const { data: initialStatus } = await startAccountDeletion(deletionPassword);
      setDeletionProgress(initialStatus);
      setDeletionStep("processing");

      const { data: status } = await processAccountDeletion();
      setDeletionProgress(status);
      deletionLoopRef.current = false;

      if (status.status === "completed") {
        logout();
        navigate("/");
      }
    } catch (err) {
      setDeletionStep("failed");
      setError(
        err.response?.data?.message || "No se pudo eliminar la cuenta. Inténtalo de nuevo.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCheckDeletionStatus = async () => {
    setSaving(true);
    setError("");

    try {
      const { data: status } = await getAccountDeletionStatus();
      setDeletionProgress(status);
      setDeletionStep(status.status === "failed" ? "failed" : "processing");
    } catch (err) {
      setError(
        err.response?.data?.message || "No se pudo consultar el progreso de la cuenta.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link
            to="/"
            className="rounded-lg outline-none focus:ring-2 focus:ring-brand-1000"
          >
            <p className="text-xl text-brand-800"><MochiLogo /></p>

            <p className="text-sm text-slate-500">
              Gestiona los enlaces de tu perfil
            </p>
          </Link>
          <div className="flex items-center gap-3 relative">
            <button
              type="button"
              onClick={handleMenuClick}
              className="flex  flex-row items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:cursor-pointer"
            >
              {userData?.avatar ? (
                <img
                  src={userData?.avatar}
                  alt="avatar"
                  className="h-10 w-10 rounded-full"
                />
              ) : (
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-xl text-ink">
                  {user?.username?.charAt(0).toUpperCase()}
                </div>
              )}
            </button>

            <div
              ref={menuRef}
              className={`absolute top-0 right-0 mt-2 rounded-lg border border-slate-200 bg-white p-3 shadow-lg transition-all duration-200 
              ${
                menuOpen
                  ? "opacity-100 scale-100"
                  : "opacity-0 scale-95 pointer-events-none"
              }`}
            >
              <div
                className={`flex flex-col gap-3 w-60 transition-all duration-200 ${menuOpen ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"}`}
              >
                <div className="flex flex-row items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-slate-600">
                  <div className="flex flex-col items-start">
                    <p className="text-sm text-slate-500">{userData?.name}</p>
                    <p className="text-xs text-slate-400">{userData?.email}</p>
                  </div>

                  {userData?.avatar ? (
                    <img
                      src={userData?.avatar}
                      alt="avatar"
                      className="h-10 w-10 rounded-full"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-xl text-ink">
                      {user?.username?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <hr className="border-slate-200" />
                <Link
                  to="/account"
                  onClick={() => setMenuOpen(false)}
                  className={`flex flex-row items-center gap-2 text-left rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:cursor-pointer transition-all duration-400 ${menuOpen ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"}`}
                >
                  <svg
                    width="20px"
                    height="20px"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    color="#45556c"
                  >
                    <path
                      d="M5 20V19C5 15.134 8.13401 12 12 12V12C15.866 12 19 15.134 19 19V20"
                      stroke="#45556c"
                      stroke-width="2.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    ></path>
                    <path
                      d="M12 12C14.2091 12 16 10.2091 16 8C16 5.79086 14.2091 4 12 4C9.79086 4 8 5.79086 8 8C8 10.2091 9.79086 12 12 12Z"
                      stroke="#45556c"
                      stroke-width="2.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    ></path>
                  </svg>
                  Ajustes de cuenta
                </Link>
                <Link
                  to="/help"
                  onClick={() => setMenuOpen(false)}
                  className={`flex flex-row items-center gap-2 text-left rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:cursor-pointer transition-all duration-600 ${menuOpen ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"}`}
                >
                  <svg
                    width="20px"
                    height="20px"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    color="#45556c"
                  >
                    <path
                      d="M9 9C9 5.49997 14.5 5.5 14.5 9C14.5 11.5 12 10.9999 12 13.9999"
                      stroke="#45556c"
                      stroke-width="2.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    ></path>
                    <path
                      d="M12 18.01L12.01 17.9989"
                      stroke="#45556c"
                      stroke-width="2.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    ></path>
                    <path
                      d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z"
                      stroke="#45556c"
                      stroke-width="2.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    ></path>
                  </svg>
                  Centro de ayuda
                </Link>
                <button
                  onClick={handleLogout}
                  className={`flex flex-row items-center gap-2 text-left rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:cursor-pointer transition-all duration-800 ${menuOpen ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"}`}
                >
                  <svg
                    width="20px"
                    height="20px"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    color="#45556c"
                  >
                    <path
                      d="M12 12H19M19 12L16 15M19 12L16 9"
                      stroke="#45556c"
                      stroke-width="2.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    ></path>
                    <path
                      d="M19 6V5C19 3.89543 18.1046 3 17 3H7C5.89543 3 5 3.89543 5 5V19C5 20.1046 5.89543 21 7 21H17C18.1046 21 19 20.1046 19 19V18"
                      stroke="#45556c"
                      stroke-width="2.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    ></path>
                  </svg>
                  Cerrar sesión
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>
      <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <p className="text-sm font-medium text-brand-800">
            AJUSTES DE CUENTA
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Configuración de cuenta
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Gestiona tu nombre de usuario, correo, contraseña y cuenta.
          </p>
        </div>

        {message && (
          <div className="mb-6 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleProfileSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
        >
          <h2 className="text-lg font-semibold text-slate-900">Nombre de usuario</h2>

          <p className="mt-1 text-sm text-slate-500">
            Es la dirección de tu página. El nombre, la foto y la biografía se editan en{" "}
            <Link to="/dashboard" className="font-medium text-brand-800 hover:underline">
              Encabezado
            </Link>
            .
          </p>

          <div className="mt-6">
            <div>
              <label
                htmlFor="username"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Nombre de usuario
              </label>

              <div className="flex overflow-hidden rounded-xl border border-slate-200 focus-within:ring-2 focus-within:ring-brand-1000">
                <span className="bg-slate-50 px-3 py-2.5 text-sm text-slate-400">
                  @
                </span>

                <input
                  id="username"
                  name="username"
                  type="text"
                  value={profileForm.username}
                  onChange={handleProfileChange}
                  placeholder="nombre-de-usuario"
                  required
                  className="min-w-0 flex-1 px-3 py-2.5 text-sm outline-none"
                />
              </div>

              <p className="mt-2 text-xs text-slate-400">
                Tu perfil será: /{profileForm.username || "nombre-de-usuario"}
              </p>
            </div>
          </div>

          <div className="mt-7 flex justify-end border-t border-slate-100 pt-5">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-medium text-ink transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 hover:cursor-pointer"
            >
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-lg font-semibold text-slate-900">
            Correo electrónico
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Tu correo actual es {userData?.email}.
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Nuevo correo electrónico
              </label>

              <input
                type="email"
                value={emailForm.newEmail}
                onChange={(event) =>
                  setEmailForm((current) => ({
                    ...current,
                    newEmail: event.target.value,
                  }))
                }
                placeholder="nuevo@email.com"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-400"
              />
            </div>

            <button
              type="button"
              onClick={handleEmailChange}
              className="rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-medium text-ink transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 hover:cursor-pointer"
            >
              Cambiar correo
            </button>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-lg font-semibold text-slate-900">Contraseña</h2>

          <p className="mt-1 text-sm text-slate-500">
            Protege tu cuenta con una contraseña única y segura.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="relative">
              <input
                type={showOldPassword ? "text" : "password"}
                value={passwordForm.oldPassword}
                onChange={(event) =>
                  setPasswordForm((current) => ({
                    ...current,
                    oldPassword: event.target.value,
                  }))
                }
                placeholder="Contraseña actual"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-3 pr-10 text-sm text-slate-400"
              />
              <button
                type="button"
                onClick={() => setShowOldPassword((visible) => !visible)}
                aria-label={showOldPassword ? "Ocultar contraseña actual" : "Mostrar contraseña actual"}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-500 hover:text-slate-700"
              >
                {showOldPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                value={passwordForm.newPassword}
                onChange={(event) =>
                  setPasswordForm((current) => ({
                    ...current,
                    newPassword: event.target.value,
                  }))
                }
                placeholder="Nueva contraseña"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-3 pr-10 text-sm text-slate-400"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((visible) => !visible)}
                aria-label={showNewPassword ? "Ocultar nueva contraseña" : "Mostrar nueva contraseña"}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-500 hover:text-slate-700"
              >
                {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="mt-1 flex justify-end pt-5">
            <button
              type="button"
              onClick={handlePasswordChange}
              className="rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-medium text-ink transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 hover:cursor-pointer"
            >
              Actualizar contraseña
            </button>
          </div>
        </section>

        <section className="mt-6 overflow-hidden rounded-2xl border border-red-200 bg-white shadow-sm">
          <div className="border-b border-red-100 bg-red-50 p-5 sm:p-7">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <Trash2 size={21} />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-red-900">
                  Eliminar cuenta permanentemente
                </h2>
                <p className="mt-1 text-sm leading-6 text-red-700">
                  Esta acción elimina tu perfil, enlaces, separadores, contraseña,
                  correo y sesión. No se puede deshacer después.
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-7">
            {deletionStep === "idle" && (
              <div className="space-y-5">
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={deletionConfirmed}
                    onChange={(event) => setDeletionConfirmed(event.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-red-600 focus:ring-red-500"
                  />
                  <span>
                    Entiendo que el proceso borrará toda la información de mi
                    cuenta y que no podrá recuperarse.
                  </span>
                </label>

                <div>
                  <label
                    htmlFor="deletion-password"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Contraseña actual
                  </label>
                  <input
                    id="deletion-password"
                    type="password"
                    value={deletionPassword}
                    onChange={(event) => setDeletionPassword(event.target.value)}
                    autoComplete="current-password"
                    placeholder="Introduce tu contraseña para confirmar"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAccountDeletion}
                  disabled={!deletionConfirmed || saving}
                  className="w-full rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto cursor-pointer"
                >
                  {saving ? "Iniciando eliminación..." : "Eliminar mi cuenta"}
                </button>
              </div>
            )}

            {(deletionStep === "starting" || deletionStep === "processing") && (
              <div className="space-y-5">
                <div>
                  <div className="flex items-center justify-between text-sm font-medium text-slate-700">
                    <span>Eliminación progresiva</span>
                    <span>
                      {deletionProgress.deletedLinks + deletionProgress.deletedSeparators}
                      /
                      {deletionProgress.totalLinks + deletionProgress.totalSeparators}
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-red-500 transition-all duration-500"
                      style={{
                        width: `${
                          (deletionProgress.deletedLinks + deletionProgress.deletedSeparators)
                            / Math.max(
                              deletionProgress.totalLinks + deletionProgress.totalSeparators,
                              1,
                            )
                            * 100
                        }%`,
                      }}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-wide text-slate-500">Enlaces</p>
                    <p className="mt-1 text-xl font-bold text-slate-900">
                      {deletionProgress.deletedLinks} / {deletionProgress.totalLinks}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-wide text-slate-500">Separadores</p>
                    <p className="mt-1 text-xl font-bold text-slate-900">
                      {deletionProgress.deletedSeparators} / {deletionProgress.totalSeparators}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-500">
                  Los datos se borran en bloques de 50 elementos para evitar
                  saturar la API. Tu sesión se conservará mientras termina.
                </p>
              </div>
            )}

            {deletionStep === "failed" && (
              <div className="space-y-4">
                <div className="rounded-xl bg-red-50 p-4 text-sm leading-6 text-red-700">
                  {error}
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleCheckDeletionStatus}
                    disabled={saving}
                    className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                  >
                    Consultar estado
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletionStep("idle")}
                    className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 cursor-pointer"
                  >
                    Volver a intentar
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
