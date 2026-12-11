import assert from "node:assert";
import test from "node:test";
import { buildReorderPayload, locate, moveLink } from "./tree.js";

const tree = () => [
  { type: "link", id: 1, title: "a" },
  { type: "collection", id: 7, name: "C", links: [{ type: "link", id: 2, separator_id: 7 }] },
];

test("locate encuentra links sueltos, de colección y colecciones", () => {
  assert.deepStrictEqual(locate(tree(), "link:1"), { container: "root", index: 0 });
  assert.deepStrictEqual(locate(tree(), "link:2"), { container: 7, index: 0 });
  assert.deepStrictEqual(locate(tree(), "collection:7"), { container: "root", index: 1 });
});

test("moveLink cambia de contenedor y actualiza separator_id", () => {
  const moved = moveLink(tree(), 1, 7);
  assert.strictEqual(moved.length, 1);
  assert.deepStrictEqual(moved[0].links.map((l) => l.id), [2, 1]);
  assert.strictEqual(moved[0].links[1].separator_id, 7);
  const out = moveLink(tree(), 2, "root", 0);
  assert.strictEqual(out[0].id, 2);
  assert.strictEqual(out[0].separator_id, null);
});

test("buildReorderPayload numera raíz y colecciones por separado", () => {
  assert.deepStrictEqual(buildReorderPayload(tree()), [
    { id: 1, type: "link", position: 0, separator_id: null },
    { id: 7, type: "collection", position: 1 },
    { id: 2, type: "link", position: 0, separator_id: 7 },
  ]);
});
