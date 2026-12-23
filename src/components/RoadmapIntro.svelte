<script lang="ts">
  import { discord } from "../ide/catalog";
  import Icon from "../ide/Icon.svelte";

  let thanks: HTMLDialogElement;
</script>

<div class="intro">
  <h2>Open Systems Engineering Roadmap</h2>
  <p>
    A roadmap of projects, with mini projects, concepts, and sources to guide you through learning
    to become a systems engineer
  </p>
  <div class="credit">
    Created by <a
      class="creditLink"
      href="https://www.youtube.com/@gabe_sampson"
      target="_blank"
      rel="noopener noreferrer"
    >
      Gabe Sampson
    </a>
    and
    <button class="community" onclick={() => thanks.showModal()} aria-haspopup="dialog">
      the community
    </button>
    <div>Free and open source forever</div>
  </div>
</div>

<dialog bind:this={thanks} aria-label="Community thanks">
  <div class="heading">
    <h2>Thank you, community!</h2>
    <button aria-label="Close community thanks" onclick={() => thanks.close()}>
      <Icon name="close" />
    </button>
  </div>
  <p>
    Thanks to <strong>Robert Vandrovec</strong>, <strong>Deemonkey</strong>,
    <strong>Ben Kyd</strong>, <strong>Ashwin</strong>, and everyone in the chat :)
  </p>
  <p>
    Join the Systems Programming Journey community to share what you’re building and learn with us.
  </p>
  <a class="creditLink join" href={discord} target="_blank" rel="noopener noreferrer">
    Join Discord <Icon name="external" />
  </a>
</dialog>

<style>
  .intro {
    margin: 2px 8px 16px;
    text-wrap: pretty;
  }
  h2 {
    margin: 0;
    font:
      650 16px/1.35 system-ui,
      sans-serif;
    letter-spacing: -0.02em;
    color: var(--text);
  }
  .intro h2 {
    color: var(--accent-text);
  }
  .intro p,
  dialog p {
    margin: 6px 0 10px;
    color: var(--soft);
    line-height: 1.52;
    font-size: 13px;
  }
  .credit {
    font-size: 12px;
    color: var(--muted);
    line-height: 1.6;
  }
  .intro .community,
  .intro .creditLink {
    color: var(--accent-text);
    font: inherit;
    display: inline;
    padding: 0;
    background: none;
    height: auto;
    text-decoration: none;
  }
  .intro :is(.creditLink, .community):hover {
    color: var(--accent-text);
    text-decoration: underline;
    text-underline-offset: 3px;
    background: transparent;
  }
  dialog {
    margin: auto;
    width: min(385px, 92vw);
    background: var(--bar);
    color: var(--text);
    padding: 18px 22px 22px;
    border: 1px solid var(--border);
    border-radius: 10px;
  }
  .heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 0 -6px 10px 0;
  }
  dialog strong {
    color: var(--text);
    font-weight: 600;
  }
  dialog .join {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 7px 12px;
    border-radius: 5px;
    margin-top: 5px;
    background: var(--accent-text);
    color: var(--base);
    font-size: 13px;
    font-weight: 650;
    text-decoration: none;
  }
  dialog .join:hover {
    filter: brightness(1.08);
  }
  .join :global(svg) {
    width: 14px;
    height: 14px;
  }
</style>
