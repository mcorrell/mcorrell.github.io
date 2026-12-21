// Client-side filtering for the publication list rendered by _includes/publist.html.
// Filters: type buttons, tag buttons (built from the papers' data-tags), and free-text search.
// The current filter is mirrored in the URL (?type=journal&tag=ethics&q=uncertainty)
// so a filtered view can be linked to directly.
(function () {
  var panel = document.querySelector('[data-pub-filters]');
  var list = document.querySelector('[data-publist]');
  if (!panel || !list) return;

  var papers = Array.prototype.slice.call(list.querySelectorAll('.paper'));
  var groups = Array.prototype.slice.call(list.querySelectorAll('[data-year-group]'));
  var search = panel.querySelector('[data-filter-search]');
  var status = panel.querySelector('[data-filter-status]');
  var tagRow = panel.querySelector('[data-tag-row]');
  var state = { type: '', tag: '', q: '' };

  papers.forEach(function (el) {
    el._tags = (el.getAttribute('data-tags') || '').split('|').filter(Boolean);
    el._text = el.textContent.replace(/\s+/g, ' ').toLowerCase();
  });

  // Build tag buttons from whatever tags the papers actually use.
  var tagCounts = {};
  papers.forEach(function (el) {
    el._tags.forEach(function (t) { tagCounts[t] = (tagCounts[t] || 0) + 1; });
  });
  var tags = Object.keys(tagCounts).sort();
  if (tags.length) {
    tagRow.hidden = false;
    tagRow.appendChild(makeButton('tag', '', 'All topics', null, true));
    tags.forEach(function (t) { tagRow.appendChild(makeButton('tag', t, t, tagCounts[t])); });
  }

  function makeButton(kind, value, label, count, active) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-filter', kind);
    b.setAttribute('data-value', value);
    b.textContent = label + ' ';
    if (count != null) {
      var c = document.createElement('span');
      c.className = 'count';
      c.textContent = count;
      b.appendChild(c);
    }
    if (active) b.className = 'active';
    return b;
  }

  function apply() {
    var q = state.q.trim().toLowerCase();
    var shown = 0;
    papers.forEach(function (el) {
      var ok = (!state.type || el.getAttribute('data-type') === state.type) &&
               (!state.tag || el._tags.indexOf(state.tag) !== -1) &&
               (!q || el._text.indexOf(q) !== -1);
      el.hidden = !ok;
      if (ok) shown++;
    });
    groups.forEach(function (g) {
      g.hidden = !g.querySelector('.paper:not([hidden])');
    });
    panel.querySelectorAll('button[data-filter]').forEach(function (b) {
      var on = state[b.getAttribute('data-filter')] === b.getAttribute('data-value');
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var filtered = state.type || state.tag || q;
    status.textContent = filtered
      ? 'Showing ' + shown + ' of ' + papers.length + ' publications.'
      : '';
    writeUrl();
  }

  function readUrl() {
    var params = new URLSearchParams(window.location.search);
    // Ignore ?type= when the type buttons are turned off, so nothing gets hidden invisibly.
    state.type = panel.querySelector('[data-filter="type"]') ? (params.get('type') || '') : '';
    state.tag = params.get('tag') || '';
    state.q = params.get('q') || '';
    search.value = state.q;
  }

  function writeUrl() {
    if (!window.history || !history.replaceState) return;
    var params = new URLSearchParams();
    if (state.type) params.set('type', state.type);
    if (state.tag) params.set('tag', state.tag);
    if (state.q.trim()) params.set('q', state.q.trim());
    var qs = params.toString();
    history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash);
  }

  panel.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-filter]');
    if (!b) return;
    state[b.getAttribute('data-filter')] = b.getAttribute('data-value');
    apply();
  });
  search.addEventListener('input', function () {
    state.q = search.value;
    apply();
  });

  readUrl();
  panel.hidden = false; // controls only appear when JavaScript is running
  apply();
})();
