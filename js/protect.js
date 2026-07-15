/*
  Front-end deterrents only.
  These make casual copying slightly less convenient — they cannot stop
  a determined user from viewing source, saving assets, or cloning the
  page, and are not a substitute for real security or licensing.
*/
(function () {
  'use strict';

  function isFormField(el) {
    return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
  }

  // Disable right-click context menu
  document.addEventListener('contextmenu', function (e) {
    if (!isFormField(e.target)) e.preventDefault();
  });

  // Disable dragging images
  document.addEventListener('dragstart', function (e) {
    if (e.target && e.target.tagName === 'IMG') e.preventDefault();
  });

  // Discourage text selection outside form fields
  document.addEventListener('selectstart', function (e) {
    if (!isFormField(e.target)) e.preventDefault();
  });

  // Block common inspect / save / view-source shortcuts
  document.addEventListener('keydown', function (e) {
    var k = e.key ? e.key.toLowerCase() : '';
    var blockCombo =
      (e.ctrlKey || e.metaKey) && ['c', 'u', 's'].indexOf(k) !== -1 && !isFormField(e.target) ||
      (e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c'].indexOf(k) !== -1 ||
      k === 'f12';
    if (blockCombo) e.preventDefault();
  });

  // Lightweight DevTools heuristic (window size delta). Best-effort only —
  // false positives are possible, so this never blocks functionality,
  // only shows a dismissible-on-resize notice overlay.
  var overlay = document.getElementById('protectOverlay');
  var threshold = 160;

  function checkDevtools() {
    var widthDelta = window.outerWidth - window.innerWidth;
    var heightDelta = window.outerHeight - window.innerHeight;
    var open = widthDelta > threshold || heightDelta > threshold;
    if (overlay) overlay.classList.toggle('active', open);
  }

  window.addEventListener('resize', checkDevtools);
  setInterval(checkDevtools, 1200);
})();
