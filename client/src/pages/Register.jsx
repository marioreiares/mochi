import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { register } from "../services/api";
import { useAuth } from "../context/useAuth";
import AuthLayout from "../components/AuthLayout";
import PageTitle from "../components/PageTitle";
import { Eye, EyeOff } from "lucide-react";

export default function Register() {
  return (
    <>
      <PageTitle title="Crear cuenta" />
      <RegisterContent />
    </>
  );
}

function RegisterContent() {
  const [name, setName] = useState("");
  const [searchParams] = useSearchParams();
  const [username, setUsername] = useState(
    () => searchParams.get("username") || "",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const { login: saveLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { data } = await register({ name, username, email, password });
      saveLogin(data.token, data.username);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Error al registrar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Crea tu espacio en internet."
      description="Reúne todo lo que haces en un perfil fácil de compartir."
      footer={
        <p className="text-center text-sm text-slate-500">
          ¿Ya tienes una cuenta?{" "}
          <Link
            to="/login"
            className="font-semibold text-brand-800 hover:underline"
          >
            Inicia sesión
          </Link>
        </p>
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="name"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Nombre
          </label>

          <input
            id="name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Tu nombre"
            required
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-200"
          />
        </div>

        <div>
          <label
            htmlFor="username"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Elige tu nombre de usuario
          </label>

          <div className="flex overflow-hidden rounded-xl border border-slate-200 transition focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-200">
            <span className="flex items-center bg-brand-50 px-3 text-sm font-medium text-brand-700">
              @
            </span>

            <input
              id="username"
              name="username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="nombre-de-usuario"
              required
              className="min-w-0 flex-1 px-3 py-3 text-sm outline-none"
            />
          </div>

          <p className="mt-2 text-xs text-slate-400">
            Tu perfil será mochi/{username || "nombre-de-usuario"}
          </p>
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Email
          </label>

          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="tu@email.com"
            required
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-200"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Contraseña
          </label>

          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Mínimo 8 caracteres"
              required
              className="w-full rounded-xl border border-slate-200 py-3 pl-4 pr-12 text-sm outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-200"
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-slate-500 hover:text-slate-700"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div className="space-y-3 text-sm text-slate-600">
          <div className="flex items-start gap-3">
            <input
              id="terms-consent"
              name="termsConsent"
              type="checkbox"
              required
              className="mt-0.5 size-4 shrink-0 accent-brand-600"
            />
            <label htmlFor="terms-consent" className="leading-5">
              Acepto los{" "}
              <Link to="/legal#terms" className="font-medium text-brand-800 hover:underline">
                Términos de uso
              </Link>.
            </label>
          </div>
          <p className="pl-7">
            Consulta también el{" "}
            <Link to="/legal#legal-notice" className="font-medium text-brand-800 hover:underline">
              Aviso legal
            </Link>, la{" "}
            <Link to="/legal#privacy" className="font-medium text-brand-800 hover:underline">
              Política de privacidad
            </Link>{" "}
            y la{" "}
            <Link to="/legal#cookies" className="font-medium text-brand-800 hover:underline">
              Política de cookies
            </Link>.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-brand-500 py-3 text-sm font-semibold text-ink shadow-lg shadow-brand-500/20 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {loading ? "Creando tu perfil..." : "Crear mi perfil gratis"}
        </button>
      </form>
    </AuthLayout>
  );
}
