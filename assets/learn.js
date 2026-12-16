/* Fudebo free N5 lessons (/fudebo/learn/): play audio, show or hide readings, check practice answers. No tracking. */
(function () {
  "use strict";
  var player = null, playing = null;
  function stop() { if (player) { player.pause(); } if (playing) { playing.classList.remove("on"); } playing = null; }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".lp");
    if (b) {
      if (playing === b) { stop(); return; }
      stop();
      player = new Audio(b.getAttribute("data-src"));
      playing = b; b.classList.add("on");
      player.addEventListener("ended", stop);
      player.play().catch(stop);
      return;
    }
    var o = e.target.closest && e.target.closest(".lq-o");
    if (o) {
      var q = o.closest(".lq");
      if (q.hasAttribute("data-done")) return;
      var ok = o.hasAttribute("data-ok");
      q.querySelectorAll(".lq-o").forEach(function (x) { if (x.hasAttribute("data-ok")) x.classList.add("ok"); });
      if (!ok) o.classList.add("no");
      finish(q, ok);
    }
  });
  document.addEventListener("submit", function (e) {
    var f = e.target.closest && e.target.closest(".lq-in");
    if (!f) return;
    e.preventDefault();
    var q = f.closest(".lq");
    if (q.hasAttribute("data-done")) return;
    var v = norm(f.querySelector("input").value);
    if (!v) return;
    var answers = f.getAttribute("data-answers").split("|");
    var ok = answers.some(function (a) { return norm(a) === v; });
    if (!ok) { var p = document.createElement("p"); p.className = "lq-ans"; p.lang = "ja"; p.textContent = answers[0]; f.after(p); }
    finish(q, ok);
  });
  function norm(s) {
    // 片假名當平假名、去空白與句讀
    return (s || "").trim().replace(/[\s。、．.,？?！!]/g, "").replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); });
  }
  function finish(q, ok) {
    q.setAttribute("data-done", ok ? "ok" : "no");
    var fb = q.querySelector(".lq-fb");
    fb.textContent = ok ? q.getAttribute("data-ok-text") : q.getAttribute("data-no-text");
    fb.className = "lq-fb " + (ok ? "ok" : "no");
    var ex = q.querySelector(".lq-ex"); if (ex && ex.textContent) ex.hidden = false;
    score();
  }
  function score() {
    var el = document.querySelector(".lscore"); if (!el) return;
    var all = document.querySelectorAll(".lq").length, done = document.querySelectorAll(".lq[data-done]").length,
        good = document.querySelectorAll('.lq[data-done="ok"]').length;
    if (done) el.textContent = el.getAttribute("data-score").replace("{a}", good).replace("{b}", all);
  }
  var t = document.querySelector("[data-reading]");
  if (t) {
    var key = "fudebo-learn-reading";
    try { if (localStorage.getItem(key) === "0") t.checked = false; } catch (e) {}
    var apply = function () { document.body.classList.toggle("no-reading", !t.checked); try { localStorage.setItem(key, t.checked ? "1" : "0"); } catch (e) {} };
    t.addEventListener("change", apply); apply();
  }
})();
