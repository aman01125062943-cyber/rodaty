/* أيقونات SVG بدل الإيموجي — نفس لغة الأيقونات على كل شاشة */
(function () {
  var P = {
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5V5.5Z"/><path d="M19 18v3H6.5A2.5 2.5 0 0 1 4 18.5"/>',
    calc: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><rect x="7.5" y="6.5" width="9" height="3.5" rx="1"/><circle cx="8.5" cy="14" r="1"/><circle cx="12" cy="14" r="1"/><circle cx="15.5" cy="14" r="1"/><circle cx="8.5" cy="17.5" r="1"/><circle cx="12" cy="17.5" r="1"/><circle cx="15.5" cy="17.5" r="1"/>',
    letters: '<path d="M3 18 7.5 6l4.5 12"/><path d="M4.7 14h5.6"/><path d="M14 18V6h3a3 3 0 0 1 0 6h-3"/>',
    faith: '<path d="M12 3v18"/><path d="M12 8a4 4 0 0 1 4 4H8a4 4 0 0 1 4-4Z"/><path d="M5 21h14"/>',
    clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.5h6V4"/><path d="M8.5 9h7M8.5 13h7M8.5 17h4"/>',
    school: '<path d="M3 10 12 4l9 6"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>',
    sound: '<path d="M4 9.5v5h3l5 4V5.5l-5 4H4Z"/><path d="M16 9a4.2 4.2 0 0 1 0 6"/><path d="M18.6 6.4a7.8 7.8 0 0 1 0 11.2"/>',
    star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.7l5.9-.9L12 3.5Z"/>',
    test: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 12.5l2 2 4-4.5"/>',
    sura: '<path d="M12 6c-2-1.6-4.5-2-7-2v13c2.5 0 5 .4 7 2 2-1.6 4.5-2 7-2V4c-2.5 0-5 .4-7 2Z"/><path d="M12 6v13"/>'
  };
  function svg(name, size) {
    var d = P[name];
    if (!d) return '';
    var s = size || 20;
    return '<svg class="ic-svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }
  window.SVGI = svg;
  var st = document.createElement('style');
  st.textContent = '.ic-svg{display:inline-block;vertical-align:-3px}.hw-ic .ic-svg{color:#0F766E}.mgr-tab .ic-svg{width:20px;height:20px}.rv-link .ic-svg{width:14px;height:14px;margin-left:4px}.dh-tools .ic-svg{width:17px;height:17px;margin-left:5px;vertical-align:-2px}';
  document.head.appendChild(st);
})();
