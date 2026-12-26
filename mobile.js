// วัดความสูงแถบเมนูจริง เพื่อให้แถบรองติดใต้เมนูพอดีบนมือถือ
(function () {
  const bar = document.querySelector(".topbar");
  if (!bar) return;
  const set = () => document.documentElement.style.setProperty("--topbar-h", bar.offsetHeight + "px");
  set();
  addEventListener("resize", set);
  addEventListener("load", set);
  if (window.ResizeObserver) new ResizeObserver(set).observe(bar);
})();
