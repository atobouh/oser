// Spaced review of the curriculum's own questions. A card you get right comes back
// later each time; a card you miss is asked once more and returns tomorrow.
export const GAPS = [0, 1, 3, 7, 16, 35];

export const today = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

export function addDays(day, n) {
  const [y, m, d] = day.split("-").map(Number);
  return today(new Date(y, m - 1, d + n));
}

export function addCards(cards, ids, day = today()) {
  let added = 0;
  for (const id of ids)
    if (!cards[id]) {
      cards[id] = { box: 0, due: day };
      added++;
    }
  return added;
}

export const due = (cards, day = today()) => Object.keys(cards).filter((id) => cards[id].due <= day).sort((a, b) => cards[a].due.localeCompare(cards[b].due) || cards[b].box - cards[a].box);

export function grade(card, got, day = today()) {
  const box = got ? Math.min(GAPS.length - 1, card.box + 1) : 0;
  return { box, due: addDays(day, got ? GAPS[box] : 1) };
}
