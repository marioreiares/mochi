import { useRef, useState } from "react";
import { Heart } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import ProfilePreview from "../components/ProfilePreview";
import PageTitle from "../components/PageTitle";
import { SocialTile } from "../components/SocialIcon";
import { CountUp, GrowBar, Reveal } from "../components/landing/Motion";
import { useInView } from "../components/landing/useInView";
import { demoImages, demoProfile } from "../constants/demoProfile";
import MochiLogo from "../components/MochiLogo";

const focus =
  "outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper";

const steps = [
  {
    title: "Reserva tu nombre",
    text: "Elige tu username y consigue una URL propia: mochiapp.es/tu-nombre.",
  },
  {
    title: "Monta tu perfil",
    text: "Añade enlaces, agrúpalos en colecciones y ajusta el diseño. Ves el resultado en vivo, sin pulsar guardar.",
  },
  {
    title: "Compártelo y mide",
    text: "Pon tu URL en tu bio y mira qué enlaces reciben más clics.",
  },
];

const palettes = [
  ["#43e660", "#1fd1a5"],
  ["#b6f542", "#43e660"],
  ["#b843e6", "#f5b342"],
  ["#0b1f10", "#2fc94c"],
];

const networks = [
  { name: "Instagram", platform: "instagram" },
  { name: "YouTube", platform: "youtube" },
  { name: "GitHub", platform: "github" },
  { name: "Spotify", platform: "spotify" },
  { name: "TikTok", platform: "tiktok" },
  { name: "LinkedIn", platform: "linkedin" },
];

const bars = [
  ["Mi portfolio", 100, 1284],
  ["Nébula Studio", 62, 796],
  ["Instagram", 41, 528],
  ["Newsletter", 18, 231],
];

// Fila del ranking de clics: la barra se llena y el número sube al entrar en pantalla
function BarRow({ label, percent, value, delay }) {
  const [ref, inView] = useInView();
  return (
    <li ref={ref}>
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-semibold text-brand-300"><CountUp to={value} active={inView} /></span>
      </div>
      <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
        <GrowBar percent={percent} active={inView} delay={delay} />
      </div>
    </li>
  );
}

export default function Home() {
  return (
    <>
      <PageTitle title="Tu espacio en internet" />
      <HomeContent />
    </>
  );
}

/* Mini maqueta de cada vista de colección con contenido de ejemplo */
const card = "group rounded-xl bg-white p-2 text-ink shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg";
const label = "mt-1.5 truncate text-xs font-semibold";
const zoom = "transition duration-300 group-hover:scale-105";

// Imagen de ejemplo que se amplía un poco al pasar el ratón por la tarjeta
function Pic({ src, className }) {
  return (
    <span className={`block overflow-hidden rounded-lg ${className}`}>
      <img src={src} alt="" draggable={false} className={`h-full w-full object-cover ${zoom}`} />
    </span>
  );
}

function ViewList() {
  const rows = [
    { title: "Instagram", platform: "instagram" },
    { title: "Mi último vídeo", platform: "youtube" },
    { title: "Playlist para programar", platform: "spotify" },
  ];
  return (
    <div className="space-y-2">
      {rows.map((r) => (
        <div key={r.title} className={`${card} flex items-center gap-2`}>
          <span className={`block ${zoom}`}><SocialTile platform={r.platform} size={28} /></span>
          <span className="truncate text-sm font-semibold">{r.title}</span>
        </div>
      ))}
    </div>
  );
}

function ViewGrid() {
  const cards = [
    ["Mi portfolio", demoImages.portfolio],
    ["Nébula Studio", demoImages.project],
    ["Mi último vídeo", demoImages.video],
    ["Playlist", demoImages.playlist],
  ];
  return (
    <div className="grid grid-cols-2 gap-2">
      {cards.map(([title, image]) => (
        <div key={title} className={card}>
          <Pic src={image} className="aspect-square w-full" />
          <p className={label}>{title}</p>
        </div>
      ))}
    </div>
  );
}

// Carrusel real: se desliza con el dedo, la rueda/trackpad o arrastrando con el ratón
function ViewCarousel() {
  const ref = useRef(null);
  const drag = useRef(null);
  const cards = [
    ["Mi portfolio", demoImages.portfolio],
    ["Nébula Studio", demoImages.project],
    ["Mi último vídeo", demoImages.video],
    ["Playlist", demoImages.playlist],
    ["Instagram", demoImages.banner],
  ];
  const onDown = (e) => {
    if (e.pointerType !== "mouse") return;
    drag.current = { x: e.clientX, left: ref.current.scrollLeft };
    ref.current.style.scrollSnapType = "none";
  };
  const onMove = (e) => {
    if (drag.current) ref.current.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
  };
  const onUp = () => {
    drag.current = null;
    if (ref.current) ref.current.style.scrollSnapType = "";
  };
  return (
    <div
      ref={ref}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerLeave={onUp}
      className="preview-scroll -mr-6 flex cursor-grab touch-pan-x select-none snap-x snap-mandatory gap-2 overflow-x-auto pb-2 pr-6 active:cursor-grabbing"
    >
      {cards.map(([title, image]) => (
        <div key={title} className={`w-32 shrink-0 snap-start ${card}`}>
          <Pic src={image} className="h-28 w-full" />
          <p className={label}>{title}</p>
        </div>
      ))}
    </div>
  );
}

function ViewShowcase() {
  return (
    <div className="space-y-2">
      <div className={card}>
        <Pic src={demoImages.video} className="aspect-video w-full" />
        <p className={label}>Mi último vídeo</p>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[demoImages.portfolio, demoImages.project, demoImages.playlist].map((image) => (
          <div key={image} className={`${card} !p-1`}>
            <Pic src={image} className="aspect-square w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

function HomeContent() {
  const [username, setUsername] = useState("");
  const navigate = useNavigate();

  const handleClaimUsername = (event) => {
    event.preventDefault();

    const cleanUsername = username.trim().replace(/^@/, "");

    if (!cleanUsername) return;

    navigate(`/register?username=${encodeURIComponent(cleanUsername)}`);
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-paper text-ink">
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Link
          to="/"
          className={`rounded-lg font-display text-2xl font-extrabold tracking-tight ${focus}`}
        >
          <MochiLogo />
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/login"
            className={`rounded-xl px-3 py-2 text-sm font-medium text-ink/70 transition-colors hover:bg-white hover:text-ink ${focus}`}
          >
            Iniciar sesión
          </Link>

          <Link
            to="/register"
            className={`rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-900 ${focus}`}
          >
            Crear perfil
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative">
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-24 -z-10 h-[420px] w-[420px] rounded-full bg-brand-gradient opacity-30 blur-3xl sm:h-[560px] sm:w-[560px]"
        />
        <div
          aria-hidden="true"
          className="absolute -left-32 top-80 -z-10 h-72 w-72 rounded-full bg-lime opacity-20 blur-3xl"
        />

        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-8 sm:px-6 sm:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:pb-28">
          <Reveal className="max-w-2xl">
            <h1 className="font-display text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">
              Todo lo que haces, en un enlace que es tuyo.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-ink/70 sm:text-lg">
              Crea un perfil público con tus enlaces, ordénalos en colecciones y
              dale tu estilo. Sin suscripciones y sin tarjeta.
            </p>

            <form
              onSubmit={handleClaimUsername}
              className="mt-8 max-w-xl rounded-3xl border border-ink/10 bg-white p-3 shadow-xl shadow-brand-900/10"
            >
              <label
                htmlFor="home-username"
                className="mb-2 block px-1 text-sm font-semibold"
              >
                Reclama tu perfil gratuito
              </label>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="flex min-w-0 flex-1 overflow-hidden rounded-2xl bg-paper ring-1 ring-ink/10 focus-within:ring-2 focus-within:ring-ink">
                  <span className="flex items-center pl-4 text-sm font-medium text-ink/60">
                    mochiapp.es/
                  </span>

                  <input
                    id="home-username"
                    type="text"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="tu-username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    className="min-w-0 flex-1 bg-transparent px-1 py-3.5 pr-3 text-sm outline-none placeholder:text-ink/40"
                  />
                </div>

                <button
                  type="submit"
                  className={`rounded-2xl bg-ink px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:cursor-pointer hover:bg-brand-900 ${focus}`}
                >
                  Crear perfil gratis
                </button>
              </div>
            </form>

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink/70">
              <span>Sin tarjeta</span>
              <span>Listo en unos minutos</span>
              <a
                href="#como-funciona"
                className={`rounded font-semibold text-brand-800 hover:underline ${focus}`}
              >
                Ver cómo funciona
              </a>
            </div>
          </Reveal>

          <div className="relative mx-auto w-full max-w-[340px] lg:max-w-none">
            <div
              aria-hidden="true"
              className="absolute inset-x-6 bottom-0 top-10 -z-10 rotate-3 rounded-[3rem] bg-brand-glow"
            />
            <div className="animate-float-soft motion-reduce:animate-none">
              <ProfilePreview
                profile={demoProfile}
                links={demoProfile.links}
                className="mx-auto w-[280px] sm:w-[320px]"
              />
            </div>

            <div className="absolute -left-1 bottom-16 hidden w-44 animate-float-soft-slow rounded-2xl bg-white p-4 shadow-xl shadow-brand-900/15 motion-reduce:animate-none sm:block lg:-left-6">
              <p className="text-xs font-medium text-ink/60">Clics esta semana</p>
              <p className="font-display text-3xl font-extrabold"><CountUp to={2839} active /></p>
              <div className="mt-2 flex items-end gap-1" aria-hidden="true">
                {["h-3", "h-6", "h-4", "h-9", "h-7"].map((h, i) => (
                  <span
                    key={i}
                    className={`w-full rounded-t ${h} ${i === 3 ? "bg-brand-gradient" : "bg-brand-200"}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Colecciones: sección protagonista */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="max-w-2xl">
          <h2 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Agrupa tus enlaces en colecciones.
          </h2>
          <p className="mt-4 text-base leading-7 text-ink/70 sm:text-lg">
            Una colección es una carpeta dentro de tu perfil: tus proyectos, tu
            tienda, tus vídeos. Elige cómo se muestra cada una.
          </p>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-6">
          <Reveal as="article" delay={0} className="rounded-[2rem] bg-ink p-6 text-white md:col-span-3 md:row-span-1">
            <h3 className="font-display text-2xl font-bold">Lista</h3>
            <p className="mt-1 text-sm text-white/70">
              Clara y directa, ideal para pocos enlaces importantes.
            </p>
            <div className="mt-6 rounded-2xl bg-brand-50 p-3">
              <ViewList />
            </div>
          </Reveal>

          <Reveal as="article" delay={120} className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-ink/5 md:col-span-3">
            <h3 className="font-display text-2xl font-bold">Cuadrícula</h3>
            <p className="mt-1 text-sm text-ink/70">
              Tarjetas con imagen para tienda, proyectos o recomendaciones.
            </p>
            <div className="mt-6 rounded-2xl bg-paper p-3">
              <ViewGrid />
            </div>
          </Reveal>

          <Reveal as="article" delay={0} className="overflow-hidden rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-ink/5 md:col-span-2">
            <h3 className="font-display text-xl font-bold">Carrusel</h3>
            <p className="mt-1 text-sm text-ink/70">
              Desliza para ver más sin alargar tu perfil.
            </p>
            <div className="mt-6 rounded-2xl bg-paper p-3">
              <ViewCarousel />
            </div>
          </Reveal>

          <Reveal as="article" delay={120} className="rounded-[2rem] bg-brand-gradient p-6 text-ink md:col-span-4">
            <h3 className="font-display text-xl font-bold">Vitrina</h3>
            <p className="mt-1 max-w-md text-sm text-ink/80">
              Un elemento destacado en grande y el resto debajo. Para lo que
              quieres que nadie se pierda.
            </p>
            <div className="mt-6 max-w-md rounded-2xl bg-white/60 p-3">
              <ViewShowcase />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Personalización */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2">
          <Reveal>
            <h2 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              Que se parezca a ti, no a una plantilla.
            </h2>
            <p className="mt-4 text-base leading-7 text-ink/70 sm:text-lg">
              Cambia el fondo, la forma de los botones, las fuentes y los
              colores. Elige el encabezado que prefieras: clásico, hero, banner
              o con forma.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-ink/80 sm:text-base">
              <li className="flex gap-3">
                <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-500" />
                Los cambios se guardan solos mientras editas.
              </li>
              <li className="flex gap-3">
                <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-500" />
                Vista previa en tiempo real del perfil público.
              </li>
            </ul>
          </Reveal>

          <Reveal delay={150} className="rounded-[2rem] bg-paper p-5 sm:p-8">
            <div className="grid grid-cols-4 gap-3" aria-hidden="true">
              {palettes.map(([a, b]) => (
                <span
                  key={a}
                  className="aspect-square rounded-2xl shadow-sm ring-1 ring-ink/10"
                  style={{ backgroundImage: `linear-gradient(135deg, ${a}, ${b})` }}
                />
              ))}
            </div>

            <div className="mt-5 space-y-3" aria-hidden="true">
              <span className="block rounded-full bg-ink px-5 py-3 text-center font-display text-sm font-bold text-white">
                Botón redondeado
              </span>
              <span className="block rounded-xl bg-white px-5 py-3 text-center text-sm font-semibold ring-1 ring-ink/15">
                Botón con borde
              </span>
              <span className="block rounded-none bg-brand-500 px-5 py-3 text-center text-sm font-semibold text-ink">
                Botón recto
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Redes y clics */}
      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-16 sm:px-6 sm:py-24 md:grid-cols-2">
        <Reveal as="article" delay={0} className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-ink/5 sm:p-8">
          <h2 className="font-display text-3xl font-extrabold tracking-tight">
            Tus redes, con su logo oficial.
          </h2>
          <p className="mt-3 text-sm leading-6 text-ink/70 sm:text-base">
            Pega el enlace y Mochi reconoce la red y pone el icono por ti.
          </p>
          <ul className="mt-6 grid grid-cols-3 gap-3">
            {networks.map((n) => (
              <li key={n.name} className="flex flex-col items-center gap-2 rounded-2xl bg-paper p-3">
                <SocialTile platform={n.platform} size={40} />
                <span className="text-xs font-medium">{n.name}</span>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal as="article" delay={120} className="rounded-[2rem] bg-ink p-6 text-white sm:p-8">
          <h2 className="font-display text-3xl font-extrabold tracking-tight">
            Descubre qué se pulsa de verdad.
          </h2>
          <p className="mt-3 text-sm leading-6 text-white/70 sm:text-base">
            Cada enlace cuenta sus clics. Deja arriba lo que funciona y quita
            lo que no.
          </p>
          <ul className="mt-6 space-y-4">
            {bars.map(([label, percent, value], i) => (
              <BarRow key={label} label={label} percent={percent} value={value} delay={i * 120} />
            ))}
          </ul>
        </Reveal>
      </section>

      {/* Cómo funciona */}
      <section id="como-funciona" className="mx-auto max-w-6xl scroll-mt-6 px-4 pb-16 sm:px-6 sm:pb-24">
        <h2 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          De cero a compartir en tres pasos.
        </h2>

        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map((step, i) => (
            <Reveal as="li" delay={i * 130} key={step.title} className="flex gap-4 md:block">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-gradient font-display text-xl font-extrabold text-ink">
                {i + 1}
              </span>
              <div className="md:mt-5">
                <h3 className="font-display text-xl font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink/70">{step.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* CTA */}
      <section className="px-4 pb-16 sm:px-6 sm:pb-24">
        <Reveal className="relative mx-auto max-w-5xl overflow-hidden rounded-[2.5rem] bg-brand-gradient px-6 py-14 text-center sm:px-12 sm:py-20">
          <div
            aria-hidden="true"
            className="absolute -bottom-20 -right-16 h-64 w-64 rounded-full bg-orchid/30 blur-3xl"
          />
          <h2 className="relative font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
            Tu perfil de Mochi te espera.
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-base leading-7 text-ink/80">
            Reúne todo lo que haces y compártelo desde una única URL.
          </p>
          <Link
            to="/register"
            className="relative mt-8 inline-flex rounded-2xl bg-ink px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
          >
            Crear mi perfil gratis
          </Link>
        </Reveal>
      </section>

      <footer className="border-t border-ink/10 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-7 text-sm text-ink/70 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-lg text-ink"><MochiLogo /></p>
            <p>Un lugar simple para compartir lo que importa.</p>
            <Link
              to="/login"
              className={`rounded font-medium transition-colors hover:text-brand-800 ${focus}`}
            >
              Iniciar sesión
            </Link>
          </div>

          <nav
            aria-label="Políticas legales"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs sm:justify-start"
          >
            {["Términos de uso", "Privacidad", "Cookies", "Aviso legal"].map((label) => (
              <Link
                key={label}
                to="/legal"
                className={`rounded transition-colors hover:text-brand-800 ${focus}`}
              >
                {label}
              </Link>
            ))}
            <Link to="/help" className={`rounded transition-colors hover:text-brand-800 ${focus}`}>
              Ayuda
            </Link>
          </nav>

          <p className="flex items-center justify-center gap-1.5 text-xs sm:justify-start">
            Desarrollado con <Heart size={14} className="fill-red-500 text-red-500" aria-label="amor" /> por{" "}
            <a href="https://github.com/marioreiares" target="_blank" rel="noopener noreferrer" className={`rounded font-medium text-ink transition-colors hover:text-brand-800 ${focus}`}>
              marioreiares
            </a>
          </p>
        </div>
      </footer>
    </main>
  );
}
