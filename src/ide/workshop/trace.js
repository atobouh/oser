import { parser } from "@lezer/cpp";

export const demo = [
  "#include <stdlib.h>",
  "",
  "int main(void) {",
  "    int count = 7;",
  "    int *alias = &count;",
  "    int *items = calloc(2, sizeof *items);",
  "    if (!items) return 1;",
  "    items[0] = count;",
  "    *alias += 5;",
  "    items[1] = count;",
  "    free(items);",
  "    items = NULL;",
  "    return 0;",
  "}",
].join("\n");

// Trace an instrumented copy inside the sandbox. Record the object
// representation, never evaluate a user's expression twice or follow an
// arbitrary pointer. Keep the trace finite even when a loop runs for hours.
const runtime = String.raw`
#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>
static unsigned ws_frames;
typedef struct { uintptr_t ptr; size_t size; int freed; } ws_block;
static ws_block ws_blocks[16];
static void *ws_track(void *p, size_t n) {
  if (p) for (int i=0;i<16;i++) if (!ws_blocks[i].ptr || ws_blocks[i].freed) {
    ws_blocks[i]=(ws_block){(uintptr_t)p,n,0};
    break;
  }
  return p;
}
static void ws_forget(uintptr_t p) {
  for(int i=0;i<16;i++)
    if (!ws_blocks[i].freed && ws_blocks[i].ptr==p)
      ws_blocks[i].freed=1;
}
static void *ws_malloc(size_t n) { return ws_track(malloc(n),n); }
static void *ws_calloc(size_t n,size_t s) { return ws_track(calloc(n,s),n*s); }
static void ws_free(void *p) { if (p) ws_forget((uintptr_t)p); free(p); }
static void *ws_realloc(void *p,size_t n) {
  uintptr_t prev=(uintptr_t)p;
  void *next=realloc(p,n);
  if (prev && (next || !n)) ws_forget(prev);
  return ws_track(next,n);
}
static void ws_value(const char *name,const char *type,const void *p,size_t n,int freed) {
  const unsigned char *bytes=p;
  char data[49];
  unsigned k=0;
  if(!freed) for(unsigned i=0;i<n && i<24;i++){
    data[k++]="0123456789abcdef"[bytes[i]>>4];
    data[k++]="0123456789abcdef"[bytes[i]&15];
  }
  data[k]=0;
  fprintf(stderr,"\036V|%s|%s|%u|%u|%s\037",name,type,(unsigned)(uintptr_t)p,(unsigned)n,data);
}
static void ws_begin(unsigned line) {
  ++ws_frames;
  fprintf(stderr,"\036L|%u\037",line);
  for(int i=0;i<16;i++) {
    ws_block *b=&ws_blocks[i];
    if(b->ptr && b->freed!=2) {
      ws_value("@",b->freed?"freed":"heap",(const void *)b->ptr,b->size,b->freed);
      if(b->freed)b->freed=2;
    }
  }
}
#line 1 "main.c"
`;

function children(node) {
  const result = [];
  for (let n = node.firstChild; n; n = n.nextSibling) result.push(n);
  return result;
}
function variables(node, text, locals) {
  const parts = children(node);
  if (
    parts.some((p) =>
      ["typedef", "static", "extern", "register", "volatile"].includes(p.name),
    )
  )
    return;
  const base = parts.find((p) =>
    /^(PrimitiveType|TypeIdentifier|SizedTypeSpecifier|StructSpecifier|EnumSpecifier)$/.test(
      p.name,
    ),
  );
  if (!base) return;
  const type = text(base).replace(/\s+/g, " ");
  if (!/^[\w ]+$/.test(type)) return;
  for (const part of parts) {
    let decl = part.name === "InitDeclarator" ? part.firstChild : part;
    let suffix = "";
    while (
      decl &&
      ["PointerDeclarator", "ArrayDeclarator"].includes(decl.name)
    ) {
      suffix += decl.name === "PointerDeclarator" ? "*" : "[]";
      decl = decl.firstChild;
    }
    if (decl?.name !== "Identifier") continue;
    const name = text(decl);
    if (!/^[a-zA-Z_]\w*$/.test(name)) continue;
    // Uninitialized or shadowing declarations must mask an outer name.
    locals.delete(name);
    locals.set(name, {
      type: type + suffix,
      initialized:
        part.name === "InitDeclarator" || node.name === "ParameterDeclaration",
    });
  }
}

export function instrument(source) {
  if (source.length > 100000)
    throw Error("Trace a shorter file (up to 100,000 characters).");
  const tree = parser.parse(source);
  const text = (node) => source.slice(node.from, node.to);
  const main = children(tree.topNode).find(
    (n) =>
      n.name === "FunctionDefinition" &&
      text(
        n.getChild("FunctionDeclarator")?.getChild("Identifier") || {
          from: 0,
          to: 0,
        },
      ) === "main",
  );
  if (!main) throw Error("Add a main function to trace this C program.");
  const edits = [];
  const lines = [0];
  for (const m of source.matchAll(/\n/g)) lines.push(m.index + 1);
  function sample(at, offset, locals) {
    const line = lines.findLastIndex((pos) => pos <= offset) + 1;
    const writes = [...locals]
      .filter(([, info]) => info.initialized)
      .slice(-16)
      .map(
        ([name, { type }]) =>
          'ws_value("' +
          name +
          '","' +
          type +
          '",(const void*)&' +
          name +
          ",sizeof(" +
          name +
          "),0);",
      );
    edits.push({
      at,
      insert:
        " if(ws_frames<120){ws_begin(" + line + ");" + writes.join("") + "} ",
    });
  }
  const params = new Map();
  for (const p of main
    .getChild("FunctionDeclarator")
    .getChild("ParameterList")
    .getChildren("ParameterDeclaration"))
    variables(p, text, params);
  function walk(node, outer) {
    const locals = new Map(outer);
    for (const child of children(node)) {
      if (node.name === "CompoundStatement") {
        if (child.name === "Declaration") variables(child, text, locals);
        const assigned = child.getChild("AssignmentExpression")?.firstChild;
        if (assigned?.name === "Identifier") {
          const name = text(assigned);
          const info = locals.get(name);
          if (info) locals.set(name, { ...info, initialized: true });
        }
        if (["Declaration", "ExpressionStatement"].includes(child.name))
          sample(child.to, child.to - 1, locals);
        if (child.name === "ReturnStatement")
          sample(child.from, child.from, locals);
      } else if (node.name === "ForStatement" && child.name === "Declaration")
        variables(child, text, locals);
      if (
        child.name === "CompoundStatement" ||
        child.name.endsWith("Statement")
      )
        walk(child, locals);
    }
  }
  const body = main.getChild("CompoundStatement");
  sample(body.from + 1, body.from, params);
  walk(body, params);
  tree.iterate({
    enter(node) {
      if (node.name !== "CallExpression") return;
      const fn = node.node.firstChild;
      if (
        fn?.name === "Identifier" &&
        /^(malloc|calloc|free|realloc)$/.test(text(fn))
      )
        edits.push({ at: fn.from, insert: "ws_" });
    },
  });
  edits.sort((a, b) => a.at - b.at);
  const pieces = [runtime];
  let cursor = 0;
  for (const { at, insert } of edits) {
    pieces.push(source.slice(cursor, at), insert);
    cursor = at;
  }
  pieces.push(source.slice(cursor));
  return pieces.join("");
}

export const hex = (n) => "0x" + n.toString(16).padStart(8, "0");
export function display(type, bytes) {
  if (type === "freed") return "Released";
  if (!bytes) return "—";
  const data = new DataView(
    Uint8Array.from(bytes.match(/../g), (s) => parseInt(s, 16)).buffer,
  );
  const n = data.byteLength;
  if (type.endsWith("*") && n === 4)
    return data.getUint32(0, true) ? hex(data.getUint32(0, true)) : "NULL";
  if (type === "float" && n === 4) return String(data.getFloat32(0, true));
  if (type === "double" && n === 8) return String(data.getFloat64(0, true));
  if (!/heap|\[\]|struct/.test(type) && [1, 2, 4, 8].includes(n)) {
    const signed = !/unsigned|^u?size_t|^uint/.test(type);
    const method =
      "get" + (n === 8 ? "Big" : "") + (signed ? "Int" : "Uint") + n * 8;
    return String(data[method](0, true));
  }
  return bytes.match(/../g).join(" ");
}
export function decode(stderr) {
  const frames = [];
  let frame;
  const errors = stderr.replace(/\x1e([^\x1f]*)\x1f/g, (_, data) => {
    const [kind, name, type, address, size, bytes] = data.split("|");
    if (kind === "L") {
      frame = { line: Number(name), locals: [], heap: [] };
      frames.push(frame);
    } else if (kind === "V" && frame) {
      const value = display(type, bytes);
      const row = {
        name,
        type,
        address: Number(address),
        size: Number(size),
        bytes,
        value,
      };
      (name === "@" ? frame.heap : frame.locals).push(row);
    }
    return "";
  });
  const releases = new Set();
  for (const step of frames) {
    for (const h of step.heap) {
      if (h.type === "freed") releases.add(h.address);
      else releases.delete(h.address);
    }
    for (const item of step.locals) {
      if (!item.type.endsWith("*") || item.value === "NULL") continue;
      const address = Number(item.value);
      const block = [...step.locals, ...step.heap].find(
        (b) => address >= b.address && address < b.address + b.size,
      );
      if (block) {
        const offset = address - block.address;
        item.target =
          (block.name === "@" ? block.type : block.name) +
          (offset ? " + " + offset : "");
        if (
          block.type === "heap" &&
          /^(?:unsigned )?int\*$/.test(item.type) &&
          block.bytes.length >= offset * 2 + 8
        )
          item.target +=
            " · " +
            display(
              item.type.slice(0, -1),
              block.bytes.slice(offset * 2, offset * 2 + 8),
            );
      } else if (releases.has(address)) item.target = "freed";
    }
  }
  return { frames, errors };
}
