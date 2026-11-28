/**
 * The weekly sleep report as a printable page, turned into a PDF the parent can
 * save or send. Every value arrives already translated and formatted, so this
 * only lays it out.
 */

export interface SleepReportDocument {
  /** BCP 47 code for the page, so hyphenation and quotes follow the language. */
  language: string;
  title: string;
  childName?: string;
  period: string;
  summary: { label: string; value: string }[];
  summaryHint: string;
  methodsTitle: string;
  /** Column headings: method, usual time, number of records. */
  methodHeaders: [string, string, string];
  methods: { label: string; typical: string; count: number }[];
  /** Shown instead of the methods table when no method was marked. */
  noMethods: string;
  /** Shown instead of everything else when the week holds no sleep data. */
  empty?: string;
  footer: string;
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const pad2 = (value: number) => String(value).padStart(2, '0');

/** e.g. `dozumi-sleep-report-2026-11-16.pdf`, named after the week's first day. */
export function sleepReportFileName(weekStartMs: number): string {
  const date = new Date(weekStartMs);
  return `dozumi-sleep-report-${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}.pdf`;
}

export function sleepReportHtml(doc: SleepReportDocument): string {
  const text = escapeHtml;
  const subtitle = [doc.childName, doc.period].filter(Boolean).map((part) => text(part!)).join(' · ');

  const body = doc.empty
    ? `<p class="hint">${text(doc.empty)}</p>`
    : `
      <table class="summary">
        ${doc.summary
          .map(
            (row) =>
              `<tr><th scope="row">${text(row.label)}</th><td>${text(row.value)}</td></tr>`,
          )
          .join('')}
      </table>
      <p class="hint">${text(doc.summaryHint)}</p>
      <h2>${text(doc.methodsTitle)}</h2>
      ${
        doc.methods.length
          ? `<table class="methods">
              <thead><tr>${doc.methodHeaders
                .map((heading) => `<th scope="col">${text(heading)}</th>`)
                .join('')}</tr></thead>
              <tbody>${doc.methods
                .map(
                  (row) =>
                    `<tr><td>${text(row.label)}</td><td>${text(row.typical)}</td><td>${row.count}</td></tr>`,
                )
                .join('')}</tbody>
            </table>`
          : `<p class="hint">${text(doc.noMethods)}</p>`
      }`;

  return `<!DOCTYPE html>
<html lang="${text(doc.language)}">
<head>
<meta charset="utf-8">
<title>${text(doc.title)}</title>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: -apple-system, "Helvetica Neue", Roboto, Arial, sans-serif;
    color: #1F1B2E;
    font-size: 13px;
    line-height: 1.45;
  }
  h1 { font-size: 24px; margin: 0 0 4px; }
  h2 { font-size: 16px; margin: 28px 0 10px; }
  .subtitle { color: #6B6680; margin: 0 0 24px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 9px 0; border-bottom: 1px solid #E6E3EF; text-align: left; }
  .summary th { font-weight: 600; }
  .summary td { text-align: right; font-weight: 600; font-variant-numeric: tabular-nums; }
  .methods thead th { color: #6B6680; font-weight: 500; font-size: 12px; }
  .methods td:first-child { font-weight: 600; }
  .methods th:not(:first-child), .methods td:not(:first-child) {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .hint { color: #6B6680; margin: 10px 0 0; }
  footer { margin-top: 36px; color: #9A95AD; font-size: 11px; }
</style>
</head>
<body>
  <h1>${text(doc.title)}</h1>
  <p class="subtitle">${subtitle}</p>
  ${body}
  <footer>${text(doc.footer)}</footer>
</body>
</html>`;
}
