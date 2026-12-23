// Favor whole names and adjacent letters, then allow omitted letters.
function score(text, word) {
  const exact = text.indexOf(word);
  if (exact !== -1)
    return (text === word ? 0 : exact === 0 ? 1 : 4) + exact / 100;
  let last = -1,
    first;
  for (const c of word) {
    last = text.indexOf(c, last + 1);
    if (last < 0) return Infinity;
    first ??= last;
  }
  return 16 + last - first - word.length + first / 100;
}

export function search(rows, query, kind = "All") {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = [];
  for (const row of rows) {
    if (kind !== "All" && row.kind !== kind) continue;
    const title = row.title.toLowerCase();
    const context = (
      row.kind +
      " " +
      row.detail +
      " " +
      (row.keywords || "")
    ).toLowerCase();
    let rank = 0;
    for (const word of words)
      rank += Math.min(
        row.slug === word ? 0 : score(title, word),
        context.includes(word) ? 9 : Infinity,
      );
    if (isFinite(rank)) matches.push({ rank, row });
  }
  return matches
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 80)
    .map((m) => m.row);
}
