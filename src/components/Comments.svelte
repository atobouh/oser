<script lang="ts">
  import { onMount } from "svelte";
  import { api, reason, type User } from "../lib/api";
  let {
    id,
    user,
    signIn,
  }: { id: string; user: User | null; signIn: () => void } = $props();
  type Comment = {
    id: number;
    body: string;
    created: number;
    username: string;
    moderator: number;
    removable: number;
  };
  let comments = $state<Comment[]>([]),
    text = $state(""),
    more = $state(false),
    loading = $state(true),
    busy = $state(false),
    error = $state(""),
    notice = $state(""),
    confirm = $state<number>();
  const path = $derived("comments/" + id);
  async function load(append = false) {
    loading = true;
    error = "";
    try {
      const page = await api<{ comments: Comment[]; more: boolean }>(
        path + (append ? "?before=" + comments.at(-1)?.id : ""),
      );
      comments = append ? [...comments, ...page.comments] : page.comments;
      more = page.more;
    } catch (e) {
      error = reason(e);
    } finally {
      loading = false;
    }
  }
  onMount(() => {
    void load();
  });
  async function send(action: "post" | "report" | "delete", comment?: Comment) {
    if (busy || loading || !user) return;
    busy = true;
    error = "";
    notice = "";
    try {
      await api(path, {
        userId: user.id,
        action,
        id: comment?.id,
        text: action === "post" ? text : undefined,
      });
      if (action === "post") {
        text = "";
        await load();
      }
      if (action === "report") notice = "Reported for moderator review.";
      if (action === "delete") {
        confirm = undefined;
        comments = comments.filter((c) => c.id !== comment?.id);
        if (!comments.length) await load();
      }
    } catch (e) {
      error = reason(e);
    } finally {
      busy = false;
    }
  }
</script>

<section class="discussion" aria-label="Exercise comments">
  <h2>Comments</h2>
  {#if user}
    <form
      onsubmit={(e) => {
        e.preventDefault();
        void send("post");
      }}
    >
      <textarea
        aria-label="Write a comment"
        disabled={busy}
        maxlength="2000"
        rows="3"
        placeholder="Ask a question or share an observation about this exercise."
        bind:value={text}></textarea>
      <div class="comment-tools">
        <small>Public as @{user.username} · {text.length}/2,000</small><button
          class="action"
          disabled={busy || loading || !text.trim()}
        >
          Post comment
        </button>
      </div>
    </form>
  {:else}
    <p>
      <button class="plain" onclick={signIn}>Sign in</button> to comment on this exercise.
    </p>
  {/if}
  {#if error}<p role="alert">
      {error}
      <button
        class="plain"
        disabled={loading || busy}
        onclick={() => location.reload()}
      >
        Reload
      </button>
    </p>{/if}
  {#if notice}<p role="status">{notice}</p>{/if}
  {#each comments as c (c.id)}
    <div class="comment">
      <strong>@{c.username}</strong>{#if c.moderator}<small>
          · Moderator
        </small>{/if}
      <time datetime={new Date(c.created * 1000).toISOString()}>
        {new Date(c.created * 1000).toLocaleString()}
      </time>
      <p dir="auto">{c.body}</p>
      {#if user}
        {#if confirm === c.id}
          <button
            class="plain"
            disabled={busy || loading}
            onclick={() => send("delete", c)}
          >
            Confirm deletion
          </button>
          <button
            class="plain"
            disabled={busy}
            onclick={() => (confirm = undefined)}
          >
            Cancel
          </button>
        {:else if c.removable}<button
            class="plain"
            disabled={busy || loading}
            onclick={() => (confirm = c.id)}
          >
            Delete
          </button>
        {:else}<button
            class="plain"
            disabled={busy || loading}
            onclick={() => send("report", c)}
          >
            Report
          </button>{/if}
      {/if}
    </div>
  {:else}{#if !error && !loading}<p>No comments yet.</p>{/if}{/each}
  {#if loading}<p role="status">Loading comments…</p>{:else if more}<button
      class="plain"
      disabled={busy}
      onclick={() => load(true)}
    >
      Older comments ↓
    </button>{/if}
</section>
