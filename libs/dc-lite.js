/* dc-lite: a small runtime that runs the design pages outside the design tool.
   It fills {{ holes }}, handles <sc-if> and <sc-for>, wires onClick/onSubmit,
   and re-renders with morphdom so animations and typed input survive updates. */
(function () {
  'use strict';
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var inst = null, mountEl = null, tpl = null, handlers = {}, refs = {}, pending = false, mounted = false;
  var tplAttr = new WeakMap();

  window.DCLogic = function DCLogic(props) { this.props = props || {}; this.state = {}; };
  window.DCLogic.prototype.setState = function (p) {
    if (typeof p === 'function') p = p(this.state, this.props);
    this.state = Object.assign({}, this.state, p);
    if (!pending) { pending = true; Promise.resolve().then(function () { pending = false; render(); }); }
  };

  function lookup(path, scope) {
    path = path.trim();
    if (path === 'true') return true; if (path === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(path)) return +path;
    var v = scope, parts = path.split('.');
    for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  }
  function only(s) { var m = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/.exec(s || ''); return m ? m[1] : null; }
  function fill(s, scope) { return s.replace(HOLE, function (_, p) { var v = lookup(p, scope); return v == null ? '' : String(v); }); }

  function build(node, scope, out) {
    var kids = node.childNodes;
    for (var i = 0; i < kids.length; i++) {
      var ch = kids[i];
      if (ch.nodeType === 3) { out.appendChild(document.createTextNode(fill(ch.nodeValue, scope))); continue; }
      if (ch.nodeType !== 1) continue;
      var tag = ch.localName;
      if (tag === 'sc-if') { var p = only(ch.getAttribute('value')); if (p && lookup(p, scope)) build(ch, scope, out); continue; }
      if (tag === 'sc-for') {
        var lp = only(ch.getAttribute('list')), as = ch.getAttribute('as') || 'item', list = lp ? lookup(lp, scope) : null;
        (list || []).forEach(function (it, idx) { var s = Object.create(scope); s[as] = it; s.index = idx; build(ch, s, out); });
        continue;
      }
      var el = document.createElementNS(ch.namespaceURI, ch.localName);
      for (var a = 0; a < ch.attributes.length; a++) {
        var at = ch.attributes[a], n = at.name, hp = only(at.value);
        if (n.indexOf('hint-') === 0) continue;
        if (n.indexOf('on') === 0 && hp) { handlers[hp] = lookup(hp, scope); el.setAttribute('data-dc-' + n, hp); continue; }
        if (n === 'ref' && hp) { refs[hp] = lookup(hp, scope); el.setAttribute('data-dc-ref', hp); continue; }
        el.setAttribute(n, fill(at.value, scope));
      }
      build(ch, scope, el);
      out.appendChild(el);
    }
  }
  function remember(root) {
    var all = [root].concat(Array.prototype.slice.call(root.querySelectorAll('*')));
    all.forEach(function (e) { if (e.nodeType === 1) tplAttr.set(e, { style: e.getAttribute('style'), cls: e.getAttribute('class') }); });
  }
  function keepLive(from, to, attr, key) {
    var t = tplAttr.get(from), tv = to.getAttribute(attr);
    var next = tv;
    if (t && t[key] === tv) { next = from.getAttribute(attr); if (next == null) to.removeAttribute(attr); else to.setAttribute(attr, next); }
    return tv;
  }
  function render() {
    if (!inst) return;
    handlers = {}; refs = {};
    var vals = inst.renderVals(), frag = document.createElement('div');
    build(tpl.content, vals, frag);
    if (!mounted) {
      while (frag.firstChild) mountEl.appendChild(frag.firstChild);
      remember(mountEl);
    } else {
      window.morphdom(mountEl, frag, {
        childrenOnly: true,
        onBeforeElUpdated: function (from, to) {
          if (from.isEqualNode(to)) return false;
          var ts = keepLive(from, to, 'style', 'style'), tc = keepLive(from, to, 'class', 'cls');
          tplAttr.set(from, { style: ts, cls: tc });
          if (from.localName === 'details' && from.open) to.setAttribute('open', '');
          if (from.localName === 'input' || from.localName === 'textarea') { to.value = from.value; to.checked = from.checked; }
          if (from.localName === 'select') { to.selectedIndex = from.selectedIndex; }
          return true;
        },
        onNodeAdded: function (n) { if (n.nodeType === 1) remember(n); return n; }
      });
    }
    Array.prototype.forEach.call(mountEl.querySelectorAll('[data-dc-ref]'), function (e) { var f = refs[e.getAttribute('data-dc-ref')]; if (typeof f === 'function') f(e); });
    if (!mounted) { mounted = true; if (inst.componentDidMount) try { inst.componentDidMount(); } catch (e) { console.error(e); } }
  }
  function delegate(type, attr) {
    document.addEventListener(type, function (e) {
      var t = e.target.closest && e.target.closest('[' + attr + ']');
      if (!t || !mountEl.contains(t)) return;
      var f = handlers[t.getAttribute(attr)];
      if (typeof f === 'function') f(e);
    });
  }
  window.DCLite = {
    mount: function (Cls) {
      mountEl = document.getElementById('dc-root'); tpl = document.getElementById('dc-tpl');
      var props = {}, defs = window.__DC_PROPS || {};
      Object.keys(defs).forEach(function (k) { if (k[0] !== '$' && defs[k] && 'default' in defs[k]) props[k] = defs[k].default; });
      delegate('click', 'data-dc-onclick'); delegate('submit', 'data-dc-onsubmit');
      delegate('input', 'data-dc-oninput'); delegate('change', 'data-dc-onchange');
      inst = new Cls(props); render();
    }
  };
})();
