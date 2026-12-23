<script>
  import Icon from "../Icon.svelte";
  let { language } = $props();
  const names = { c: "C", cpp: "C++", zig: "Zig", rs: "Rust" };
  const version = "0.17.1";
  let trigger, menu;
  let expanded = $state(false);
  let current = $derived(language.lang);
  let label = $derived(language.label || names[current]);
  function place() {
    expanded = menu.matches(":popover-open");
    if (!expanded) return;
    const r = trigger.getBoundingClientRect();
    menu.style.left =
      Math.max(6, Math.min(innerWidth - menu.offsetWidth - 6, r.right - menu.offsetWidth)) + "px";
    menu.style.top =
      (r.bottom + 6 + menu.offsetHeight < innerHeight
        ? r.bottom + 6
        : Math.max(6, r.top - menu.offsetHeight - 6)) + "px";
  }
  function choose(lang) {
    menu.hidePopover();
    if (current !== lang) language.select(lang);
    else trigger.focus();
  }
</script>

<svelte:window onresize={place} />
<fieldset id="languages" aria-label="Language">
  <button
    id="languageChoice"
    bind:this={trigger}
    popovertarget="languageMenu"
    aria-expanded={expanded}
    title={"Language and standard · " + names[current]}
    aria-label={"Language · " + label}
  >
    <Icon name={current} /><span>{label}</span><Icon name="down" />
  </button>
  <span id="zigVersion" hidden>{version}</span>
  <div id="languageMenu" bind:this={menu} popover="auto" ontoggle={place}>
    {#each Object.entries(names) as [lang, name]}
      <button
        aria-pressed={lang === current}
        aria-label={name}
        title={lang === "rs" ? "Rust 2024 · 26 MiB on first use" : undefined}
        onclick={() => choose(lang)}
      >
        <Icon name={lang} />{name}{#if lang === "rs"}<small>
            Preview
          </small>{:else if lang === "zig"}<small>{version}</small>{/if}
      </button>
    {/each}
    {#each ["c", "cpp"] as lang}
      <span class="languageStandard" hidden={current !== lang}>
        Standard<select
          id={lang + "Standard"}
          aria-label={names[lang] + " standard"}
          title={names[lang] + " standard"}
        ></select><span>{lang === current ? label : ""}</span>
      </span>
    {/each}
  </div>
</fieldset>
