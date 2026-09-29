export interface PreviewDocumentOptions {
  css: Array<string>;
  entryUrl: string;
  importMap: Record<string, string>;
}

function escapeClosingScript(value: string): string {
  return value.replaceAll("</script", String.raw`<\/script`);
}

export function createPreviewDocument(options: PreviewDocumentOptions): string {
  const { css, entryUrl, importMap } = options;
  const importMapJson = escapeClosingScript(
    JSON.stringify({ imports: importMap }),
  );
  const userCss = css.join("\n");

  return `<!doctype html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <script type="importmap">${importMapJson}</script>
    <style>
      *, *::before, *::after { box-sizing: border-box; }
      html, body { margin: 0; min-height: 100%; }
      body {
        font-family: ui-sans-serif, system-ui, sans-serif;
        background: #0e1116;
        color: #f4f1ea;
      }
      #app { min-height: 100vh; }
      #solid-runner-console {
        position: fixed;
        right: 0;
        bottom: 0;
        left: 0;
        z-index: 2147483647;
        max-height: 30vh;
        overflow: auto;
        padding: 8px 10px;
        border-top: 1px solid #3a4658;
        background: rgb(10 14 20 / 92%);
        color: #c5d0dc;
        font: 12px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace;
        white-space: pre-wrap;
      }
      #solid-runner-console:empty { display: none; }
      #solid-runner-console .error { color: #ff8e8e; }
      #solid-runner-console .warn { color: #ffd48a; }
      ${userCss}
    </style>
    <script>
      (() => {
        const write = (level, args) => {
          const root = document.getElementById("solid-runner-console");
          if (!root) return;
          const line = document.createElement("div");
          line.className = level;
          line.textContent = args
            .map((value) => {
              if (typeof value === "string") return value;
              try {
                return JSON.stringify(value);
              } catch {
                return String(value);
              }
            })
            .join(" ");
          root.appendChild(line);
          root.scrollTop = root.scrollHeight;
        };

        for (const level of ["log", "info", "warn", "error"]) {
          const original = console[level].bind(console);
          console[level] = (...args) => {
            original(...args);
            write(level === "info" ? "log" : level, args);
          };
        }

        window.addEventListener("error", (event) => {
          write("error", [event.message]);
        });
        window.addEventListener("unhandledrejection", (event) => {
          write("error", [event.reason]);
        });
      })();
    </script>
  </head>
  <body>
    <div id="app"></div>
    <div id="solid-runner-console" aria-live="polite"></div>
    <script type="module" src="${escapeClosingScript(entryUrl)}"></script>
  </body>
</html>`;
}
