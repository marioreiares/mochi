import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import AvatarUploader from "../AvatarUploader";
import { SocialTile } from "../SocialIcon";
import { normaliseUrl, platformFromUrl } from "../../utils/links";
import { SHAPES, withDefaults } from "../../utils/appearance";
import ColorField from "./ColorField";

const LAYOUTS = [
  { id: "classic", label: "Clásico" },
  { id: "hero", label: "Hero" },
  { id: "banner", label: "Banner" },
  { id: "shape", label: "Forma" },
];
const PLATFORM_OPTIONS = ["instagram", "youtube", "tiktok", "x", "github", "linkedin", "twitch", "spotify", "facebook", "threads", "pinterest", "discord", "web"];
const inputClass = "w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-[13px] outline-none md:py-2.5 md:text-sm focus:border-brand-600 focus:ring-2 focus:ring-brand-300";

// Miniaturas de cada diseño de encabezado
function LayoutThumb({ id, shape }) {
  const face = "bg-brand-gradient";
  return (
    <div className="relative mx-auto flex h-16 w-full items-center justify-center overflow-hidden rounded-lg bg-ink/90">
      {id === "classic" && <span className={`h-8 w-8 rounded-full ${face}`} />}
      {id === "hero" && <span className={`absolute inset-x-0 top-0 h-12 ${face} [mask-image:linear-gradient(to_bottom,#000_50%,transparent)]`} />}
      {id === "banner" && (<><span className="absolute inset-x-0 top-0 h-7 bg-white/25" /><span className={`absolute top-4 h-7 w-7 rounded-full ${face}`} /></>)}
      {id === "shape" && <span className={`h-9 w-9 ${face} ${SHAPES[shape]?.css ?? SHAPES.hexagon.css}`} />}
    </div>
  );
}

export default function HeaderPanel({ user, appearance, onProfile, onAppearance, onSocials }) {
  const { header } = withDefaults(appearance);
  const [rows, setRows] = useState(() => user?.socials || []);
  const [invalid, setInvalid] = useState(false);

  // Solo se guardan las filas con URL válida; las demás se quedan en pantalla marcadas
  const commit = (next) => {
    setRows(next);
    const valid = [];
    let hasInvalid = false;
    for (const row of next) {
      try {
        valid.push({ platform: row.platform, url: normaliseUrl(row.url).replace(/^http:/, "https:"), ...(row.icon && { icon: row.icon }) });
      } catch {
        hasInvalid = true;
      }
    }
    setInvalid(hasInvalid);
    onSocials(valid);
  };

  const setRow = (index, patch) => commit(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));

  return (
    <div className="space-y-5 md:space-y-7">
      <section>
        <h3 className="mb-2 text-sm font-medium">Diseño</h3>
        <div role="radiogroup" aria-label="Diseño del encabezado" className="grid grid-cols-4 gap-2">
          {LAYOUTS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={header.layout === id}
              onClick={() => onAppearance({ ...appearance, header: { ...header, layout: id } })}
              className={`rounded-xl border p-1.5 text-xs font-medium ${header.layout === id ? "border-ink ring-1 ring-ink" : "border-ink/10 hover:border-ink/30"}`}
            >
              <LayoutThumb id={id} shape={header.shape} />
              <span className="mt-1.5 block pb-0.5">{label}</span>
            </button>
          ))}
        </div>
        {header.layout === "shape" && (
          <div role="radiogroup" aria-label="Forma de la foto" className="mt-3 grid grid-cols-4 gap-2">
            {Object.entries(SHAPES).map(([id, { label, css }]) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={header.shape === id}
                onClick={() => onAppearance({ ...appearance, header: { ...header, shape: id } })}
                className={`flex flex-col items-center gap-1.5 rounded-xl border px-1 py-2 text-[11px] font-medium md:text-xs ${header.shape === id ? "border-ink ring-1 ring-ink" : "border-ink/10 hover:border-ink/30"}`}
              >
                <span className={`h-9 w-9 bg-brand-gradient ${css}`} />
                {label}
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="flex items-center gap-4">
        {user?.avatar && <img src={user.avatar} alt="Imagen de perfil actual" className="h-16 w-16 rounded-full object-cover" />}
        <div className="min-w-0 flex-1">
          <AvatarUploader id="header-avatar" label="Imagen de perfil" onUpload={(avatar) => onProfile({ avatar })} />
        </div>
      </section>

      {header.layout === "hero" && (
        <p className="rounded-2xl bg-brand-50 px-4 py-3 text-sm text-brand-900">
          El diseño Hero muestra tu imagen de perfil a pantalla completa. Se ve mejor con una imagen cuadrada de 1160×1160 píxeles o más.
        </p>
      )}

      {header.layout === "banner" && (
        <section className="flex items-center gap-4">
          <div className="h-16 w-28 shrink-0 overflow-hidden rounded-xl bg-brand-gradient">
            {header.bannerImage && <img src={header.bannerImage} alt="Banner actual" className="h-full w-full object-cover" />}
          </div>
          <div className="min-w-0 flex-1">
            <AvatarUploader id="header-banner" label="Imagen del banner" onUpload={(bannerImage) => onAppearance({ ...appearance, header: { ...header, bannerImage } })} />
            {header.bannerImage && (
              <button type="button" onClick={() => onAppearance({ ...appearance, header: { ...header, bannerImage: "" } })} className="mt-1 text-xs font-medium text-brand-800 hover:underline">
                Quitar banner
              </button>
            )}
          </div>
        </section>
      )}

      <label className="block text-sm font-medium">
        Título
        <input value={user?.name || ""} maxLength={30} onChange={(e) => onProfile({ name: e.target.value })} className={`${inputClass} mt-1.5`} />
        <span className="mt-1 block text-right text-xs text-ink/50">{(user?.name || "").length}/30</span>
      </label>

      <label className="block text-sm font-medium">
        Bio
        <textarea value={user?.bio || ""} maxLength={160} rows={3} onChange={(e) => onProfile({ bio: e.target.value })} className={`${inputClass} mt-1.5 resize-none`} />
        <span className="mt-1 block text-right text-xs text-ink/50">{(user?.bio || "").length}/160</span>
      </label>

      <ColorField label="Color del título" value={header.titleColor} onChange={(titleColor) => onAppearance({ ...appearance, header: { ...header, titleColor } })} />

      <section>
        <h3 className="mb-2 text-sm font-medium">Redes sociales</h3>
        <ul className="space-y-2">
          {rows.map((row, index) => (
            <li key={index} className="rounded-2xl border border-ink/10 p-3">
              <div className="flex items-center gap-2">
                <SocialTile platform={row.platform} icon={row.icon} size={36} />
                <select aria-label="Plataforma" value={row.platform} onChange={(e) => setRow(index, { platform: e.target.value })} className="w-28 rounded-xl border border-ink/15 bg-white px-2 py-2 text-sm">
                  {PLATFORM_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
                <input
                  aria-label="URL de la red social"
                  value={row.url}
                  placeholder="https://…"
                  onChange={(e) => setRow(index, { url: e.target.value, platform: platformFromUrl(e.target.value)?.id || row.platform })}
                  className={`${inputClass} min-w-0 flex-1`}
                />
                <button type="button" aria-label="Quitar red social" onClick={() => commit(rows.filter((_, i) => i !== index))} className="rounded-lg p-2 text-red-600 hover:bg-red-50">
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="mt-3">
                <AvatarUploader id={`social-icon-${index}`} label={row.icon ? "Cambiar imagen del icono" : "Usar una imagen en lugar del logo oficial"} onUpload={(icon) => setRow(index, { icon })} />
                {row.icon && (
                  <button type="button" onClick={() => setRow(index, { icon: "" })} className="mt-1 text-xs font-medium text-brand-800 hover:underline">
                    Volver al logo oficial
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
        {invalid && <p role="alert" className="mt-2 text-xs text-amber-700">Hay enlaces sin una URL válida: no se mostrarán hasta que los corrijas.</p>}
        {rows.length < 8 && (
          <button type="button" onClick={() => commit([...rows, { platform: "instagram", url: "" }])} className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-paper px-4 py-2 text-sm font-semibold hover:bg-brand-100">
            <Plus size={16} aria-hidden="true" /> Añadir red social
          </button>
        )}
      </section>
    </div>
  );
}
