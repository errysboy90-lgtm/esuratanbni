/**
 * api.js — Klien API GAS Scale Turbo 2
 * - POST text/plain;charset=utf-8 (tanpa CORS preflight OPTIONS)
 * - Batcher per tik (maks 10 aksi baca)
 * - SWR 30 dtk + sessionStorage per pengguna + _sesudah (tulis + baca 1 panggilan)
 * - Dedupe in-flight + Prefetch idle & niat (mouseover/touchstart/focusin)
 */
(function () {
  window.esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
  window.rp = function (n) {
    return 'Rp ' + Number(n || 0).toLocaleString('id-ID');
  };
  var CFG = window.CONFIG || {};
  var BACA = {};
  function aksiBaca(daftar) {
    daftar.split(/\s+/).forEach(function (a) { if (a) BACA[a] = 1; });
  }
  aksiBaca(
    'auth.config auth.boot public.stats dash.summary suratMasuk.list suratKeluar.list ' +
    'suratJalan.list kontrakKeluar.list kontrakMasuk.list efaktur.list ' +
    'arsipPenting.list radar.list archive.search laporan.bulanan barang.list ' +
    'verifyQR kwitansi.verify history.list users.list settings.get rahasia.get akses.get ' +
    'de.template.list de.dokumen.list de.pejabat.list tpl.list doc.studioData file.getDataUrl billing.list billing.pending billing.payments ' +
    'discount.list crm.list notif.antrian notif.kuras struk.list'
  );

  function debounce(fn, ms) {
    var t;
    return function () {
      var a = arguments, s = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(s, a); }, ms);
    };
  }

  function ApiError(code, message, fields) {
    this.code = code || 'SERVER';
    this.message = message || 'Terjadi kesalahan.';
    this.fields = fields || null;
  }
  ApiError.prototype = Object.create(Error.prototype);

  function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

  function hashData(d) {
    var s = JSON.stringify(d || ''), h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return h;
  }

  var Muat = {
    n: 0,
    el: function () { return document.getElementById('muat-bar'); },
    mulai: function () {
      this.n++;
      var el = this.el();
      if (el) { el.classList.remove('selesai'); el.classList.add('aktif'); }
    },
    selesai: function () {
      this.n = Math.max(0, this.n - 1);
      if (this.n === 0) {
        var el = this.el();
        if (el) {
          el.classList.remove('aktif');
          el.classList.add('selesai');
          setTimeout(function () { el.classList.remove('selesai'); }, 220);
        }
      }
    }
  };

  var Sesi = {
    uid: 'anon',
    token: '',
    me: null,
    boot: null,
    pulihkan: function () {
      try {
        this.token = sessionStorage.getItem('esurat_token') || '';
        this.me = JSON.parse(sessionStorage.getItem('esurat_me') || 'null');
        this.uid = (this.me && this.me.email) || 'anon';
        this.boot = JSON.parse(sessionStorage.getItem('boot_' + this.uid) || 'null');
      } catch (e) {}
    },
    simpan: function (token, me) {
      this.token = token;
      this.me = me;
      this.uid = (me && me.email) || 'anon';
      API.token = token;
      try {
        sessionStorage.setItem('esurat_token', token);
        sessionStorage.setItem('esurat_me', JSON.stringify(me));
      } catch (e) {}
    },
    simpanToken: function (token) {
      this.token = token;
      API.token = token;
      try { sessionStorage.setItem('esurat_token', token); } catch (e) {}
    },
    simpanBoot: function (b) {
      this.boot = b;
      try { sessionStorage.setItem('boot_' + this.uid, JSON.stringify(b)); } catch (e) {}
    },
    hapus: function () {
      var u = this.uid;
      this.token = ''; this.me = null; this.boot = null; this.uid = 'anon';
      API.token = '';
      Data.hapusSemua();
      try {
        sessionStorage.removeItem('esurat_token');
        sessionStorage.removeItem('esurat_me');
        sessionStorage.removeItem('boot_' + u);
      } catch (e) {}
    },
    berakhir: function (msg) {
      this.hapus();
      window.toast && window.toast(msg || 'Sesi berakhir. Silakan login kembali.', 'err');
      window.App && window.App.renderAuthOrPublic();
    }
  };
  Sesi.pulihkan();

  var API = {
    token: Sesi.token || '',
    putus: false,
    lastMs: 0,
    versiServer: '',
    isMock: function () {
      return !CFG.GAS_API_URL || CFG.USE_MOCK === true;
    },
    panggil: function (action, payload, o) {
      o = o || {};
      var self = this;
      var req = { action: action, token: this.token, payload: Object.assign({}, payload || {}) };
      if (o.sesudah) req.payload._sesudah = o.sesudah;
      if (!o.diam) Muat.mulai();

      var p = this.isMock() && window.MOCK_GAS
        ? window.MOCK_GAS.handle(req)
        : this._kirim(req, o, 0);

      return p.then(function (res) {
        if (!o.diam) Muat.selesai();
        if (res.tokenBaru) { Sesi.simpanToken(res.tokenBaru); }
        if (res.ms != null) self.lastMs = res.ms;
        if (res.v) self.versiServer = res.v;
        if (res.nq > 0) kurasNotif();
        if (!res.ok) {
          var er = res.error || {};
          if (er.code === 'AUTH_REQUIRED' && action.indexOf('auth.') !== 0) Sesi.berakhir(er.message);
          if (er.code === 'AKSES_DIVISI' && window.App && window.Sesi && window.Sesi.token) {
            var nowAk = Date.now();
            if (!self._lastAksesSync || nowAk - self._lastAksesSync > 15000) {
              self._lastAksesSync = nowAk;
              self.panggil('auth.boot', {}, { diam: true }).then(function (b) {
                if (b && b.me) { window.Sesi.me = b.me; window.Sesi.simpanBoot(b); window.App.renderAdminShell(); window.Router.tampilkan(true); }
              }).catch(function () {});
            }
          }
          throw new ApiError(er.code, er.message, er.fields);
        }
        if (!BACA[action] && action !== 'batch') Data.setelahTulis(o.sesudah, res.sesudah);
        return o.lengkap ? res : res.data;
      }, function (err) {
        if (!o.diam) Muat.selesai();
        throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
      });
    },
    _kirim: function (req, o, coba) {
      var self = this;
      var ctrl = window.AbortController ? new AbortController() : null;
      var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
      var bolehUlang = BACA[req.action] || req.action === 'batch';

      return fetch(CFG.GAS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(req),
        redirect: 'follow',
        signal: ctrl ? ctrl.signal : undefined
      })
        .then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(function (t) {
          try { return JSON.parse(t); }
          catch (e) { throw new Error('Respons bukan JSON. Periksa URL /exec dan akses Anyone.'); }
        })
        .then(function (res) {
          self.putus = false;
          if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) {
            return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
          }
          return res;
        }, function (err) {
          clearTimeout(batas);
          if (bolehUlang && coba < 2) {
            return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
          }
          self.putus = true;
          throw new ApiError('JARINGAN', err && err.name === 'AbortError'
            ? 'Server tidak merespons (batas waktu).'
            : 'Tidak dapat terhubung ke server.');
        });
    },
    hangatkan: function (lingkup) {
      if (this.isMock()) return;
      try {
        var k = 'warm_' + lingkup, t = +sessionStorage.getItem(k) || 0;
        if (Date.now() - t < 240000) return;
        sessionStorage.setItem(k, Date.now());
        fetch(CFG.GAS_API_URL + '?w=' + lingkup, { mode: 'no-cors' }).catch(function () {});
      } catch (e) {}
    }
  };

  var kurasNotif = debounce(function () {
    API.panggil('notif.kuras', {}, { diam: true }).catch(function () {});
  }, 600);

  var Data = {
    c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 60000,
    kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
    ambil: function (a, p, o) {
      o = o || {};
      var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
      this.dipakai[k] = 1;
      if (e && !o.paksa && !e.tulis) {
        if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true);
        return Promise.resolve(e.d);
      }
      return this._jaringan(a, p, k, false);
    },
    _jaringan: function (a, p, k, latar) {
      var self = this, ep = this.epoch;
      if (this.inflight[k]) return this.inflight[k];
      var pr = this._antre(a, p, latar).then(function (d) {
        delete self.inflight[k];
        if (ep !== self.epoch && latar) return d;
        var lama = self.c[k], h = hashData(d);
        self.c[k] = { d: d, t: Date.now(), h: h };
        self.simpanSesi();
        if (latar && lama && lama.h !== h && self.dipakai[k] && window.Router) {
          window.Router.segarkanDiam();
        }
        return d;
      }, function (er) {
        delete self.inflight[k];
        if (latar) return null;
        throw er;
      });
      this.inflight[k] = pr;
      return pr;
    },
    _antre: function (a, p, diam) {
      var self = this;
      return new Promise(function (ok, gagal) {
        if (!self.antre) {
          self.antre = [];
          setTimeout(function () { self._kirimAntre(); }, 0);
        }
        self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
      });
    },
    _kirimAntre: function () {
      var q = this.antre;
      this.antre = null;
      while (q && q.length) {
        var paket = q.splice(0, 10);
        if (paket.length === 1) {
          var j = paket[0];
          API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal);
          continue;
        }
        (function (paket) {
          API.panggil('batch', {
            calls: paket.map(function (j) { return { action: j.a, payload: j.p }; })
          }, { diam: paket.every(function (j) { return j.diam; }) })
            .then(function (hasil) {
              paket.forEach(function (j, i) {
                var r = hasil[i] || {};
                if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
                if (r.ok) j.ok(r.data);
                else j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message));
              });
            }, function (er) {
              paket.forEach(function (j) { j.gagal(er); });
            });
        })(paket);
      }
    },
    setelahTulis: function (minta, hasil) {
      this.epoch++;
      var c = this.c, self = this;
      Object.keys(c).forEach(function (k) { c[k].basi = true; });
      (hasil || []).forEach(function (r, i) {
        var q = minta && minta[i];
        if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data), basi: false, tulis: false };
      });
    },
    hapusSemua: function () {
      this.c = {}; this.inflight = {}; this.epoch++;
      try { sessionStorage.removeItem('swr_' + Sesi.uid); } catch (e) {}
    },
    prefetch: function (daftar, segera) {
      var self = this;
      var f = function () {
        var seen = {};
        daftar.forEach(function (x) {
          var k = self.kunci(x[0], x[1]);
          if (seen[k]) return;
          seen[k] = 1;
          if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true);
        });
      };
      if (segera) f();
      else if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 });
      else setTimeout(f, 900);
    },
    simpanSesi: debounce(function () {
      try {
        var o = {};
        Object.keys(Data.c)
          .sort(function (a, b) { return Data.c[b].t - Data.c[a].t; })
          .slice(0, 30)
          .forEach(function (k) { o[k] = Data.c[k]; });
        sessionStorage.setItem('swr_' + Sesi.uid, JSON.stringify(o));
      } catch (e) {}
    }, 1200),
    pulihkanSesi: function () {
      try {
        var o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid) || '{}');
        Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; });
      } catch (e) {}
    }
  };

  window.API = API;
  window.Sesi = Sesi;
  window.Data = Data;
  window.Q = function (a, p, o) { return Data.ambil(a, p, o); };
  window.T = function (a, p, o) { return API.panggil(a, p, o); };
  window.hashData = hashData;
  window.debounce = debounce;
  window.fmtTgl = function (val) {
    if (!val) return '-';
    var s = String(val).trim();
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})(.*)$/);
    if (m) return m[3] + '-' + m[2] + '-' + m[1] + (m[4] && m[4].length <= 6 ? m[4] : '');
    return s;
  };
})();
