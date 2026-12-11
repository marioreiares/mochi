import { useEffect, useState } from "react";
import { getStats } from "../../services/api";
import { LinkThumb } from "../SocialIcon";
import Segmented from "./Segmented";

const PERIODS = [
  { value: "7", label: "7 días" },
  { value: "30", label: "30 días" },
];
const nf = new Intl.NumberFormat("es-ES");
const dayLabel = (date, days) =>
  new Intl.DateTimeFormat("es-ES", days === 7 ? { weekday: "short", timeZone: "UTC" } : { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

// Variación frente al periodo anterior (null si no hay base para comparar)
function Delta({ total, previous }) {
  if (!previous) return <p className="mt-1 text-xs text-ink/55">{total ? "Sin datos del periodo anterior" : "Aún sin clics"}</p>;
  const pct = Math.round(((total - previous) / previous) * 100);
  return (
    <p className={`mt-1 text-xs font-semibold ${pct >= 0 ? "text-brand-800" : "text-red-600"}`}>
      {pct >= 0 ? "+" : ""}{pct}% <span className="font-normal text-ink/55">vs. periodo anterior ({nf.format(previous)})</span>
    </p>
  );
}

export default function StatsPanel() {
  const [days, setDays] = useState("7");
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getStats(days)
      .then(({ data }) => !cancelled && (setStats(data), setError("")))
      .catch(() => !cancelled && setError("No se pudieron cargar las estadísticas."));
    return () => { cancelled = true; };
  }, [days]);

  const periodDays = Number(days);
  const max = Math.max(1, ...(stats?.daily.map((d) => d.clicks) || []));
  const topMax = stats?.top[0]?.clicks || 1;

  return (
    <div className="space-y-5 md:space-y-7">
      <Segmented label="Periodo" options={PERIODS} value={days} onChange={setDays} />

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {stats?.missingTable && <p className="rounded-xl bg-amber/15 px-4 py-3 text-sm">Falta crear la tabla de clics en la base de datos (migración 003).</p>}

      {!stats && !error && <p className="text-sm text-ink/55">Cargando…</p>}

      {stats && (
        <>
          <section className="rounded-2xl bg-paper p-4 md:p-5">
            <p className="text-sm font-medium text-ink/65">Clics en los últimos {periodDays} días</p>
            <p className="font-display text-4xl font-extrabold">{nf.format(stats.total)}</p>
            <Delta total={stats.total} previous={stats.previousTotal} />

            {stats.daily.length > 0 && (
              <div className="mt-5" role="img" aria-label={`Clics por día: ${stats.daily.map((d) => `${dayLabel(d.date, periodDays)} ${d.clicks}`).join(", ")}`}>
                <div className="flex h-36 items-end gap-1 md:gap-1.5">
                  {stats.daily.map((d, i) => (
                    <div key={d.date} className="group relative flex h-full flex-1 items-end" title={`${dayLabel(d.date, periodDays)}: ${d.clicks}`}>
                      <span
                        className={`w-full rounded-t-md ${i === stats.daily.length - 1 ? "bg-brand-gradient" : "bg-brand-300"}`}
                        style={{ height: d.clicks ? `${Math.max(6, (d.clicks / max) * 100)}%` : "3px", opacity: d.clicks ? 1 : 0.35 }}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-1.5 flex gap-1 text-[10px] text-ink/55 md:gap-1.5">
                  {stats.daily.map((d, i) => (
                    <span key={d.date} className="flex-1 text-center">
                      {periodDays === 7 || i % 5 === 0 || i === stats.daily.length - 1 ? dayLabel(d.date, periodDays) : ""}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 font-display text-lg font-bold">Enlaces más clicados</h2>
            {stats.top.length === 0 ? (
              <p className="rounded-xl bg-paper px-4 py-6 text-center text-sm text-ink/60">Todavía no hay clics en este periodo. Comparte tu perfil y aparecerán aquí.</p>
            ) : (
              <ol className="space-y-2">
                {stats.top.map((link) => (
                  <li key={link.id} className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white p-2.5">
                    <LinkThumb link={link} className="h-9 w-9 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate text-[13px] font-semibold md:text-sm">{link.title}</p>
                        <p className="shrink-0 text-sm font-bold">{nf.format(link.clicks)}</p>
                      </div>
                      <div className="mt-1.5 h-1.5 rounded-full bg-ink/10">
                        <div className="h-full rounded-full bg-brand-gradient" style={{ width: `${(link.clicks / topMax) * 100}%` }} />
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </>
      )}
    </div>
  );
}
