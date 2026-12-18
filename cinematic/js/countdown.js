/* Countdown to the event. Reads window.ZM_EVENT_ISO set by main.js. */
(function () {
  var ZM = (window.ZM = window.ZM || {});
  ZM.countdown = {
    start: function (els, iso) {
      var target = new Date(iso).getTime();
      function pad(n) { return String(n).padStart(2, "0"); }
      function tick() {
        var diff = target - Date.now();
        if (diff < 0) diff = 0;
        var s = Math.floor(diff / 1000);
        if (els.d) els.d.textContent = pad(Math.floor(s / 86400));
        if (els.h) els.h.textContent = pad(Math.floor((s % 86400) / 3600));
        if (els.m) els.m.textContent = pad(Math.floor((s % 3600) / 60));
        if (els.s) els.s.textContent = pad(s % 60);
      }
      tick();
      return setInterval(tick, 1000);
    }
  };
})();
