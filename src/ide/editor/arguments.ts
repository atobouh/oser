// Split arguments locally. No shell expansion, substitutions or redirects.
export function parseArgs(text: string): string[] {
  const args = [];
  let word = "",
    quote = "",
    started = false;
  for (let i = 0; i < text.length; ++i) {
    const ch = text[i],
      next = text[i + 1];
    if (!quote && /\s/.test(ch)) {
      if (started) args.push(word);
      word = "";
      started = false;
      continue;
    }
    started = true;
    if (ch === quote) quote = "";
    else if (!quote && (ch === '"' || ch === "'")) quote = ch;
    else if (
      ch === "\\" &&
      quote !== "'" &&
      next &&
      (next === "\\" ||
        next === '"' ||
        (!quote && (next === "'" || /\s/.test(next))))
    )
      word += text[++i];
    else word += ch;
  }
  if (quote)
    throw new Error(
      quote === "'" ? "Close the single quote." : "Close the double quote.",
    );
  if (started) args.push(word);
  return args;
}
