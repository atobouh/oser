<script>
  import { icons } from "./icons.js";
  let { name, cls = "" } = $props();
</script>

<svg aria-hidden="true" class={cls || undefined} viewBox={icons[name] ? "0 0 24 24" : undefined}>
  {#if icons[name]}<path d={icons[name]} />{:else}<use href={"#i-" + name} />{/if}
</svg>
