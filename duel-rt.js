/* عالم حمزة — نقل التحدي عبر Supabase Realtime (بدون جداول: presence + broadcast).
   بروتوكول Phoenix الخام على WebSocket — مفيش مكتبات جديدة ومفيش سيرفر جديد.
   لو الاتصال فشل، الشاشات بترجع للنسخة المحلية (mock) في duel-online.js. */
(function () {
  var cfg = function () { return window.APP_ANALYTICS || {}; };
  function base() { return String(cfg().url || '').replace(/^https/, 'wss').replace(/\/+$/, ''); }
  function key() { return cfg().key || ''; }
  var LOBBY = 'duel:lobby';

  function sock() {
    return new WebSocket(base() + '/realtime/v1/websocket?apikey=' + encodeURIComponent(key()) + '&vsn=1.0.0');
  }
  function ref() { return 'r' + Math.floor(Math.random() * 1e9); }

  function Client(opts) {
    this.ws = null;
    this.topic = opts.topic;
    this.me = opts.me || {};
    this.handlers = {};
    this.joined = false;
    this.queue = [];
    var self = this;
    this.onOpen = opts.onOpen; this.onEvent = opts.onEvent; this.onFail = opts.onFail; this.onPresence = opts.onPresence;
    try {
      this.ws = sock();
    } catch (e) { if (this.onFail) this.onFail(e); return; }
    this.ws.onopen = function () {
      self.ws.send(JSON.stringify({
        topic: 'realtime:' + self.topic,
        event: 'phx_join',
        payload: { config: { broadcast: { self: false }, presence: { key: String(self.me.id || 'me') } } },
        ref: ref()
      }));
      self.joined = true;
      while (self.queue.length) self.ws.send(self.queue.shift());
    };
    this.ws.onmessage = function (m) {
      var d;
      try { d = JSON.parse(m.data); } catch (e) { return; }
      if (d.event === 'phx_reply' && !self.ready) {
        var st = d.payload && d.payload.status;
        self.ready = (st === 'ok');
        if (!self.ready && self.onFail) self.onFail(new Error('join ' + st));
        if (self.ready && !self.opened) { self.opened = true; if (self.onOpen) self.onOpen(); }
        return;
      }
      if (d.event === 'broadcast' && d.payload) {
        if (self.onEvent) self.onEvent(d.payload.event, d.payload.payload || {});
      }
      if (d.event === 'presence_state' || d.event === 'presence_diff') {
        self.presence = d.event === 'presence_state' ? d.payload : self.presence;
        if (self.onPresence) self.onPresence(d.event, d.payload);
      }
    };
    this.ws.onerror = function (e) { if (self.onFail) self.onFail(e); };
    this.ws.onclose = function () { self.ready = false; };
  }
  Client.prototype.send = function (event, payload) {
    var msg = JSON.stringify({
      topic: 'realtime:' + this.topic,
      event: 'broadcast',
      payload: { type: 'broadcast', event: event, payload: payload || {} },
      ref: ref()
    });
    if (this.joined && this.ws && this.ws.readyState === 1) this.ws.send(msg);
    else this.queue.push(msg);
  };
  Client.prototype.track = function (meta) {
    var msg = JSON.stringify({
      topic: 'realtime:' + this.topic,
      event: 'presence',
      payload: { type: 'presence', event: 'track', payload: meta || this.me },
      ref: ref()
    });
    if (this.ws && this.ws.readyState === 1) this.ws.send(msg); else this.queue.push(msg);
  };
  Client.prototype.close = function () { try { this.ws.close(); } catch (e) {} };

  /* ---------- واجهة عالية المستوى ---------- */
  var RT = {
    me: null,
    lobby: null,
    peers: {},
    start: function (me, onPeers, onLobbyEvent) {
      RT.me = me || {};
      RT.lobby = new Client({
        topic: LOBBY,
        me: RT.me,
        onOpen: function () { RT.lobby.track(RT.me); },
        onEvent: function (ev, pl) { if (onLobbyEvent) onLobbyEvent(ev, pl); },
        onPresence: function (kind, payload) {
          var out = {};
          function add(meta) { if (meta && meta.id && meta.id !== RT.me.id) out[meta.id] = meta; }
          if (kind === 'presence_state') {
            Object.keys(payload || {}).forEach(function (k) { (payload[k].metas || []).forEach(add); });
          } else if (kind === 'presence_diff') {
            Object.keys(payload.joins || {}).forEach(function (k) { (payload.joins[k].metas || []).forEach(add); });
            Object.keys(payload.leaves || {}).forEach(function (k) { delete RT.peers[k]; });
          }
          Object.keys(out).forEach(function (id) { RT.peers[id] = out[id]; });
          if (onPeers) onPeers(Object.keys(RT.peers).map(function (id) { return RT.peers[id]; }));
        },
        onFail: function () { if (onPeers) onPeers(null); }
      });
      return RT.lobby;
    },
    openDuel: function (duelId, onEvent, onFail) {
      return new Client({ topic: 'duel:' + duelId, me: RT.me, onEvent: onEvent, onFail: onFail });
    },
    ready: function () { return !!(RT.lobby && RT.lobby.ready); }
  };
  window.DuelRT = RT;
})();
