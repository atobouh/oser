// Only split the known, trusted Markdown rendering. Keep any extra paragraphs
// (optional exercises, warnings, etc.) with their original section.
export function lessonSections(html: string) {
  const parts = html.match(
    /^<h2>Description<\/h2>(.*?)<h2>(Example|Expected behavior)<\/h2>(.*?)<h2>Concepts to learn<\/h2>(.*?)<p><strong>Scope<\/strong> — (.*)<\/p>\s*$/s,
  );
  if (!parts) return;
  const [, description, outputTitle, output, concepts, scope] = parts;
  return { description, outputTitle, output, concepts, scope };
}

// Group citations inside their source paragraph so column changes never
// separate a reference from the concept it belongs to.
export function groupReading(html: string) {
  return html.replace(/<p>(.*?)<\/p>/gs, (paragraph, body: string) => {
    const start = body.search(
      /<br><strong>(?:Books?|Book background|Manual|Also)<\/strong>/,
    );
    if (start === -1) return paragraph;
    return `<p><span class="explanation">${body.slice(0, start)}</span><span class="reading">${body.slice(start + 4)}</span></p>`;
  });
}
