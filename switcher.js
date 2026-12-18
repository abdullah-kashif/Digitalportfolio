(function () {
  var me = document.currentScript, ver = me.getAttribute('data-version'), page = me.getAttribute('data-page');
  if (/[?&]embed=1/.test(location.search)) return; // inside the side-by-side view
  var other = ver === 'v1' ? 'v2' : 'v1';
  try { localStorage.setItem('mehwar-last-version', ver); } catch (e) {}
  var bar = document.createElement('nav');
  bar.className = 'vsw'; bar.setAttribute('aria-label', 'Design version');
  function link(v, label) {
    var cur = v === ver ? ' aria-current="page"' : '';
    return '<a href="../' + v + '/' + page + '"' + cur + ' data-keep-hash>' + label + '</a>';
  }
  bar.innerHTML = '<span class="l">Design</span>' + link('v1', 'V1 Classic') + link('v2', 'V2 Soft') +
    '<i aria-hidden="true"></i><a href="../compare.html#' + page.replace('.html', '') + '">Compare<span class="hide-s">&nbsp;side by side</span></a>' +
    '<a href="../index.html" class="hide-s" aria-label="All versions">⌂</a>';
  bar.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-keep-hash]'); if (!a || a.getAttribute('aria-current')) return;
    e.preventDefault(); location.href = a.getAttribute('href') + location.hash;
  });
  document.body.appendChild(bar);
})();
