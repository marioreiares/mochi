import { Link } from "react-router-dom";
import ProfilePreview from "./ProfilePreview";
import { demoProfile } from "../constants/demoProfile";
import MochiLogo from "./MochiLogo";

export default function AuthLayout({ title, description, children, footer }) {
  return (
    <main className="min-h-screen bg-white">
      <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(420px,0.95fr)]">
        <section className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-16">
          <Link
            to="/"
            className="w-fit rounded-lg text-2xl font-bold text-brand-800 outline-none focus:ring-2 focus:ring-brand-1000"
          >
            <MochiLogo />
          </Link>

          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
            <div>
              <p className="text-sm font-semibold text-brand-800">
                TU ESPACIO EN INTERNET
              </p>

              <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                {title}
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                {description}
              </p>
            </div>

            <div className="mt-8">{children}</div>

            <div className="mt-7">{footer}</div>
          </div>

          <p className="text-xs text-slate-400">© {new Date().getFullYear()}</p>
        </section>

        <aside className="relative hidden overflow-hidden bg-ink lg:block">
          <div className="absolute -right-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-brand-gradient opacity-90 blur-[2px]" />
          <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-orchid/40 blur-3xl" />

          <div className="relative flex h-full items-center justify-center p-10">
            <div className="relative w-full max-w-[340px]">
              <div className="absolute -left-16 top-24 z-10 animate-float-slow rounded-2xl bg-white px-4 py-3 shadow-2xl shadow-ink/30 motion-reduce:animate-none">
                <p className="text-xs font-medium text-ink/55">Tu enlace personal</p>
                <p className="mt-0.5 text-sm font-bold text-ink">mochiapp.es/{demoProfile.username}</p>
              </div>

              <div className="animate-float motion-reduce:animate-none">
                <ProfilePreview profile={demoProfile} links={demoProfile.links} className="w-[340px]" />
              </div>

              <div className="absolute -bottom-4 -right-14 z-10 animate-float-slow rounded-2xl bg-white px-4 py-3 shadow-2xl shadow-ink/30 [animation-delay:-6s] motion-reduce:animate-none">
                <p className="text-xs font-medium text-ink/55">Clics esta semana</p>
                <p className="font-display text-2xl font-extrabold text-ink">2.839</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
