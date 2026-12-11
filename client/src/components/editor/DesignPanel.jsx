import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import AvatarUploader from "../AvatarUploader";
import { FONTS, backgroundCss, withDefaults } from "../../utils/appearance";
import ColorField from "./ColorField";
import Segmented from "./Segmented";

const SECTIONS = [
  { id: "background", label: "Fondo" },
  { id: "buttons", label: "Botones" },
  { id: "text", label: "Texto" },
  { id: "colors", label: "Colores" },
];

const summary = (id, a) => ({
  background: { solid: "Color", gradient: "Degradado", image: "Imagen" }[a.background.type],
  buttons: { solid: "Sólido", glass: "Cristal", outline: "Contorno" }[a.buttons.style],
  text: a.text.font,
  colors: "",
}[id]);

function Swatch({ id, a }) {
  const style =
    id === "background" ? { background: backgroundCss(a.background) }
    : id === "buttons" ? { background: a.buttons.color }
    : id === "colors" ? { background: `linear-gradient(90deg, ${a.text.color} 50%, ${a.header.titleColor} 50%)` }
    : { background: "#0b1f10", color: "#fff" };
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-ink/10 text-sm font-bold md:h-11 md:w-11 md:text-base" style={style}>
      {id === "text" ? "Aa" : ""}
    </span>
  );
}

export default function DesignPanel({ appearance, onChange }) {
  const [section, setSection] = useState(null);
  const a = withDefaults(appearance);
  const set = (group, patch) => onChange({ ...a, [group]: { ...a[group], ...patch } });

  if (!section) {
    return (
      <ul className="space-y-2.5">
        {SECTIONS.map(({ id, label }) => (
          <li key={id}>
            <button type="button" onClick={() => setSection(id)} className="flex w-full items-center gap-3 rounded-2xl border border-ink/10 bg-white p-2.5 text-left transition hover:border-ink/30">
              <Swatch id={id} a={a} />
              <span className="flex-1 font-semibold">{label}</span>
              <span className="text-sm text-ink/55">{summary(id, a)}</span>
              <ChevronRight size={18} className="text-ink/40" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    );
  }

  const current = SECTIONS.find((s) => s.id === section);

  return (
    <div>
      <div className="mb-4 flex items-center gap-2 md:mb-6">
        <button type="button" aria-label="Volver a Diseño" onClick={() => setSection(null)} className="rounded-full bg-paper p-1.5 hover:bg-brand-100">
          <ChevronLeft size={18} />
        </button>
        <h3 className="font-display text-base font-bold md:text-lg">{current.label}</h3>
      </div>

      <div className="space-y-5 md:space-y-6">
        {section === "background" && (
          <>
            <Segmented label="Tipo de fondo" value={a.background.type} onChange={(type) => set("background", { type })}
              options={[{ value: "solid", label: "Color" }, { value: "gradient", label: "Degradado" }, { value: "image", label: "Imagen" }]} />
            {a.background.type !== "image" && <ColorField label={a.background.type === "gradient" ? "Color inicial" : "Color"} value={a.background.color} onChange={(color) => set("background", { color })} />}
            {a.background.type === "gradient" && (
              <>
                <ColorField label="Color final" value={a.background.color2} onChange={(color2) => set("background", { color2 })} />
                <label className="flex items-center justify-between gap-4 text-sm font-medium">
                  Ángulo ({a.background.angle}°)
                  <input type="range" min={0} max={360} step={5} value={a.background.angle} onChange={(e) => set("background", { angle: Number(e.target.value) })} className="w-40 accent-brand-600" />
                </label>
              </>
            )}
            {a.background.type === "image" && (
              <>
                <AvatarUploader id="bg-image" label="Imagen de fondo" onUpload={(image) => set("background", { image })} />
                {!a.background.image && <p className="text-xs text-ink/55">Hasta que subas una imagen se muestra el color de respaldo.</p>}
                <ColorField label="Color de respaldo" value={a.background.color} onChange={(color) => set("background", { color })} />
              </>
            )}
          </>
        )}

        {section === "buttons" && (
          <>
            <Segmented label="Estilo del botón" value={a.buttons.style} onChange={(style) => set("buttons", { style })}
              options={[{ value: "solid", label: "Sólido" }, { value: "glass", label: "Cristal" }, { value: "outline", label: "Contorno" }]} />
            <Segmented label="Redondeo de las esquinas" value={a.buttons.radius} onChange={(radius) => set("buttons", { radius })}
              options={[{ value: 0, label: "Recto" }, { value: 1, label: "Suave" }, { value: 2, label: "Medio" }, { value: 3, label: "Píldora" }]} />
            <Segmented label="Sombra del botón" value={a.buttons.shadow} onChange={(shadow) => set("buttons", { shadow })}
              options={[{ value: "none", label: "Ninguna" }, { value: "soft", label: "Suave" }, { value: "strong", label: "Fuerte" }, { value: "hard", label: "Dura" }]} />
            <ColorField label="Color del botón" value={a.buttons.color} onChange={(color) => set("buttons", { color })} />
            <ColorField label="Color del texto del botón" value={a.buttons.textColor} onChange={(textColor) => set("buttons", { textColor })} />
          </>
        )}

        {section === "text" && (
          <div role="radiogroup" aria-label="Fuente" className="grid grid-cols-2 gap-2">
            {FONTS.map((font) => (
              <button key={font} type="button" role="radio" aria-checked={a.text.font === font} onClick={() => set("text", { font })}
                style={{ fontFamily: `"${font}", sans-serif` }}
                className={`rounded-xl border px-3 py-3 text-left text-[15px] md:py-4 md:text-base ${a.text.font === font ? "border-ink bg-ink text-white" : "border-ink/10 bg-white hover:border-ink/30"}`}>
                {font}
              </button>
            ))}
          </div>
        )}

        {section === "colors" && (
          <>
            <ColorField label="Color del texto" value={a.text.color} onChange={(color) => set("text", { color })} />
            <ColorField label="Color del título" value={a.header.titleColor} onChange={(titleColor) => set("header", { titleColor })} />
          </>
        )}
      </div>
    </div>
  );
}
