// A single metric reference for every storey and every map presentation.
export const GRID_METRES = 25;
export function columnName(index) {
  if (!Number.isInteger(index) || index < 0) return '';
  let name = '';
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26))
    name = String.fromCharCode(65 + (n - 1) % 26) + name;
  return name;
}
export function gridCell(x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0) return null;
  const col = Math.floor(x / GRID_METRES), row = Math.floor(y / GRID_METRES);
  return { col, row, x: col * GRID_METRES, y: row * GRID_METRES, name: columnName(col) + (row + 1) };
}
export const gridName = (x, y) => gridCell(x, y)?.name || '';
