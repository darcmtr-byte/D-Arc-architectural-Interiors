const fs = require("node:fs");
const path = require("node:path");

const root = __dirname;
const headingLevels = new Map(
  Array.from({ length: 6 }, (_, index) => [`h${index + 1}`, index + 1]),
);
const voidElements = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);
const namedEntities = {
  amp: "&",
  apos: "'",
  copy: "©",
  gt: ">",
  hellip: "…",
  ldquo: "“",
  lsquo: "‘",
  lt: "<",
  mdash: "—",
  nbsp: " ",
  ndash: "–",
  quot: '"',
  reg: "®",
  rdquo: "”",
  rsquo: "’",
  trade: "™",
};

function decodeEntities(value) {
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]+);/gi, (entity, name) => {
    if (name[0] === "#") {
      const codePoint = name[1].toLowerCase() === "x"
        ? Number.parseInt(name.slice(2), 16)
        : Number.parseInt(name.slice(1), 10);
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : entity;
    }
    return namedEntities[name.toLowerCase()] || entity;
  });
}

function normalizeText(value) {
  return value.replace(/\s+/g, " ").trim();
}

function slugify(value) {
  const ascii = value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return ascii.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
}

function attributeValue(attributes, name) {
  const match = attributes.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return match ? decodeEntities(match[1] || match[2] || match[3] || "") : "";
}

function parsePage(html) {
  const stack = [];
  const headings = [];
  const ids = [];
  const titleParts = [];
  let titleOpen = false;
  const source = html.replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, "");
  const tokenPattern = /<\/?([a-z][\w:-]*)\b([^>]*)>|([^<]+)/gi;
  let token;

  while ((token = tokenPattern.exec(source)) !== null) {
    if (token[3] !== undefined) {
      const text = decodeEntities(token[3]);
      if (titleOpen) titleParts.push(text);
      for (let index = stack.length - 1; index >= 0; index -= 1) {
        if (stack[index].heading) {
          stack[index].heading.parts.push(text);
          break;
        }
      }
      continue;
    }

    const tag = token[1].toLowerCase();
    const attributes = token[2];
    const isClosing = token[0][1] === "/";
    if (isClosing) {
      if (tag === "title") titleOpen = false;
      for (let index = stack.length - 1; index >= 0; index -= 1) {
        if (stack[index].tag === tag) {
          stack.length = index;
          break;
        }
      }
      continue;
    }

    const id = attributeValue(attributes, "id");
    if (id) ids.push(id);
    if (tag === "title") titleOpen = true;
    if (tag === "br") {
      for (let index = stack.length - 1; index >= 0; index -= 1) {
        if (stack[index].heading) {
          stack[index].heading.parts.push(" ");
          break;
        }
      }
    }

    let heading = null;
    if (headingLevels.has(tag)) {
      heading = {
        level: headingLevels.get(tag),
        parts: [],
        text: "",
        id,
        sectionIds: stack
          .filter((node) => node.tag === "section" && node.id)
          .map((node) => node.id),
      };
      headings.push(heading);
    }

    if (!voidElements.has(tag)) stack.push({ tag, id, heading });
  }

  headings.forEach((heading) => {
    heading.text = normalizeText(heading.parts.join(""));
  });

  return {
    title: normalizeText(titleParts.join("")),
    headings,
    ids,
  };
}

function headingTargetId(heading, usedIds) {
  if (heading.id) return heading.id;
  if (heading.sectionIds.length) return heading.sectionIds[heading.sectionIds.length - 1];

  const base = slugify(heading.text);
  let candidate = base;
  let suffix = 2;
  while (usedIds.has(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
  usedIds.add(candidate);
  return candidate;
}

function pageNameFromFile(name) {
  const pageName = path.parse(name).name
    .split(/[\s-]+/)
    .map((word) => word.toLowerCase() === "3d"
      ? "3D"
      : word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
  return pageName.startsWith("Blog ") ? pageName.slice(5) : pageName;
}

function navigationAliasesByPage() {
  const source = fs.readFileSync(path.join(root, "site-navigation.js"), "utf8");
  const aliases = new Map();
  const pairPattern = /\["([^"]+)",\s*"([^"]+)"\]/g;
  let match;

  while ((match = pairPattern.exec(source)) !== null) {
    const page = path.basename(decodeURIComponent(match[2])).toLowerCase();
    const pageAliases = aliases.get(page) || [];
    pageAliases.push(match[1]);
    aliases.set(page, pageAliases);
  }
  return aliases;
}

function buildIndex() {
  const pages = fs.readdirSync(root)
    .filter((name) => name.toLowerCase().endsWith(".html"))
    .sort((left, right) => left.localeCompare(right));
  const entries = [];
  const aliasesByPage = navigationAliasesByPage();

  pages.forEach((name) => {
    const parsed = parsePage(fs.readFileSync(path.join(root, name), "utf8"));
    const pageName = pageNameFromFile(name);
    const aliases = [...new Set([
      ...(aliasesByPage.get(name.toLowerCase()) || []),
      ...(name.toLowerCase() === "blog.html" ? ["D-Arc Blog", "Blog"] : []),
    ])];
    const pageTitle = parsed.title
      .split("|", 1)[0]
      .replace(/\bD-Arc Architectural Interiors\b/gi, "")
      .replace(/\s+/g, " ")
      .trim() || pageName;
    const headings = parsed.headings.filter((heading) => heading.text);
    const usedIds = new Set(parsed.ids);

    headings.forEach((heading) => {
      heading.targetId = headingTargetId(heading, usedIds);
    });

    const pageHeading = headings.find((heading) => heading.level === 1);
    entries.push({
      kind: "page",
      text: pageHeading ? pageHeading.text : pageName,
      pageName,
      aliases,
      pageTitle,
      path: name,
      targetId: pageHeading ? pageHeading.targetId : "",
      level: 1,
    });

    headings.forEach((heading) => {
      if (heading === pageHeading) return;
      entries.push({
        kind: "section",
        text: heading.text,
        pageName,
        aliases,
        pageTitle,
        path: name,
        targetId: heading.targetId,
        level: heading.level,
      });
    });
  });

  if (!entries.length) throw new Error(`No HTML pages found in ${root}`);
  const output = `window.DArcSearchIndex = ${JSON.stringify(entries, null, 2)};\n`;
  fs.writeFileSync(path.join(root, "search-index.js"), output, "utf8");
  return entries.length;
}

console.log(`Generated ${buildIndex()} search entries.`);
