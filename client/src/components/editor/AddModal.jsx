import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ChevronRight, FolderOpen, Lightbulb, Link2, MoreHorizontal, Search, X } from "lucide-react";
import AvatarUploader from "../AvatarUploader";
import { SocialTile } from "../SocialIcon";
import { fetchAmazonImage, resolveAmazonLink } from "../../services/api";
import { findAmazonImage, isAmazonUrl } from "../../utils/amazon";
import { detectPlatformTitle, looksLikeUrl, normaliseUrl, platforms } from "../../utils/links";
import { LAYOUTS } from "./layouts";

const CATEGORIES = [
  { id: "suggested", label: "Sugeridos", Icon: Lightbulb },
  { id: "social", label: "Social" },
  { id: "media", label: "Medios" },
  { id: "contact", label: "Contacto" },
  { id: "all", label: "Ver todo", Icon: MoreHorizontal },
];
const SUGGESTED = ["instagram", "tiktok", "youtube", "github", "linkedin", "x"];

const inputClass =
  "w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-[13px] outline-none md:py-2.5 md:text-sm focus:border-brand-600 focus:ring-2 focus:ring-brand-300";

export default function AddModal({ collections, initialCollectionId = null, initialStep = "pick", onClose, onCreateLink, onCreateCollection }) {
  const [step, setStep] = useState(initialStep); // pick | link | collection
  const [category, setCategory] = useState("suggested");
  const [search, setSearch] = useState("");
  const [link, setLink] = useState({ url: "", title: "", image: "", collectionId: initialCollectionId ?? "" });
  const [collection, setCollection] = useState({ name: "", layout: "list" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const dialogRef = useRef(null);
  const autoTitle = useRef("");
  const [lookup, setLookup] = useState("idle"); // idle | loading | ok | failed (foto automática de Amazon)
  const lookupTimer = useRef(null);
  const lookupSeq = useRef(0);
  const autoImage = useRef("");
  const imageIsManual = useRef(false);

  useEffect(() => () => clearTimeout(lookupTimer.current), []);

  // Al escribir/pegar una URL de Amazon se busca la foto del producto (salvo que el usuario ya haya elegido una)
  const scheduleLookup = (url) => {
    clearTimeout(lookupTimer.current);
    const seq = ++lookupSeq.current;
    if (!isAmazonUrl(url)) {
      setLookup("idle");
      setLink((c) => (c.image && c.image === autoImage.current ? { ...c, image: "" } : c));
      return;
    }
    lookupTimer.current = setTimeout(async () => {
      setLookup("loading");
      const image = await findAmazonImage(url, resolveAmazonLink, fetchAmazonImage).catch(() => null);
      if (seq !== lookupSeq.current || imageIsManual.current) return;
      if (image) {
        autoImage.current = image;
        setLink((c) => ({ ...c, image }));
      }
      setLookup(image ? "ok" : "failed");
    }, 600);
  };

  // Foco inicial, foco devuelto al cerrar, Esc y foco atrapado dentro del diálogo
  useEffect(() => {
    const opener = document.activeElement;
    return () => opener?.focus?.();
  }, []);

  useEffect(() => {
    dialogRef.current?.querySelector("input")?.focus();
  }, [step]);

  const handleKeyDown = (event) => {
    if (event.key === "Escape") return onClose();
    if (event.key !== "Tab") return undefined;
    const focusable = [...dialogRef.current.querySelectorAll("a[href],button:not([disabled]),input:not([disabled]),select")];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
    return undefined;
  };

  const visiblePlatforms = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (term) return platforms.filter((p) => p.title.toLowerCase().includes(term));
    if (category === "all") return platforms;
    if (category === "suggested") return SUGGESTED.map((id) => platforms.find((p) => p.id === id));
    return platforms.filter((p) => p.category === category);
  }, [search, category]);

  const startLink = (url = "", title = "") => {
    autoTitle.current = title;
    setLink((current) => ({ ...current, url, title }));
    setError("");
    setStep("link");
    if (url) scheduleLookup(url);
  };

  const changeUrl = (url) => {
    scheduleLookup(url);
    const detected = detectPlatformTitle(url);
    setLink((current) => {
      const untouched = !current.title.trim() || current.title === autoTitle.current;
      if (!untouched) return { ...current, url };
      autoTitle.current = detected;
      return { ...current, url, title: detected };
    });
  };

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      if (step === "link") {
        // Si la búsqueda automática aún no terminó (o no llegó a lanzarse), se hace ahora antes de crear
        let image = link.image;
        if (!image && !imageIsManual.current && isAmazonUrl(link.url)) {
          clearTimeout(lookupTimer.current);
          lookupSeq.current += 1;
          image = (await findAmazonImage(link.url, resolveAmazonLink, fetchAmazonImage).catch(() => null)) || "";
        }
        await onCreateLink({
          title: link.title.trim(),
          url: normaliseUrl(link.url),
          image: image || null,
          separator_id: link.collectionId ? Number(link.collectionId) : null,
        });
      } else {
        await onCreateCollection({ name: collection.name.trim(), layout: collection.layout });
      }
      onClose();
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  const heading = step === "pick" ? "Agrega" : step === "link" ? "Nuevo enlace" : "Nueva colección";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-0 sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={heading}
        onKeyDown={handleKeyDown}
        className="flex h-full w-full max-w-3xl flex-col overflow-hidden bg-white shadow-2xl sm:h-auto sm:max-h-[85vh] sm:rounded-3xl"
      >
        <div className="relative flex items-center justify-center border-b border-ink/10 px-4 py-3 md:px-5 md:py-4">
          {step !== "pick" && (
            <button type="button" aria-label="Volver" onClick={() => setStep("pick")} className="absolute left-4 rounded-lg p-1.5 hover:bg-ink/5">
              <ArrowLeft size={20} />
            </button>
          )}
          <h2 className="font-display text-base font-bold md:text-lg">{heading}</h2>
          <button type="button" aria-label="Cerrar" onClick={onClose} className="absolute right-4 rounded-lg p-1.5 hover:bg-ink/5">
            <X size={20} />
          </button>
        </div>

        {step === "pick" ? (
          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4 md:gap-4 md:p-5">
            <label className="flex items-center gap-2 rounded-full bg-paper px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-brand-400">
              <Search size={18} className="text-ink/50" aria-hidden="true" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Pega un enlace o busca…"
                aria-label="Pega un enlace o busca"
                className="w-full bg-transparent text-sm outline-none"
              />
            </label>

            {looksLikeUrl(search) && (
              <button type="button" onClick={() => startLink(search.trim(), detectPlatformTitle(search))} className="flex items-center gap-3 rounded-2xl bg-brand-100 px-4 py-3 text-left text-sm font-semibold text-brand-900 hover:bg-brand-200">
                <Link2 size={18} /> <span className="truncate">Añadir enlace a {search.trim()}</span>
              </button>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={() => { setError(""); setStep("collection"); }} className="flex flex-col gap-2 rounded-2xl bg-paper p-3 text-left text-sm font-semibold transition hover:bg-brand-100 md:gap-3 md:p-4 md:text-base">
                Colección <FolderOpen size={20} />
              </button>
              <button type="button" onClick={() => startLink()} className="flex flex-col gap-2 rounded-2xl bg-paper p-3 text-left text-sm font-semibold transition hover:bg-brand-100 md:gap-3 md:p-4 md:text-base">
                Enlace <Link2 size={20} />
              </button>
            </div>

            <div className="flex min-h-0 flex-col gap-4 sm:flex-row">
              <nav aria-label="Categorías" className="flex gap-1 overflow-x-auto sm:w-48 sm:shrink-0 sm:flex-col">
                {CATEGORIES.map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    aria-current={category === id && !search}
                    onClick={() => { setCategory(id); setSearch(""); }}
                    className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-medium md:py-2.5 md:text-sm ${category === id && !search ? "bg-ink text-white" : "hover:bg-ink/5"}`}
                  >
                    {Icon && <Icon size={16} aria-hidden="true" />} {label}
                  </button>
                ))}
              </nav>

              <ul className="min-w-0 flex-1 divide-y divide-ink/5">
                {visiblePlatforms.length === 0 && <li className="py-6 text-center text-sm text-ink/55">Sin resultados. Pega la URL completa para añadirla como enlace.</li>}
                {visiblePlatforms.map((p) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => startLink("", p.title)} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-paper md:py-3">
                      <SocialTile platform={p.id} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{p.title}</span>
                        <span className="block truncate text-xs text-ink/55">{p.description}</span>
                      </span>
                      <ChevronRight size={18} className="text-ink/40" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-1 flex-col gap-3 overflow-y-auto p-4 md:gap-4 md:p-5">
            {step === "link" ? (
              <>
                <label className="block text-sm font-medium">
                  URL
                  <input value={link.url} onChange={(e) => changeUrl(e.target.value)} required maxLength={8192} placeholder="https://ejemplo.com" className={`${inputClass} mt-1.5`} />
                </label>
                <label className="block text-sm font-medium">
                  Título
                  <input value={link.title} onChange={(e) => { autoTitle.current = ""; setLink({ ...link, title: e.target.value }); }} required maxLength={100} placeholder="Mi portfolio" className={`${inputClass} mt-1.5`} />
                </label>
                {collections.length > 0 && (
                  <label className="block text-sm font-medium">
                    Colección
                    <select value={link.collectionId} onChange={(e) => setLink({ ...link, collectionId: e.target.value })} className={`${inputClass} mt-1.5`}>
                      <option value="">Sin colección</option>
                      {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </label>
                )}
                <div className="flex items-end gap-3">
                  {link.image && <img src={link.image} alt="" className="h-14 w-14 rounded-xl object-cover" />}
                  <div className="min-w-0 flex-1">
                    <AvatarUploader id="new-link-image" label="Imagen (opcional)" onUpload={(image) => { imageIsManual.current = true; setLink((c) => ({ ...c, image })); }} />
                    <p aria-live="polite" className="mt-1.5 text-xs text-ink/60">
                      {lookup === "loading" && "Buscando la foto del producto de Amazon…"}
                      {lookup === "ok" && "Foto del producto añadida automáticamente."}
                      {lookup === "failed" && "No se encontró la foto del producto. Puedes subir una imagen."}
                    </p>
                    {link.image && (
                      <button type="button" onClick={() => { imageIsManual.current = true; setLink((c) => ({ ...c, image: "" })); }} className="mt-1 text-xs font-medium text-red-600 hover:underline">
                        Quitar imagen
                      </button>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <>
                <label className="block text-sm font-medium">
                  Título de la colección
                  <input value={collection.name} onChange={(e) => setCollection({ ...collection, name: e.target.value })} required maxLength={80} placeholder="Mis proyectos" className={`${inputClass} mt-1.5`} />
                </label>
                <fieldset>
                  <legend className="mb-1.5 text-sm font-medium">Vista</legend>
                  <div role="radiogroup" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {LAYOUTS.map(({ id, label, Icon }) => (
                      <button key={id} type="button" role="radio" aria-checked={collection.layout === id} onClick={() => setCollection({ ...collection, layout: id })}
                        className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-3 text-xs font-medium ${collection.layout === id ? "border-ink bg-ink text-white" : "border-ink/10 hover:border-ink/30"}`}>
                        <Icon size={20} aria-hidden="true" /> {label}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </>
            )}

            {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            <button disabled={submitting} className="mt-auto rounded-xl bg-ink px-5 py-2.5 text-[13px] font-semibold md:py-3 md:text-sm text-white transition hover:bg-ink/85 disabled:opacity-50">
              {submitting ? "Guardando..." : step === "link" ? "Añadir enlace" : "Crear colección"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
