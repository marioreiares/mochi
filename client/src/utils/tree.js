// Operaciones puras sobre el árbol del editor: raíz = [links sueltos y colecciones{links}]
export const parseSortable = (sid) => {
  const [type, id] = String(sid).split(":");
  return { type, id: Number(id) };
};

export function locate(items, sid) {
  const { type, id } = parseSortable(sid);
  if (type === "collection") {
    const index = items.findIndex((i) => i.type === "collection" && i.id === id);
    return index < 0 ? null : { container: "root", index };
  }
  const rootIndex = items.findIndex((i) => i.type === "link" && i.id === id);
  if (rootIndex >= 0) return { container: "root", index: rootIndex };
  for (const c of items) {
    if (c.type !== "collection") continue;
    const index = c.links.findIndex((l) => l.id === id);
    if (index >= 0) return { container: c.id, index };
  }
  return null;
}

export function removeLink(items, id) {
  let link = null;
  const keep = (l) => (l.id === id && l.type !== "collection" ? ((link = l), false) : true);
  const next = items
    .filter((i) => (i.type === "collection" ? true : keep(i)))
    .map((i) => (i.type === "collection" ? { ...i, links: i.links.filter((l) => (l.id === id ? ((link = l), false) : true)) } : i));
  return { link, next };
}

export function insertLink(items, link, container, index) {
  const placed = { ...link, separator_id: container === "root" ? null : container };
  const put = (list) => {
    const copy = [...list];
    copy.splice(index ?? copy.length, 0, placed);
    return copy;
  };
  if (container === "root") return put(items);
  return items.map((i) => (i.type === "collection" && i.id === container ? { ...i, links: put(i.links) } : i));
}

// Mueve un link a otro contenedor (al final si no se da index)
export function moveLink(items, id, container, index) {
  const { link, next } = removeLink(items, id);
  return link ? insertLink(next, link, container, index) : items;
}

// Payload completo para PUT /links/reorder
export function buildReorderPayload(items) {
  const payload = items.map((item, position) =>
    item.type === "collection"
      ? { id: item.id, type: "collection", position }
      : { id: item.id, type: "link", position, separator_id: null },
  );
  for (const c of items) {
    if (c.type === "collection") c.links.forEach((l, position) => payload.push({ id: l.id, type: "link", position, separator_id: c.id }));
  }
  return payload;
}
