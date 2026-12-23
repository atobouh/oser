// Use the destination, since reference labels can be prose. Preserve the
// original href for copying and opening a separate browser tab.
/** @param {Pick<URL,"protocol"|"hostname"|"pathname">} link */
export function manualReference({ protocol, hostname, pathname }) {
  if (protocol !== "https:" && protocol !== "http:") return;
  if (hostname === "man7.org" || hostname === "www.man7.org") {
    const page =
      /^\/linux\/man-pages\/man([1-8])\/([\w.+:-]+)\.\1([a-z]*)\.html$/.exec(
        pathname,
      );
    if (page) return page[2] + "(" + page[1] + page[3] + ")";
  }
  if (
    hostname === "developer.apple.com" &&
    pathname.endsWith("/ManPages_iPhoneOS/man2/kqueue.2.html")
  )
    return "kqueue(2)";
  if (hostname === "docs.openssl.org") {
    const page = /^\/3\.5\/man([37])\/([\w-]+)\/?$/.exec(pathname);
    if (page) return page[2] + "(" + page[1] + "ssl)";
  }
  if (
    hostname === "cmake.org" &&
    pathname === "/cmake/help/latest/manual/cmake-buildsystem.7.html"
  )
    return "cmake-buildsystem(7)";
}
