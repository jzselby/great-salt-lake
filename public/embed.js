/* Great Salt Lake embed loader.
   <div data-great-salt-lake="map"></div>
   <script async src="https://greatsaltlake.jzselby.com/embed.js"></script>
   The attribute lists the sections to show, comma-separated: numbers, map, level, rivers, use, gap,
   options, timeline, stakes. Leave it empty for the whole page. Optional: data-theme="light" or "dark". */
(function () {
  var script = document.currentScript;
  var base = script ? new URL(".", script.src).href : "https://greatsaltlake.jzselby.com/";
  var origin = new URL(base).origin;
  var frames = [];
  document.querySelectorAll("[data-great-salt-lake]").forEach(function (el) {
    if (el.getAttribute("data-gsl-ready")) return;
    el.setAttribute("data-gsl-ready", "1");
    var parts = (el.getAttribute("data-great-salt-lake") || "").replace(/[^a-z,]/g, "");
    var theme = el.getAttribute("data-theme");
    var f = document.createElement("iframe");
    f.src = base + "?embed=" + parts + (theme === "light" || theme === "dark" ? "&theme=" + theme : "");
    f.title = "State of the Great Salt Lake";
    f.loading = "lazy";
    f.setAttribute("scrolling", "no");
    f.style.cssText = "display:block;width:100%;border:0;height:" + (parseInt(el.getAttribute("data-height"), 10) || 640) + "px";
    el.appendChild(f);
    frames.push(f);
  });
  // The page reports its own height so the frame never scrolls or leaves a gap.
  window.addEventListener("message", function (e) {
    if (e.origin !== origin || !e.data || e.data.source !== "great-salt-lake" || !(e.data.height > 0)) return;
    frames.forEach(function (f) { if (f.contentWindow === e.source) f.style.height = Math.min(e.data.height, 20000) + "px"; });
  });
})();
