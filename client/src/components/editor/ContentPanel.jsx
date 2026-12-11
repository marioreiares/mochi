import { useRef, useState } from "react";
import {
  closestCenter, DndContext, DragOverlay, KeyboardSensor, PointerSensor, pointerWithin, useDroppable, useSensor, useSensors,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { FolderPlus, Pencil, Plus } from "lucide-react";
import {
  createLink, createSeparator, deleteLink, deleteSeparator, reorderLinks, updateLink, updateSeparator,
} from "../../services/api";
import { normaliseUrl } from "../../utils/links";
import { buildReorderPayload, insertLink, locate, moveLink, parseSortable, removeLink } from "../../utils/tree";
import SocialIcon from "../SocialIcon";
import AddModal from "./AddModal";
import { CollectionCard, LinkRow } from "./ContentItems";

const ROOT_END = "root-end";

// Zona que aparece al arrastrar un enlace: soltarlo aquí lo deja fuera de toda colección
function RootDropZone() {
  const { setNodeRef, isOver } = useDroppable({ id: ROOT_END });
  return (
    <div
      ref={setNodeRef}
      className={`rounded-2xl border-2 border-dashed px-4 py-5 text-center text-sm transition ${isOver ? "border-brand-600 bg-brand-50 text-brand-900" : "border-ink/20 text-ink/55"}`}
    >
      Suelta aquí para dejarlo fuera de las colecciones
    </div>
  );
}

const apiError = (err, fallback) => new Error(err.response?.data?.message || err.message || fallback);

// pointerWithin prioriza el elemento más pequeño bajo el puntero (un link antes que su colección)
const collisionDetection = (args) => {
  const hits = pointerWithin(args);
  return hits.length ? hits : closestCenter(args);
};

export default function ContentPanel({ user, items, setItems, onEditHeader }) {
  const [modal, setModal] = useState(null); // { step, collectionId }
  const [error, setError] = useState("");
  const [activeId, setActiveId] = useState(null);
  const snapshot = useRef(null);

  const collections = items.filter((i) => i.type === "collection");
  const rootIds = items.map((i) => `${i.type}:${i.id}`);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // ----- Acciones -----
  const handleCreateLink = async (payload) => {
    try {
      const { data } = await createLink(payload);
      setItems((current) => insertLink(current, data, data.separator_id ?? "root"));
    } catch (err) {
      throw apiError(err, "No se pudo crear el enlace.");
    }
  };

  const handleCreateCollection = async (payload) => {
    try {
      const { data } = await createSeparator(payload);
      setItems((current) => [...current, data]);
    } catch (err) {
      throw apiError(err, "No se pudo crear la colección.");
    }
  };

  const handleSaveLink = async (link, draft) => {
    const body = { title: draft.title.trim(), url: normaliseUrl(draft.url), image: draft.image || null };
    try {
      await updateLink(link.id, body);
    } catch (err) {
      throw apiError(err, "No se pudo guardar el enlace.");
    }
    const patch = (l) => (l.id === link.id ? { ...l, ...body } : l);
    setItems((current) => current.map((i) => (i.type === "collection" ? { ...i, links: i.links.map(patch) } : patch(i))));
  };

  const handleMoveLink = async (link, collectionId) => {
    setError("");
    try {
      const { data } = await updateLink(link.id, { title: link.title, url: link.url, image: link.image, separator_id: collectionId });
      setItems((current) => insertLink(removeLink(current, link.id).next, { ...link, position: data.position }, collectionId ?? "root"));
    } catch (err) {
      setError(apiError(err, "No se pudo mover el enlace.").message);
    }
  };

  const handleDeleteLink = async (link) => {
    if (!window.confirm("¿Eliminar este enlace? No se puede deshacer.")) return;
    setError("");
    try {
      await deleteLink(link.id);
      setItems((current) => removeLink(current, link.id).next);
    } catch (err) {
      setError(apiError(err, "No se pudo eliminar el enlace.").message);
    }
  };

  const patchCollection = (id, patch) =>
    setItems((current) => current.map((i) => (i.type === "collection" && i.id === id ? { ...i, ...patch } : i)));

  const handleRename = async (collection, name) => {
    setError("");
    patchCollection(collection.id, { name });
    try {
      await updateSeparator(collection.id, { name, layout: collection.layout });
    } catch (err) {
      patchCollection(collection.id, { name: collection.name });
      setError(apiError(err, "No se pudo renombrar la colección.").message);
    }
  };

  const handleLayout = async (collection, layout) => {
    setError("");
    patchCollection(collection.id, { layout });
    try {
      await updateSeparator(collection.id, { name: collection.name, layout });
    } catch (err) {
      patchCollection(collection.id, { layout: collection.layout });
      setError(apiError(err, "No se pudo cambiar la vista.").message);
    }
  };

  const handleDeleteCollection = async (collection) => {
    const count = collection.links.length;
    const detail = count > 0 ? ` Se eliminarán también sus ${count} ${count === 1 ? "enlace" : "enlaces"}.` : "";
    if (!window.confirm(`¿Eliminar la colección «${collection.name}»?${detail} No se puede deshacer.`)) return;
    setError("");
    try {
      await deleteSeparator(collection.id);
      setItems((current) => current.filter((i) => !(i.type === "collection" && i.id === collection.id)));
    } catch (err) {
      setError(apiError(err, "No se pudo eliminar la colección.").message);
    }
  };

  // ----- Arrastre (raíz + colecciones, entre contenedores) -----
  // Contenedor al que apunta un elemento "over": una colección acepta links; un link, el suyo
  const overContainer = (sid) => {
    if (sid === ROOT_END) return "root";
    const { type, id } = parseSortable(sid);
    return type === "collection" ? id : locate(items, sid)?.container;
  };

  const handleDragStart = ({ active }) => {
    snapshot.current = items;
    setActiveId(active.id);
    setError("");
  };

  const handleDragOver = ({ active, over }) => {
    if (!over || parseSortable(active.id).type !== "link") return;
    const from = locate(items, active.id);
    const target = overContainer(over.id);
    if (!from || target == null || from.container === target) return;

    const overIsLink = over.id !== ROOT_END && parseSortable(over.id).type === "link";
    const index = overIsLink ? locate(items, over.id)?.index : undefined;
    setItems(moveLink(items, parseSortable(active.id).id, target, index));
  };

  const handleDragCancel = () => {
    setItems(snapshot.current);
    setActiveId(null);
  };

  const handleDragEnd = async ({ active, over }) => {
    setActiveId(null);
    const before = snapshot.current;
    let next = items;

    if (over && active.id !== over.id) {
      const from = locate(items, active.id);
      if (parseSortable(active.id).type === "collection") {
        // Una colección solo se reordena en la raíz: si se suelta sobre un link interno, se usa su colección
        const target = overContainer(over.id);
        const overRoot = parseSortable(over.id).type === "collection" ? over.id : target === "root" ? over.id : `collection:${target}`;
        const to = locate(items, overRoot);
        if (from && to) next = arrayMove(items, from.index, to.index);
      } else if (over.id !== ROOT_END && parseSortable(over.id).type === "link") {
        const to = locate(items, over.id);
        if (from && to && from.container === to.container) {
          next = from.container === "root"
            ? arrayMove(items, from.index, to.index)
            : items.map((i) => (i.type === "collection" && i.id === from.container ? { ...i, links: arrayMove(i.links, from.index, to.index) } : i));
        }
      }
    }

    if (next !== items) setItems(next);
    if (JSON.stringify(buildReorderPayload(next)) === JSON.stringify(buildReorderPayload(before))) return;

    try {
      await reorderLinks(buildReorderPayload(next));
    } catch (err) {
      setItems(before);
      setError(apiError(err, "No se pudo guardar el nuevo orden.").message);
    }
  };

  const activeItem = activeId && (() => {
    const loc = locate(items, activeId);
    if (!loc) return null;
    if (parseSortable(activeId).type === "collection") return items[loc.index];
    return loc.container === "root" ? items[loc.index] : items.find((i) => i.id === loc.container).links[loc.index];
  })();

  const rowProps = { onSave: handleSaveLink, onDelete: handleDeleteLink, onMove: handleMoveLink };

  return (
    <div className="space-y-4 md:space-y-5">
      <div className="flex items-start gap-3 md:gap-4">
        {user?.avatar ? (
          <img src={user.avatar} alt="" className="h-12 w-12 rounded-full object-cover md:h-16 md:w-16" />
        ) : (
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-gradient font-display text-xl font-bold text-ink md:h-16 md:w-16 md:text-2xl">
            {(user?.name || user?.username || "?").charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-base font-bold md:text-lg">{user?.name || user?.username}</p>
          <p className="truncate text-sm text-ink/60">{user?.bio || "Aún no tienes bio"}</p>
          <div className="mt-1.5 flex items-center gap-2 text-ink/70">
            {user?.socials?.map((s) => <SocialIcon key={`${s.platform}-${s.url}`} platform={s.platform} icon={s.icon} size={16} />)}
            <button type="button" onClick={onEditHeader} className="inline-flex items-center gap-1 rounded-full bg-paper px-2.5 py-1 text-xs font-medium hover:bg-brand-100">
              <Pencil size={12} aria-hidden="true" /> Editar encabezado
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 md:gap-3">
        <button type="button" onClick={() => setModal({ step: "collection" })} className="flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-paper px-3 py-2 text-xs font-semibold md:gap-2 md:px-4 md:py-3 md:text-sm transition hover:bg-brand-100">
          <FolderPlus size={16} aria-hidden="true" /> <span className="md:hidden">Colección</span><span className="hidden md:inline">Agrega una colección</span>
        </button>
        <button type="button" onClick={() => setModal({ step: "pick" })} className="flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-ink px-3 py-2 text-xs font-semibold text-white transition hover:bg-ink/85 md:gap-2 md:px-4 md:py-3 md:text-sm">
          <Plus size={16} aria-hidden="true" /> Agrega
        </button>
      </div>

      {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-ink/20 px-6 py-12 text-center">
          <p className="font-display text-lg font-bold">Tu página está vacía</p>
          <p className="mt-1 text-sm text-ink/60">Pulsa «Agrega» para crear tu primer enlace o una colección.</p>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={collisionDetection}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <SortableContext items={rootIds} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {items.map((item) =>
                item.type === "collection" ? (
                  <CollectionCard
                    key={`collection:${item.id}`}
                    collection={item}
                    collections={collections}
                    onRename={handleRename}
                    onLayout={handleLayout}
                    onDelete={handleDeleteCollection}
                    onAdd={(collectionId) => setModal({ step: "link", collectionId })}
                    rowProps={rowProps}
                  />
                ) : (
                  <LinkRow key={`link:${item.id}`} link={item} collections={collections} {...rowProps} />
                ),
              )}
            </div>
          </SortableContext>
          {activeId && parseSortable(activeId).type === "link" && <div className="mt-3"><RootDropZone /></div>}
          <DragOverlay>
            {activeItem && (
              <div className="rounded-2xl border border-brand-600 bg-white px-4 py-3 text-sm font-semibold shadow-xl">
                {activeItem.title || activeItem.name}
              </div>
            )}
          </DragOverlay>
        </DndContext>
      )}

      {modal && (
        <AddModal
          collections={collections}
          initialStep={modal.step}
          initialCollectionId={modal.collectionId}
          onClose={() => setModal(null)}
          onCreateLink={handleCreateLink}
          onCreateCollection={handleCreateCollection}
        />
      )}
    </div>
  );
}
