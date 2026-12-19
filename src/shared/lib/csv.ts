/** Quotes a CSV field when it holds a comma, a quote or a line break (RFC 4180). */
const csvField = (value: string | number | null) => {
  const text = value === null ? "" : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

export function toCsv(rows: readonly (readonly (string | number | null)[])[]) {
  return rows.map((row) => row.map(csvField).join(",")).join("\r\n");
}

/** Saves text as a file through a temporary link (browser only). */
export function downloadTextFile(
  fileName: string,
  content: string,
  type = "text/csv;charset=utf-8",
) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
