/* اختيار الشخصية → صوت التشجيع (ولد/بنت). مفتاح واحد في localStorage + App.state */
(function () {
  var K = 'rodaty_player';
  function get() { try { return localStorage.getItem(K) || 'hamza'; } catch (e) { return 'hamza'; } }
  function set(v) {
    try { localStorage.setItem(K, v); } catch (e) {}
    if (window.App && App.state) App.state.player = v;
    document.dispatchEvent(new CustomEvent('playerchange', { detail: v }));
  }
  function girl() { return /sagda|tasneem|girl/i.test(get()); }
  window.PlayerVoice = { get: get, set: set, girl: girl, key: K };
  if (window.App && App.state) App.state.player = get();
})();
