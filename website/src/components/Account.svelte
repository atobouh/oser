<script lang="ts">
  import { api, reason, type User } from "../lib/api";
  let {
    user,
    reload,
    syncing,
    importGuest,
  }: {
    user: User | null;
    reload: () => Promise<void>;
    syncing: boolean;
    importGuest: () => void;
  } = $props();
  let modal: HTMLDialogElement;
  let includeGuest = $state(false);
  let mode = $state<
    "register" | "login" | "account" | "password" | "delete-account"
  >("login");
  let username = $state(""),
    password = $state(""),
    next = $state(""),
    busy = $state(false),
    message = $state("");
  const titles = {
    register: "Create account",
    login: "Sign in",
    account: "Your account",
    password: "Change password",
    "delete-account": "Delete account",
  };
  function reset() {
    includeGuest = false;
    password = "";
    next = "";
    message = "";
  }
  export function open() {
    reset();
    mode = user ? "account" : "login";
    modal.showModal();
  }
  async function submit(action: typeof mode | "logout") {
    if (busy || syncing) return;
    busy = true;
    message = "";
    try {
      await api(
        action,
        action === "logout" ? {} : { username, password, next },
      );
      const copy =
        includeGuest && (action === "register" || action === "login");
      reset();
      await reload();
      if (copy) importGuest();
      if (action === "password") {
        mode = "account";
        message = "Password changed. Other sessions signed out.";
      } else modal.close();
    } catch (e) {
      message = reason(e);
    } finally {
      busy = false;
    }
  }
</script>

<dialog
  class="account"
  bind:this={modal}
  aria-labelledby="account-heading"
  onclose={reset}
  oncancel={(e) => {
    if (busy) e.preventDefault();
  }}
>
  <div class="account-title">
    <h2 id="account-heading">{titles[mode]}</h2>
    <button
      aria-label="Close account"
      disabled={busy}
      onclick={() => modal.close()}
    >
      ×
    </button>
  </div>
  {#if mode === "account" && user}
    <p>
      Signed in as <strong>@{user.username}</strong>. Progress, bookmarks and
      review ratings sync to this account.
    </p>
    <p>
      Guest progress stays on this browser. You can copy it into this account
      without replacing existing ratings.
    </p>
    <div class="responses">
      <button
        disabled={busy || syncing}
        onclick={() => {
          importGuest();
          message = "Guest progress merged.";
        }}
      >
        Import guest progress
      </button>
      <button
        disabled={busy || syncing}
        onclick={() => {
          reset();
          mode = "password";
        }}
      >
        Change password
      </button>
      <button disabled={busy || syncing} onclick={() => submit("logout")}>
        Sign out
      </button>
      <button
        disabled={busy || syncing}
        onclick={() => {
          reset();
          mode = "delete-account";
        }}
      >
        Delete account
      </button>
    </div>
  {:else}
    <form
      onsubmit={(e) => {
        e.preventDefault();
        void submit(mode);
      }}
    >
      {#if mode === "register" || mode === "login"}
        <p>
          {mode === "register"
            ? "Your username appears on public comments. Use 3–24 letters, numbers or underscores, starting with a letter."
            : "Sync your progress and review history, and join the discussion."}
        </p>
        <label>
          Username<input
            required
            autocomplete="username"
            autocapitalize="none"
            minlength="3"
            maxlength="24"
            pattern={"[A-Za-z][A-Za-z0-9_]{2,23}"}
            bind:value={username}
          />
        </label>
      {:else if mode === "delete-account"}
        <p role="alert">
          Permanently remove your account, progress, ratings and comments. Enter
          your password to confirm.
        </p>
      {/if}
      <label>
        {mode === "password" ? "Current password" : "Password"}<input
          required
          type="password"
          autocomplete={mode === "register"
            ? "new-password"
            : "current-password"}
          minlength="12"
          maxlength="128"
          bind:value={password}
        />
      </label>
      {#if mode === "password"}<label>
          New password<input
            required
            type="password"
            minlength="12"
            maxlength="128"
            bind:value={next}
            autocomplete="new-password"
          />
        </label>{/if}
      {#if mode === "register" || mode === "password"}<p>
          Use 12–128 characters. Save your password in a password manager.
          There’s no email or password reset.
        </p>{/if}
      {#if mode === "register" || mode === "login"}
        <label class="guest-import">
          <input type="checkbox" bind:checked={includeGuest} /> Copy guest progress
          and ratings from this browser
        </label>
      {/if}
      <button class="action" disabled={busy || syncing}>
        {busy ? "Working…" : titles[mode]}
      </button>
      <button
        type="button"
        class="plain"
        disabled={busy}
        onclick={() => {
          reset();
          mode = user ? "account" : mode === "login" ? "register" : "login";
        }}
      >
        {user
          ? "Back"
          : mode === "login"
            ? "Create account"
            : "Already registered? Sign in"}
      </button>
    </form>
  {/if}
  {#if message}<p role="status">{message}</p>{/if}
</dialog>
