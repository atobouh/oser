import { mount, unmount } from "svelte";
import Account from "../components/Account.svelte";
import Comments from "../components/Comments.svelte";
import { api, type User } from "./api";

const target = document.getElementById("account")!;
const discussion = document.getElementById("comments");

async function start() {
  let { user } = await api<{ user: User | null }>("me");
  const channel =
    typeof BroadcastChannel !== "undefined"
      ? new BroadcastChannel("ser:account")
      : null;
  const account = mount(Account, {
    target,
    props: {
      user,
      changed,
    },
  });
  let comments: ReturnType<typeof Comments> | undefined;

  // Reload permissions and discard the previous user's draft on account changes.
  function showComments(viewer: User | null) {
    const id = discussion?.dataset.thread;
    if (comments) void unmount(comments);
    comments = undefined;
    if (!discussion || !id) return;
    comments = mount(Comments, {
      target: discussion,
      props: { id, user: viewer, signIn: account.open },
    });
  }
  function changed(viewer: User | null) {
    user = viewer;
    showComments(viewer);
    channel?.postMessage("changed");
  }
  showComments(user);
  if (channel) channel.onmessage = () => location.reload();
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) location.reload();
  });
}

// A static preview has no API. Keep the entire reading experience available.
void start().catch(() => {
  if (discussion) discussion.textContent = "Comments are unavailable.";
});
