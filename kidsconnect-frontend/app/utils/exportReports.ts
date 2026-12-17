function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const escHtml = (v: unknown) =>
  String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function exportToExcelCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escCsv = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`
  const lines = [headers.map(escCsv).join(';'), ...rows.map((r) => r.map(escCsv).join(';'))]
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' })
  downloadBlob(blob, filename.endsWith('.csv') ? filename : `${filename}.csv`)
}

function buildReportHtml(title: string, summary: [string, string | number][], headers: string[], rows: (string | number)[][]) {
  const sumHtml = summary.map(([k, v]) => `<tr><td><b>${escHtml(k)}</b></td><td>${escHtml(v)}</td></tr>`).join('')
  const headHtml = headers.map((h) => `<th>${escHtml(h)}</th>`).join('')
  const bodyHtml = rows.map((r) => `<tr>${r.map((c) => `<td>${escHtml(c)}</td>`).join('')}</tr>`).join('')
  return `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>${escHtml(title)}</title>
  <style>
    body{font-family:Arial,sans-serif;color:#111;padding:24px;font-size:13px}
    h1{font-size:18px;margin:0 0 8px} .meta{color:#555;margin-bottom:16px}
    table{width:100%;border-collapse:collapse;margin:12px 0 20px}
    th,td{border:1px solid #888;padding:6px 8px;text-align:left} th{background:#eef2f7}
  </style></head><body>
  <h1>${escHtml(title)}</h1>
  <div class="meta">Сформировано в ИС KidsConnect: ${new Date().toLocaleString('ru-RU')}</div>
  ${summary.length ? `<table><tbody>${sumHtml}</tbody></table>` : ''}
  <table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table>
  </body></html>`
}

export function exportToWordDoc(filename: string, title: string, summary: [string, string | number][], headers: string[], rows: (string | number)[][]) {
  const html = buildReportHtml(title, summary, headers, rows)
  const blob = new Blob(['\uFEFF' + html], { type: 'application/msword;charset=utf-8' })
  downloadBlob(blob, filename.endsWith('.doc') ? filename : `${filename}.doc`)
}

export function exportToPdfPrint(title: string, summary: [string, string | number][], headers: string[], rows: (string | number)[][]) {
  const w = window.open('', '_blank', 'width=960,height=700')
  if (!w) return
  w.document.write(buildReportHtml(title, summary, headers, rows))
  w.document.close()
  w.focus()
  setTimeout(() => w.print(), 250)
}