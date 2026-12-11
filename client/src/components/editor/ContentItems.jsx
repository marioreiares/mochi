import { useEffect, useRef, useState } from "react";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ChevronDown, ChevronUp, FolderOpen, GripVertical, Image as ImageIcon, Link2,
  MoreVertical, Plus, Trash2, SquarePen,
} from "lucide-react";
import AvatarUploader from "../AvatarUploader";
import { LinkThumb } from "../SocialIcon";
import { fetchAmazonImage, resolveAmazonLink } from "../../services/api";
import { findAmazonImage, isAmazonUrl } from "../../utils/amazon";
import { hasThumb, hostnameOf } from "../../utils/links";
import { LAYOUTS } from "./layouts";

const inputClass =
  "w-full rounded-xl border border-ink/15 bg-white px-3 py-1.5 text-[13px] outline-none md:py-2 md:text-sm focus:border-brand-600 focus:ring-2 focus:ring-brand-300";

// Menú ⋮ con cierre al hacer clic fuera
function Menu({ label, children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => !ref.current?.contains(event.target) && setOpen(false);
    const esc = (event) => event.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="rounded-lg p-1.5 text-ink/60 hover:bg-ink/5 hover:text-ink"
      >
        <MoreVertical size={18} />
      </button>
      {open && (
        <div role="menu" onClick={() => setOpen(false)} className="absolute right-0 z-20 mt-1 w-56 rounded-xl border border-ink/10 bg-white p-1 shadow-xl">
          {children}
        </div>
      )}
    </div>
  );
}

const MenuItem = ({ onClick, danger, children }) => (
  <button
    type="button"
    role="menuitem"
    onClick={onClick}
    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-ink/5 ${danger ? "text-red-600 hover:bg-red-50" : ""}`}
  >
    {children}
  </button>
);

function SortableShell({ id, disabled, children, className = "" }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
  const style = { transform: CSS.Transform.toString(transform && { ...transform, x: 0 }), transition, opacity: isDragging ? 0.35 : 1 };

  return (
    <div ref={setNodeRef} style={style} className={className}>
      {children({
        handle: (
          <button
            ref={setActivatorNodeRef}
            type="button"
            aria-label="Arrastrar para reordenar"
            {...attributes}
            {...listeners}
            className="cursor-grab touch-none rounded p-1 text-ink/40 hover:bg-ink/5 hover:text-ink active:cursor-grabbing"
          >
            <GripVertical size={18} aria-hidden="true" />
          </button>
        ),
      })}
    </div>
  );
}

export function LinkRow({ link, collections, onSave, onDelete, onMove }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [finding, setFinding] = useState(false);

  const start = () => {
    setDraft({ title: link.title, url: link.url, image: link.image || "" });
    setError("");
    setEditing(true);
  };

  const findPhoto = async () => {
    setFinding(true);
    setError("");
    try {
      const image = await findAmazonImage(draft.url, resolveAmazonLink, fetchAmazonImage);
      if (image) setDraft((d) => ({ ...d, image }));
      else setError("No se encontró la foto del producto. Puedes subir una imagen.");
    } catch {
      setError("No se pudo buscar la foto del producto.");
    } finally {
      setFinding(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      let next = draft;
      // Enlace de Amazon sin foto: se busca sola al guardar
      if (!draft.image && isAmazonUrl(draft.url)) {
        const image = await findAmazonImage(draft.url, resolveAmazonLink, fetchAmazonImage).catch(() => null);
        if (image) next = { ...draft, image };
      }
      await onSave(link, next);
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const clicks = link.clicks ?? 0;

  return (
    <SortableShell id={`link:${link.id}`} disabled={editing} className="rounded-2xl border border-ink/10 bg-white">
      {({ handle }) =>
        editing ? (
          <form onSubmit={submit} className="space-y-3 p-4">
            <input aria-label="Título" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} required maxLength={100} className={inputClass} />
            <input aria-label="URL" value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} required maxLength={8192} className={inputClass} />
            <div className="flex items-center gap-3">
              {draft.image && <img src={draft.image} alt="" className="h-12 w-12 rounded-lg object-cover" />}
              <div className="min-w-0 flex-1">
                <AvatarUploader id={`link-image-${link.id}`} label="Imagen del enlace (opcional)" onUpload={(image) => setDraft({ ...draft, image })} />
                {!draft.image && isAmazonUrl(draft.url) && (
                  <button type="button" disabled={finding} onClick={findPhoto} className="mt-1 mr-3 text-xs font-medium text-brand-800 hover:underline disabled:opacity-50">
                    {finding ? "Buscando foto…" : "Buscar la foto del producto en Amazon"}
                  </button>
                )}
                {draft.image && (
                  <button type="button" onClick={() => setDraft({ ...draft, image: "" })} className="mt-1 text-xs text-red-600 hover:underline">
                    Quitar imagen
                  </button>
                )}
              </div>
            </div>
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-2">
              <button disabled={saving} className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                {saving ? "Guardando..." : "Guardar"}
              </button>
              <button type="button" onClick={() => setEditing(false)} className="rounded-xl px-4 py-2 text-sm font-medium text-ink/70 hover:bg-ink/5">
                Cancelar
              </button>
            </div>
          </form>
        ) : (
          <div className="flex items-center gap-1.5 p-2 pr-1 md:gap-2 md:p-2.5 md:pr-1.5">
            {handle}
            {hasThumb(link) ? (
              <LinkThumb link={link} className="h-9 w-9 shrink-0 rounded-lg md:h-11 md:w-11" />
            ) : (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-paper text-ink/50 md:h-11 md:w-11">
                <Link2 size={18} />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold md:text-sm">{link.title}</p>
              <p className="truncate text-xs text-ink/55">
                {clicks} {clicks === 1 ? "clic" : "clics"} · {hostnameOf(link.url)}
              </p>
            </div>
            <Menu label={`Opciones de ${link.title}`}>
              <MenuItem onClick={start}><SquarePen size={16} /> Editar</MenuItem>
              {link.separator_id && <MenuItem onClick={() => onMove(link, null)}><FolderOpen size={16} /> Sacar de la colección</MenuItem>}
              {collections.filter((c) => c.id !== link.separator_id).map((c) => (
                <MenuItem key={c.id} onClick={() => onMove(link, c.id)}>
                  <ImageIcon size={16} className="opacity-0" /> Mover a «{c.name}»
                </MenuItem>
              ))}
              <MenuItem danger onClick={() => onDelete(link)}><Trash2 size={16} /> Eliminar</MenuItem>
            </Menu>
          </div>
        )
      }
    </SortableShell>
  );
}

export function CollectionCard({ collection, collections, onRename, onLayout, onDelete, onAdd, rowProps }) {
  const [collapsed, setCollapsed] = useState(false);
  const links = collection.links || [];

  const commitName = (event) => {
    const clean = event.currentTarget.value.trim();
    if (!clean) event.currentTarget.value = collection.name;
    else if (clean !== collection.name) onRename(collection, clean);
  };

  return (
    <SortableShell id={`collection:${collection.id}`} className="rounded-2xl border border-ink/10 bg-white p-2 shadow-sm md:rounded-3xl md:p-2.5">
      {({ handle }) => (
        <>
          <div className="flex items-center gap-1.5">
            {handle}
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-800 md:h-9 md:w-9">
              <FolderOpen size={18} />
            </span>
            <input
              aria-label="Título de la colección"
              key={collection.name}
              defaultValue={collection.name}
              maxLength={80}
              onBlur={commitName}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              className="min-w-0 flex-1 rounded-lg bg-transparent px-2 py-1.5 font-display text-[15px] font-bold outline-none focus:bg-paper md:text-base focus:ring-2 focus:ring-brand-300"
            />
            <button type="button" aria-label="Añadir enlace a la colección" onClick={() => onAdd(collection.id)} className="rounded-lg p-1.5 hover:bg-ink/5">
              <Plus size={18} />
            </button>
            <button
              type="button"
              aria-label={collapsed ? "Expandir colección" : "Contraer colección"}
              aria-expanded={!collapsed}
              onClick={() => setCollapsed(!collapsed)}
              className="rounded-lg p-1.5 hover:bg-ink/5"
            >
              {collapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
            </button>
            <Menu label={`Opciones de ${collection.name}`}>
              <MenuItem danger onClick={() => onDelete(collection)}><Trash2 size={16} /> Eliminar colección</MenuItem>
            </Menu>
          </div>

          {!collapsed && (
            <div className="mt-3 space-y-3 px-1 pb-1">
              <div role="radiogroup" aria-label="Vista de la colección" className="grid grid-cols-4 gap-2">
                {LAYOUTS.map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={collection.layout === id}
                    onClick={() => onLayout(collection, id)}
                    className={`flex flex-col items-center gap-0.5 rounded-xl border px-1 py-1.5 text-[11px] font-medium transition md:gap-1 md:py-2 md:text-xs ${
                      collection.layout === id ? "border-ink bg-ink text-white" : "border-ink/10 text-ink/65 hover:border-ink/30"
                    }`}
                  >
                    <Icon size={18} aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>

              <SortableContext items={links.map((l) => `link:${l.id}`)} strategy={verticalListSortingStrategy}>
                <div className="min-h-14 space-y-2">
                  {links.length === 0 && (
                    <p className="rounded-2xl border border-dashed border-ink/20 px-4 py-5 text-center text-sm text-ink/55">
                      Pulsa + o arrastra aquí un enlace.
                    </p>
                  )}
                  {links.map((link) => (
                    <LinkRow key={link.id} link={link} collections={collections} {...rowProps} />
                  ))}
                </div>
              </SortableContext>
            </div>
          )}
        </>
      )}
    </SortableShell>
  );
}
