<script lang="ts">
  import { github, label, type Page } from "./catalog";
  let { page, title }: { page?: Page; title: string } = $props();
  let issue = $derived(
    page?.file ? (page.position ? label(page) + " · " : "") + page.title : title,
  );
</script>

<div class="siteFooter">
  <a href={github + "/edit/main/" + (page?.edit || "curriculum/" + (page?.file || "README.md"))}>Edit this page</a> ·
  <a href={github + "/issues/new?template=content.yml&title=" + encodeURIComponent(issue + " — ")}>
    Suggest a change
  </a>
  <p>
    Download <a href="/systems-engineering-roadmap.md" download>Markdown</a> ·
    <a href="/systems-engineering-roadmap.zip" download>Obsidian ZIP</a>
  </p>
  <p>
    OSER · Gabriel Sampson and contributors · <a
      href="https://creativecommons.org/licenses/by/4.0/"
    >
      CC BY 4.0
    </a>
    · <a href="/privacy/">Privacy</a>
  </p>
</div>
