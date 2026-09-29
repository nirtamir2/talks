export interface BuildResult {
  dispose: () => void;
  entryUrl: string;
  importMap: Record<string, string>;
}

export interface BuildOptions {
  dependencies: Record<string, string>;
  entry: string;
  files: Record<string, string>;
}

const RUNTIME_PACKAGES = new Set([
  "@solidjs/signals",
  "@solidjs/web",
  "seroval-plugins",
  "seroval",
  "solid-js",
  "react",
  "react-dom",
]);

function normalizePath(path: string): string {
  const parts: Array<string> = [];
  for (const part of path.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") parts.pop();
    else parts.push(part);
  }
  return `/${parts.join("/")}`;
}

function dirname(path: string): string {
  const index = path.lastIndexOf("/");
  return index <= 0 ? "/" : path.slice(0, index);
}

function resolveLocal(
  from: string,
  specifier: string,
  files: Record<string, string>,
): string | null {
  if (!specifier.startsWith(".")) return null;

  const base = normalizePath(`${dirname(from)}/${specifier}`);
  const candidates = [
    base,
    `${base}.tsx`,
    `${base}.ts`,
    `${base}.jsx`,
    `${base}.js`,
    `${base}.mjs`,
    `${base}.cjs`,
    `${base}/index.tsx`,
    `${base}/index.ts`,
    `${base}/index.jsx`,
    `${base}/index.js`,
  ];

  for (const candidate of candidates) {
    if (Object.hasOwn(files, candidate)) return candidate;
  }

  return null;
}

function rewriteSpecifiers(
  code: string,
  context: {
    files: Record<string, string>;
    from: string;
    resolveUrl: (path: string) => string;
  },
): string {
  const replaceMatch = (match: string, ...groups: Array<string>): string => {
    const [head, quote, specifier] = groups as [string, string, string];
    const resolved = resolveLocal(context.from, specifier, context.files);
    if (!resolved) return match;
    return `${head}${quote}${context.resolveUrl(resolved)}${quote}`;
  };

  return code.replaceAll(
    /(\bfrom\s+|\bimport\s*\(\s*|\bimport\s+|\bexport\s+from\s+)(['"])([^'"\n]+)\2/gu,
    replaceMatch,
  );
}

function toImportMap(
  dependencies: Record<string, string>,
): Record<string, string> {
  const imports: Record<string, string> = {};

  for (const [name, version] of Object.entries(dependencies)) {
    if (name.startsWith("babel-") || name.startsWith("@babel/")) continue;
    if (
      !RUNTIME_PACKAGES.has(name) &&
      !name.startsWith("solid-js") &&
      !name.startsWith("@solidjs/")
    ) {
      continue;
    }

    const clean = version.replace(/^[\^~]/u, "");
    const external =
      name.startsWith("@solidjs/") || name === "solid-js"
        ? "&external=solid-js"
        : name === "react-dom"
          ? "&external=react"
          : "";
    imports[name] = `https://esm.sh/${name}@${clean}?target=es2022${external}`;
    if (name.startsWith("@") || !name.includes("/")) {
      imports[`${name}/`] = `https://esm.sh/${name}@${clean}/`;
    }
    if (name === "react") {
      imports["react/jsx-runtime"] =
        `https://esm.sh/react@${clean}/jsx-runtime?target=es2022&external=react`;
    }
    if (name === "react-dom") {
      imports["react-dom/client"] =
        `https://esm.sh/react-dom@${clean}/client?target=es2022&external=react`;
    }
  }

  if (!imports["solid-js"]) {
    imports["solid-js"] = "https://esm.sh/solid-js@2.0.0-rc.2?target=es2022";
    imports["solid-js/"] = "https://esm.sh/solid-js@2.0.0-rc.2/?target=es2022";
  }

  if (!imports["@solidjs/web"]) {
    imports["@solidjs/web"] =
      "https://esm.sh/@solidjs/web@2.0.0-rc.2?target=es2022&external=solid-js";
    imports["@solidjs/web/"] =
      "https://esm.sh/@solidjs/web@2.0.0-rc.2/?target=es2022&external=solid-js";
  }

  return imports;
}

export function buildDemoModules(
  options: BuildOptions,
  compile: (path: string, source: string) => string,
): BuildResult {
  const { dependencies, entry, files } = options;
  const urls = new Map<string, string>();
  const pending = new Set<string>();

  const revoke = (path: string): void => {
    const url = urls.get(path);
    if (url?.startsWith("blob:")) URL.revokeObjectURL(url);
    urls.delete(path);
  };

  const dispose = (): void => {
    for (const path of urls.keys()) revoke(path);
  };

  const buildModule = (path: string): string => {
    const existing = urls.get(path);
    if (existing) return existing;

    if (pending.has(path)) {
      throw new TypeError(`Circular import involving ${path}.`);
    }
    pending.add(path);

    const source = files[path];
    if (source === undefined) {
      throw new TypeError(`Missing file ${path}.`);
    }

    const moduleSource = path.endsWith(".css")
      ? `const style = document.createElement("style");\nstyle.textContent = ${JSON.stringify(source)};\ndocument.head.appendChild(style);\nexport default {};\n`
      : rewriteSpecifiers(compile(path, source), {
          files,
          from: path,
          resolveUrl: buildModule,
        });

    // Opaque-origin sandboxes cannot load blob URLs owned by the parent.
    // Self-contained modules keep editable code isolated from the slide page.
    const url = `data:text/javascript;charset=utf-8,${encodeURIComponent(moduleSource).replaceAll("'", "%27")}`;
    urls.set(path, url);
    pending.delete(path);
    return url;
  };

  try {
    const entryPath = normalizePath(entry);
    if (!Object.hasOwn(files, entryPath)) {
      throw new TypeError(`Entry file ${entryPath} is missing from this step.`);
    }

    return {
      dispose,
      entryUrl: buildModule(entryPath),
      importMap: toImportMap(dependencies),
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
