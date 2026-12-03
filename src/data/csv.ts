// Minimal CSV reader (RFC 4180): commas, quoted fields, "" escapes, CRLF or LF line ends.
// Written here instead of adding a dependency; spreadsheet apps quote cells that contain commas.

export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false
  const src = text.replace(/^\uFEFF/, '') // drop BOM added by Excel/Numbers

  for (let i = 0; i < src.length; i++) {
    const ch = src[i]
    if (inQuotes) {
      if (ch === '"' && src[i + 1] === '"') {
        field += '"'
        i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        field += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(field)
      field = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else {
      field += ch
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field)
    rows.push(row)
  }
  // Drop fully empty lines (e.g. trailing blank rows from a spreadsheet).
  return rows.filter((r) => r.some((cell) => cell.trim() !== ''))
}

/** Turns rows into objects keyed by the header row. Missing cells become ''. */
export function csvToRecords(text: string): { header: string[]; records: Record<string, string>[] } {
  const [header = [], ...body] = parseCsv(text)
  const keys = header.map((h) => h.trim())
  const records = body.map((cells) => Object.fromEntries(keys.map((k, i) => [k, (cells[i] ?? '').trim()])))
  return { header: keys, records }
}

/** One CSV line; a cell with a comma, quote or line break is quoted, quotes are doubled (RFC 4180). */
export function toCsvLine(cells: readonly string[]): string {
  return cells.map((c) => (/[",\r\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(',')
}
