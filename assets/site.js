// The page's own small moves: the clock, the five places, the bookshelf. The reader tools are separate.
document.documentElement.classList.add('js');
(function () {
  function clock() {
    var d = new Date();
    var f = function (o) { return new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: 'Europe/London' }, o)).format(d); };
    var line = 'It’s ' + f({ hour: 'numeric', minute: '2-digit', hourCycle: 'h12' }).replace(/\s/g, '').toLowerCase() + ' on a ' + f({ weekday: 'long' }) + ' in Northampton.';
    document.querySelectorAll('[data-clock]').forEach(function (el) { el.textContent = line; });
    /* The sundial's shadow, on Within: up at noon, left in the morning, right in the evening, down at midnight. */
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(d);
    var h = 0, m = 0;
    parts.forEach(function (x) { if (x.type === 'hour') h = +x.value; if (x.type === 'minute') m = +x.value; });
    var angle = ((h % 24) + m / 60 - 12) * 15;
    document.querySelectorAll('[data-shadow]').forEach(function (el) { el.setAttribute('transform', 'rotate(' + angle.toFixed(1) + ' 250 138)'); });
  }
  clock(); setInterval(clock, 20000);

  var reach = { home: 115, work: 160, community: 235, cyberspace: 300, fifth: 300 };
  function pickPlace(id, go) {
    document.querySelectorAll('.tab').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.place === id ? 'true' : 'false'); });
    document.querySelectorAll('.panel').forEach(function (p) { p.classList.toggle('on', p.dataset.place === id); });
    document.querySelectorAll('.placedot,.placeword').forEach(function (n) { n.classList.toggle('on', id === 'fifth' || n.dataset.place === id); });
    var g = document.querySelector('.glow');
    if (g) g.style.transform = 'scale(' + (reach[id] / 350) + ')';
    if (go && !document.querySelector('.panel')) { var s = document.getElementById(id); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  document.querySelectorAll('[data-pick]').forEach(function (n) { n.addEventListener('click', function () { pickPlace(n.dataset.pick, true); }); });
  document.querySelectorAll('.tab').forEach(function (n) { n.addEventListener('click', function () { pickPlace(n.dataset.place, true); }); });
  if (document.querySelector('.tab')) pickPlace('fifth');

  function pickBook(n) {
    document.querySelectorAll('.spine').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.book === n ? 'true' : 'false'); });
    document.querySelectorAll('.bookpanel').forEach(function (p) { p.classList.toggle('on', p.dataset.book === n); });
  }
  document.querySelectorAll('.spine').forEach(function (b) { b.addEventListener('click', function () { pickBook(b.dataset.book); }); });
  if (document.querySelector('.spine')) pickBook('7');

  /* The book's rooms: its doors open one room at a time, the address keeps the room (/book#watches),
     and back is the book's front. With no doors, or no script, every room stands in order on one page. */
  var doors = document.querySelector('[data-rooms]');
  var front = document.querySelector('.book-front');
  var rooms = Array.prototype.slice.call(document.querySelectorAll('.bookroom'));
  if (doors && front && rooms.length) {
    document.documentElement.classList.add('rooms');
    var wasIn = null;
    var showRoom = function () {
      var id = decodeURIComponent(location.hash.slice(1));
      var target = id ? document.getElementById(id) : null;
      var room = target && target.closest ? target.closest('.bookroom') : null;
      rooms.forEach(function (r) { r.classList.toggle('open', r === room); });
      front.classList.toggle('away', !!room);
      if (room) {
        target.scrollIntoView();
        if (target === room) {
          var h = room.querySelector('h2');
          if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
        }
      } else if (wasIn) {
        var door = doors.querySelector('a[href="#' + wasIn.id + '"]');
        doors.scrollIntoView({ block: 'center' });
        if (door) door.focus({ preventScroll: true });
      }
      wasIn = room;
    };
    window.addEventListener('hashchange', showRoom);
    showRoom();
    // a page opened at a room: the browser's own jump to the address can come after this script, so settle again
    window.addEventListener('load', function () { if (location.hash) setTimeout(showRoom, 0); });
  }

  // a Copy button beside words to paste elsewhere; hidden until this script can work it
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    var words = document.getElementById(b.getAttribute('data-copy'));
    if (!words) return;
    var name = b.textContent;
    b.hidden = false;
    b.addEventListener('click', function () {
      var said = function (t) { b.textContent = t; setTimeout(function () { b.textContent = name; }, 2500); };
      var pick = function () { window.getSelection().selectAllChildren(words); said('Selected, now copy'); };
      if (!navigator.clipboard) return pick();
      navigator.clipboard.writeText(words.textContent).then(function () { said('Copied'); }, pick);
    });
  });

  // a link to something folded away opens the fold it is in
  var unfold = function () {
    var id = decodeURIComponent(location.hash.slice(1)), n = id && document.getElementById(id);
    var d = n && n.closest('details');
    if (d) { d.open = true; setTimeout(function () { d.scrollIntoView(); }, 60); }
  };
  window.addEventListener('hashchange', unfold);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (a && a.pathname === location.pathname && a.hash === location.hash) setTimeout(unfold, 0);
  });
  unfold();
})();

