// This module (including PDF.js) is loaded only on attachment or first open.
import * as pdfjs from "pdfjs-dist";
import worker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
pdfjs.GlobalWorkerOptions.workerSrc = worker;

export async function openDocument(file) {
  const task = pdfjs.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    cMapUrl: "/pdfjs/cmaps/",
    standardFontDataUrl: "/pdfjs/standard_fonts/",
    wasmUrl: "/pdfjs/wasm/",
    enableXfa: false,
    disableAutoFetch: true,
  });
  try {
    return await task.promise;
  } catch (error) {
    await task.destroy();
    throw error;
  }
}

// Load the viewer after the PDF.js core has registered its public API.
// Its CSS has root variables and generic selectors that must stay in the reader.
export async function mountViewer(
  doc,
  container,
  viewerElement,
  signal,
  events,
) {
  const [web, css] = await Promise.all([
    import("pdfjs-dist/web/pdf_viewer.mjs"),
    import("pdfjs-dist/web/pdf_viewer.css?inline"),
  ]);
  signal.throwIfAborted();
  const style = document.createElement("style");
  style.textContent =
    "@scope (#bookView .pdfScroll) {" +
    css.default.replaceAll(":root", ":scope") +
    "}";
  container.append(style);
  const bus = new web.EventBus();
  const links = new web.PDFLinkService({
    eventBus: bus,
    externalLinkTarget: web.LinkTarget.BLANK,
    externalLinkRel: "noopener noreferrer nofollow",
    ignoreDestinationZoom: true,
  });
  const find = new web.PDFFindController({ eventBus: bus, linkService: links });
  const viewer = new web.PDFViewer({
    container,
    viewer: viewerElement,
    eventBus: bus,
    linkService: links,
    findController: find,
    abortSignal: signal,
    annotationMode: pdfjs.AnnotationMode.ENABLE,
    annotationEditorMode: pdfjs.AnnotationEditorType.DISABLE,
    enableAutoLinking: false,
    maxCanvasPixels: 12000000,
  });
  links.setViewer(viewer);
  links.setDocument(doc);
  bus.on("pagechanging", ({ pageNumber }) => events.page(pageNumber), {
    signal,
  });
  bus.on("scalechanging", ({ scale }) => events.scale(scale), { signal });
  bus.on(
    "updatefindmatchescount",
    ({ matchesCount }) => events.matches(matchesCount),
    { signal },
  );
  bus.on(
    "updatefindcontrolstate",
    ({ state, matchesCount }) =>
      events.matches(matchesCount, state === web.FindState.PENDING),
    { signal },
  );
  bus.on(
    "pagerendered",
    ({ error }) => {
      if (error) events.error();
    },
    { signal },
  );
  const resize = new ResizeObserver(() => {
    if (!container.clientWidth || !viewer.pagesCount) return;
    // Reapply fit after the roadmap, outline or console takes a different size.
    const preset = viewer.currentScaleValue;
    if (["page-width", "page-fit"].includes(preset))
      viewer.currentScaleValue = preset;
    viewer.update();
  });
  signal.addEventListener(
    "abort",
    () => {
      resize.disconnect();
      viewer.setDocument(null);
      links.setDocument(null);
      viewer.l10n.destroy();
      style.remove();
    },
    { once: true },
  );
  const ready = new Promise((resolve, reject) => {
    bus.on("pagesinit", resolve, { signal, once: true });
    signal.addEventListener("abort", () => reject(signal.reason), {
      once: true,
    });
  });
  viewer.setDocument(doc);
  await Promise.all([ready, viewer.firstPagePromise]);
  resize.observe(container);
  return {
    go(page) {
      viewer.currentPageNumber = page;
    },
    destination(dest) {
      return links.goToDestination(dest);
    },
    scale(value) {
      viewer.currentScaleValue = value;
    },
    find(query, again, previous) {
      if (!query) return bus.dispatch("findbarclose", { source: container });
      bus.dispatch("find", {
        source: container,
        query,
        type: again ? "again" : "",
        highlightAll: true,
        findPrevious: previous,
        caseSensitive: false,
        entireWord: false,
        matchDiacritics: false,
      });
    },
  };
}
