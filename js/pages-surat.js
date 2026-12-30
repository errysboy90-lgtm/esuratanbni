/**
 * pages-surat.js — Dashboard, Surat Masuk, Surat Keluar (+ Doc Engine),
 * Surat Jalan Batch (+ Thermal Printer), Kontrak Keluar/Masuk, E-Faktur, Arsip Penting.
 */
(function () {
  var R = window.Router;
  var esc = window.esc;
  var rp = window.rp;

  var JENIS_SURAT = [
    { kode: 'SPN', nama: 'SPN — Surat Penawaran (SK)' },
    { kode: 'SPP', nama: 'SPP — Surat Permintaan Penawaran (SK)' },
    { kode: 'PO', nama: 'PO — Purchase Order (KTR)' },
    { kode: 'SPK', nama: 'SPK — Surat Perintah Kerja (KTR)' },
    { kode: 'KTR', nama: 'KTR — Kontrak / Perjanjian (KTR)' },
    { kode: 'ADD', nama: 'ADD — Addendum Kontrak (KTR)' },
    { kode: 'BAP', nama: 'BAP — Berita Acara Pemeriksaan (BA)' },
    { kode: 'BAST', nama: 'BAST — Berita Acara Serah Terima (BA)' },
    { kode: 'SJ', nama: 'SJ — Surat Jalan / Delivery Order (SK)' },
    { kode: 'INV', nama: 'INV — Surat Permohonan Pembayaran (SK)' },
    { kode: 'KWT', nama: 'KWT — Kwitansi (SK)' },
    { kode: 'SKS', nama: 'SKS — Surat Kuasa (SK)' },
    { kode: 'SPY', nama: 'SPY — Surat Pernyataan (SK)' },
    { kode: 'SPW', nama: 'SPW — Surat Permohonan Perpanjangan Waktu (SK)' },
    { kode: 'STG', nama: 'STG — Surat Teguran / Peringatan (SK)' },
    { kode: 'SU', nama: 'SU — Surat Undangan (SK)' },
    { kode: 'ST', nama: 'ST — Surat Tugas / Surat Keputusan Internal (SK)' },
    { kode: 'SK', nama: 'SK — Surat Keluar Umum (SK)' },
    { kode: 'SBANK', nama: 'SBANK — Surat Bank (SK)' },
    { kode: 'NT', nama: 'NT — Nota (SK)' }
  ];

  function badgeStatus(s) {
    var st = String(s || '').toLowerCase();
    if (st === 'aktif' || st === 'terverifikasi' || st === 'lunas' || st === 'dikirim' || st === 'terbit' || st === 'normal') return '<span class="badge badge-ok"><span class="pulse-dot ok"></span>' + esc(s) + '</span>';
    if (st === 'draf' || st === 'diproses' || st === 'menunggu' || st === 'menunggu_ttd' || st === 'siap kirim') return '<span class="badge badge-warn"><span class="pulse-dot warn"></span>' + esc(s) + '</span>';
    return '<span class="badge badge-err"><span class="pulse-dot err"></span>' + esc(s) + '</span>';
  }

  window.animateKpiCounters = function (root) {
    if (!root) return;
    var els = root.querySelectorAll('.kpi-val[data-kpi-target]');
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    els.forEach(function (el) {
      var target = parseInt(el.getAttribute('data-kpi-target'), 10);
      if (isNaN(target)) return;
      if (reduced || target === 0) {
        el.textContent = target.toLocaleString('id-ID');
        return;
      }
      var start = performance.now();
      var dur = 560;
      function step(now) {
        var t = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(target * eased).toLocaleString('id-ID');
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = target.toLocaleString('id-ID');
      }
      el.textContent = '0';
      requestAnimationFrame(step);
    });
  };

  function modalHapus(judul, onConfirm) {
    window.showModal('Konfirmasi Hapus',
      '<p style="margin:0 0 18px;color:var(--text-muted)">Apakah Anda yakin ingin menghapus <strong>' + esc(judul) + '</strong>? Tindakan ini tercatat di History Log.</p>' +
      '<div style="display:flex;justify-content:flex-end;gap:10px">' +
      '  <button class="btn btn-ghost" onclick="closeModal()">Batal</button>' +
      '  <button class="btn btn-danger" id="btn-confirm-del">Ya, Hapus</button>' +
      '</div>'
    );
    setTimeout(function () {
      var b = document.getElementById('btn-confirm-del');
      if (b) b.onclick = function () { window.closeModal(); onConfirm(); };
    }, 30);
  }

  // 1. DASHBOARD (1:1 Stitch admin_dashboard_w_07)
  R.daftar('dashboard', {
    judul: 'Dashboard',
    muat: function () { return [['dash.summary', {}]]; },
    render: function (ctx) {
      return window.Q('dash.summary', {}).then(function (d) {
        if (ctx.basi()) return;
        var k = d.kpi || {};
        var trend = d.monthlyTrend || [0,0,0,0,0,0,0,0,0,0,0,0];
        var maxT = Math.max.apply(null, trend.concat([1]));
        var pts = trend.map(function (v, idx) {
          var x = 20 + idx * 51.36;
          var y = Math.round(180 - (v / maxT) * 145);
          return { x: Math.round(x), y: y, v: v };
        });
        var linePath = 'M ' + pts.map(function (p) { return p.x + ',' + p.y; }).join(' L ');
        var areaPath = linePath + ' L ' + pts[pts.length - 1].x + ',185 L ' + pts[0].x + ',185 Z';
        var bulanNama = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
        var dotsSvg = pts.map(function (p, idx) {
          return '<g class="spark-pt-group">' +
            '<circle class="spark-dot" data-spark-dot="' + idx + '" cx="' + p.x + '" cy="' + p.y + '" fill="#0d1321" r="3.5" stroke="#00d4ff" stroke-width="2"></circle>' +
            '<circle data-spark-hit="' + idx + '" cx="' + p.x + '" cy="' + p.y + '" r="16" fill="transparent" style="cursor:pointer" tabindex="0" aria-label="' + bulanNama[idx] + ': ' + p.v + ' dokumen"></circle>' +
            '</g>';
        }).join('');

        var totalDocs = (k.suratMasuk || 0) + (k.suratKeluar || 0) + (k.suratJalan || 0);
        var sd = d.statusDist || {
          aktif: Math.max(0, totalDocs + (k.kontrakAktif || 0) - (k.expiredCount || 0)),
          draf: 0,
          expired: k.expiredCount || 0
        };
        var realTot = sd.aktif + sd.draf + sd.expired;
        var totDist = Math.max(1, realTot);
        var pctA = realTot ? Math.round((sd.aktif / totDist) * 100) : 0;
        var pctD = realTot ? Math.round((sd.draf / totDist) * 100) : 0;
        var pctE = realTot ? Math.max(0, 100 - pctA - pctD) : 0;
        var C = 351.86;
        var lenA = (sd.aktif / totDist) * C;
        var lenD = (sd.draf / totDist) * C;
        var lenE = (sd.expired / totDist) * C;
        var radHtml = (d.radarTop10 || []).slice(0, 5).map(function (r) {
          var cls = r.status_warna === 'MERAH' ? 'badge-err' : r.status_warna === 'KUNING' ? 'badge-warn' : 'badge-ok';
          var dotCls = r.status_warna === 'MERAH' ? 'err' : r.status_warna === 'KUNING' ? 'warn' : 'ok';
          var txt = r.hari_sisa < 0 ? r.hari_sisa + ' Hari' : r.hari_sisa + ' Hari';
          var lbl = r.status_warna === 'MERAH' ? 'Expired' : r.status_warna === 'KUNING' ? 'Segera' : 'Aman';
          return '<tr><td style="font-weight:500">' + esc(r.perihal) + '</td><td style="color:var(--text-muted)">' + esc(window.fmtTgl(r.expired_date)) + '</td><td style="font-weight:600;color:' + (r.hari_sisa < 0 ? 'var(--error-strong)' : 'var(--tertiary)') + '">' + txt + '</td><td><span class="badge ' + cls + '"><span class="pulse-dot ' + dotCls + '"></span>' + lbl + '</span></td><td><a href="#/radar-tenggat" style="color:var(--accent);font-size:12px;font-weight:600">View</a></td></tr>';
        }).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--text-muted)">Belum ada dokumen dengan tenggat waktu.</td></tr>';

        var logHtml = (d.recentLogs || []).slice(0, 5).map(function (l) {
          var actor = l.user_email || (window.Sesi.me && (window.Sesi.me.nama || window.Sesi.me.username || window.Sesi.me.email)) || '-';
          return '<tr><td style="font-weight:600;color:var(--primary)">' + esc(l.new_value || l.id) + '</td><td>' + esc(l.sheet_affected) + '</td><td style="color:var(--text-muted)">' + esc(window.fmtTgl(l.timestamp)) + '</td><td>' + esc(actor) + '</td><td><span class="badge badge-ok"><span class="pulse-dot ok"></span>' + esc(l.action) + '</span></td></tr>';
        }).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--text-muted)">Belum ada aktivitas terbaru.</td></tr>';

        // Build 12-week (84 days) Activity Heatmap
        var dayMap = Object.assign({}, d.dailyActivity || {});
        if (!Object.keys(dayMap).length && d.recentLogs) {
          d.recentLogs.forEach(function (l) {
            var m = String(l.timestamp || '').match(/^(\d{4}-\d{2}-\d{2})/);
            if (m) dayMap[m[1]] = (dayMap[m[1]] || 0) + 1;
          });
        }
        var hmEnd = new Date();
        hmEnd.setHours(0, 0, 0, 0);
        var hmStart = new Date(hmEnd.getTime());
        hmStart.setDate(hmStart.getDate() - 83);
        var startDow = (hmStart.getDay() + 6) % 7; // Mon=0..Sun=6
        hmStart.setDate(hmStart.getDate() - startDow);
        var hmWeeks = [];
        var hmMonthLabels = [];
        var hmMax = 1;
        var hmTotal = 0;
        var hmShortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];
        var prevMon = -1;
        for (var wk = 0; wk < 12; wk++) {
          var wkCells = [];
          var wkMonLbl = '';
          for (var dy = 0; dy < 7; dy++) {
            var curD = new Date(hmStart.getTime());
            curD.setDate(hmStart.getDate() + wk * 7 + dy);
            var isoKey = curD.getFullYear() + '-' + String(curD.getMonth() + 1).padStart(2, '0') + '-' + String(curD.getDate()).padStart(2, '0');
            var cnt = dayMap[isoKey] || 0;
            if (curD <= hmEnd) {
              hmTotal += cnt;
              if (cnt > hmMax) hmMax = cnt;
            }
            if (dy === 0 && curD.getMonth() !== prevMon) {
              wkMonLbl = hmShortMonths[curD.getMonth()];
              prevMon = curD.getMonth();
            }
            wkCells.push({ key: isoKey, cnt: cnt, future: curD > hmEnd });
          }
          hmMonthLabels.push(wkMonLbl);
          hmWeeks.push(wkCells);
        }
        var hmGridHtml = hmWeeks.map(function (cells) {
          return '<div class="hm-week">' + cells.map(function (c) {
            if (c.future) return '<div class="hm-cell hm-lvl-0" style="opacity:0.25;pointer-events:none"></div>';
            var lvl = c.cnt === 0 ? 0 : c.cnt >= hmMax ? 4 : c.cnt >= Math.ceil(hmMax * 0.66) ? 3 : c.cnt >= Math.ceil(hmMax * 0.33) ? 2 : 1;
            return '<div class="hm-cell hm-lvl-' + lvl + '" data-hm-date="' + c.key + '" data-hm-cnt="' + c.cnt + '"></div>';
          }).join('') + '</div>';
        }).join('');
        var hmMonthsHtml = '<div></div>' + hmMonthLabels.map(function (lbl) { return '<div>' + esc(lbl) + '</div>'; }).join('');

        var sapaan = (window.Sesi.boot && window.Sesi.boot.branding && window.Sesi.boot.branding.orgCode) || (window.Sesi.me && window.Sesi.me.nama) || 'Admin';
        ctx.el.innerHTML =
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:24px">' +
          '  <div><div style="font-size:12.5px;color:var(--text-muted);margin-bottom:2px">e-Surat BNI &rsaquo; <span style="color:var(--accent);font-weight:600">Dashboard</span></div><h1 style="margin:0;font-size:32px;font-weight:700;letter-spacing:-0.02em;line-height:40px">Selamat Datang, ' + esc(sapaan) + '!</h1><p style="margin:4px 0 0;font-size:13px;color:var(--text-muted)">Real-time overview of correspondence, QR verifications, and operational metrics.</p></div>' +
          '  <div class="glass-card" style="padding:8px 14px;display:inline-flex;align-items:center;gap:8px;font-size:13px;color:var(--text-muted)"><span class="pulse-dot ok"></span><span>Tahun Buku 2026</span></div>' +
          '</div>' +
          '<section class="kpi-grid">' +
          '  <div class="glass-card"><div class="kpi-top"><div><div class="kpi-lbl">Terbit Surat Keluar</div><div class="kpi-val" data-kpi-target="' + (k.suratKeluar || 0) + '">' + (k.suratKeluar || 0) + '</div></div><div class="kpi-ico">' + window.svgIcon('send') + '</div></div><div class="kpi-foot"><span>Siap diterbitkan</span><a href="#/surat-keluar" class="pill-link">Terbitkan &rarr;</a></div></div>' +
          '  <div class="glass-card"><div class="kpi-top"><div><div class="kpi-lbl">Surat Jalan Batch</div><div class="kpi-val" data-kpi-target="' + (k.suratJalan || 0) + '">' + (k.suratJalan || 0) + '</div></div><div class="kpi-ico">' + window.svgIcon('truck') + '</div></div><div class="kpi-foot"><span>Surat Jalan: <strong>' + (k.suratJalan || 0) + '</strong></span><a href="#/surat-jalan" class="pill-link">Buat Batch &rarr;</a></div></div>' +
          '  <div class="glass-card"><div class="kpi-top"><div><div class="kpi-lbl" style="text-transform:none;letter-spacing:0">Total Surat Masuk</div><div class="kpi-val" data-kpi-target="' + (k.suratMasuk || 0) + '">' + (k.suratMasuk || 0) + '</div></div><div class="kpi-ico">' + window.svgIcon('inbox') + '</div></div><div class="kpi-foot" style="justify-content:flex-start;gap:6px"><span style="color:var(--accent-dim);display:inline-flex">' + window.svgIcon('trendUp') + '</span><span style="color:var(--accent-dim);font-weight:600">+8.4%</span><span style="color:var(--text-muted)">from last month</span></div></div>' +
          '  <div class="glass-card"><div class="kpi-top"><div><div class="kpi-lbl">Radar Tenggat</div><div class="kpi-val" data-kpi-target="' + (d.radarTop10 ? d.radarTop10.length : 0) + '">' + (d.radarTop10 ? d.radarTop10.length : 0) + '</div></div><div class="kpi-ico warn">' + window.svgIcon('radar') + '</div></div><div class="kpi-foot"><span><strong style="color:var(--error-strong)">' + (k.expiredCount || 0) + ' Expired</strong>, <strong style="color:var(--tertiary)">' + (k.warningCount || 0) + ' Segera</strong></span></div></div>' +
          '</section>' +
          '<section class="dash-charts-grid">' +
          '  <div class="glass-card" style="display:flex;flex-direction:column;justify-content:space-between">' +
          '    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px">' +
          '      <div><h3 style="margin:0;font-size:18px;font-weight:600">Monthly Document Trend</h3><p style="margin:2px 0 0;font-size:13px;color:var(--text-muted)">Last 12 months (Jan – Dec) · Arahkan kursor ke titik</p></div>' +
          '      <span class="badge badge-ok"><span class="pulse-dot ok"></span>2026</span>' +
          '    </div>' +
          '    <div id="dash-spark-wrap" class="spark-wrap">' +
          '      <svg style="width:100%;height:100%;overflow:visible" preserveAspectRatio="none" viewBox="0 0 600 200">' +
          '        <defs><linearGradient id="cyanAreaGrad" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#00d4ff" stop-opacity="0.32"></stop><stop offset="100%" stop-color="#00d4ff" stop-opacity="0"></stop></linearGradient></defs>' +
          '        <line stroke="#3c494e" stroke-dasharray="4 4" stroke-opacity="0.35" x1="0" x2="600" y1="20" y2="20"></line>' +
          '        <line stroke="#3c494e" stroke-dasharray="4 4" stroke-opacity="0.35" x1="0" x2="600" y1="65" y2="65"></line>' +
          '        <line stroke="#3c494e" stroke-dasharray="4 4" stroke-opacity="0.35" x1="0" x2="600" y1="110" y2="110"></line>' +
          '        <line stroke="#3c494e" stroke-dasharray="4 4" stroke-opacity="0.35" x1="0" x2="600" y1="155" y2="155"></line>' +
          '        <line stroke="#3c494e" stroke-opacity="0.5" x1="0" x2="600" y1="185" y2="185"></line>' +
          '        <line id="dash-spark-guide" class="spark-guide" x1="0" x2="0" y1="15" y2="185"></line>' +
          '        <path d="' + areaPath + '" fill="url(#cyanAreaGrad)"></path>' +
          '        <path d="' + linePath + '" fill="none" stroke="#00d4ff" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"></path>' +
          dotsSvg +
          '      </svg>' +
          '      <div id="dash-spark-tip" class="spark-tip" role="tooltip"></div>' +
          '    </div>' +
          '    <div style="display:flex;justify-content:space-between;font-size:10px;font-weight:600;color:var(--text-muted);margin-top:8px"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>' +
          '  </div>' +
          '  <div class="glass-card" style="display:flex;flex-direction:column;justify-content:space-between">' +
          '    <div><h3 style="margin:0;font-size:18px;font-weight:600">Document Status Distribution</h3><p style="margin:2px 0 0;font-size:13px;color:var(--text-muted)">Current repository breakdown</p></div>' +
          '    <div style="display:flex;align-items:center;justify-content:center;position:relative;margin:16px 0">' +
          '      <svg style="width:168px;height:168px;transform:rotate(-90deg)" viewBox="0 0 160 160">' +
          '        <circle cx="80" cy="80" fill="transparent" r="56" stroke="#00d4ff" stroke-dasharray="' + lenA.toFixed(1) + ' ' + C + '" stroke-dashoffset="0" stroke-width="22"></circle>' +
          '        <circle cx="80" cy="80" fill="transparent" r="56" stroke="#d0bcff" stroke-dasharray="' + lenD.toFixed(1) + ' ' + C + '" stroke-dashoffset="-' + lenA.toFixed(1) + '" stroke-width="22"></circle>' +
          '        <circle cx="80" cy="80" fill="transparent" r="56" stroke="#ffb4ab" stroke-dasharray="' + lenE.toFixed(1) + ' ' + C + '" stroke-dashoffset="-' + (lenA + lenD).toFixed(1) + '" stroke-width="22"></circle>' +
          '      </svg>' +
          '      <div style="position:absolute;text-align:center"><div style="font-size:24px;font-weight:700">' + totalDocs + '</div><div style="font-size:10px;font-weight:600;color:var(--text-muted);text-transform:uppercase">Total</div></div>' +
          '    </div>' +
          '    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding-top:12px;border-top:1px solid var(--border)">' +
          '      <div style="text-align:center;padding:8px;border-radius:8px;background:var(--surface-low)"><div style="font-size:11px;font-weight:600;color:var(--accent)">Aktif</div><div style="font-size:12px;color:var(--text-muted)">' + pctA + '% (' + sd.aktif + ')</div></div>' +
          '      <div style="text-align:center;padding:8px;border-radius:8px;background:var(--surface-low)"><div style="font-size:11px;font-weight:600;color:var(--secondary)">Draf</div><div style="font-size:12px;color:var(--text-muted)">' + pctD + '% (' + sd.draf + ')</div></div>' +
          '      <div style="text-align:center;padding:8px;border-radius:8px;background:var(--surface-low)"><div style="font-size:11px;font-weight:600;color:var(--error-strong)">Expired</div><div style="font-size:12px;color:var(--text-muted)">' + pctE + '% (' + sd.expired + ')</div></div>' +
          '    </div>' +
          '  </div>' +
          '</section>' +
          '<section class="glass-card" style="margin-bottom:24px">' +
          '  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px">' +
          '    <div><h3 style="margin:0;font-size:16px;font-weight:600">Activity Heatmap</h3><p style="margin:2px 0 0;font-size:12px;color:var(--text-muted)">' + hmTotal + ' aktivitas surat &amp; dokumen dalam 12 minggu terakhir</p></div>' +
          '    <div class="hm-legend"><span>Less</span><span class="hm-cell hm-lvl-0"></span><span class="hm-cell hm-lvl-1"></span><span class="hm-cell hm-lvl-2"></span><span class="hm-cell hm-lvl-3"></span><span class="hm-cell hm-lvl-4"></span><span>More</span></div>' +
          '  </div>' +
          '  <div class="hm-scroll">' +
          '    <div class="hm-board">' +
          '      <div class="hm-months">' + hmMonthsHtml + '</div>' +
          '      <div class="hm-body">' +
          '        <div class="hm-days"><span>Sen</span><span></span><span>Rab</span><span></span><span>Jum</span><span></span><span>Min</span></div>' +
          hmGridHtml +
          '      </div>' +
          '    </div>' +
          '  </div>' +
          '  <div id="dash-hm-tip" class="hm-tip"></div>' +
          '</section>' +
          '<section class="dash-tables-grid">' +
          '  <div class="glass-card" style="padding:0;overflow:hidden">' +
          '    <div style="padding:18px 20px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">' +
          '      <div><h3 style="margin:0;font-size:16px;font-weight:600">Recent Activity</h3><p style="margin:2px 0 0;font-size:12px;color:var(--text-muted)">Latest correspondence and verification logs</p></div>' +
          '      <span style="font-size:11px;color:var(--text-muted);font-weight:600">5 latest entries</span>' +
          '    </div>' +
          '    <div style="overflow-x:auto"><table><thead><tr><th>Nomor</th><th>Tabel</th><th>Tanggal</th><th>User</th><th>Aksi</th></tr></thead><tbody>' + logHtml + '</tbody></table></div>' +
          '  </div>' +
          '  <div class="glass-card" style="padding:0;overflow:hidden">' +
          '    <div style="padding:18px 20px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">' +
          '      <div><h3 style="margin:0;font-size:16px;font-weight:600">Radar Tenggat</h3><p style="margin:2px 0 0;font-size:12px;color:var(--text-muted)">Expiring and expired document deadlines</p></div>' +
          '      <a href="#/radar-tenggat" style="font-size:11px;color:var(--accent);font-weight:600">Lihat Semua &rarr;</a>' +
          '    </div>' +
          '    <div style="overflow-x:auto"><table><thead><tr><th>Perihal</th><th>Expired Date</th><th>Hari Sisa</th><th>Status</th><th>View</th></tr></thead><tbody>' + radHtml + '</tbody></table></div>' +
          '  </div>' +
          '</section>';

        window.animateKpiCounters(ctx.el);

        // Interactive Sparkline Tooltip
        var sparkWrap = ctx.el.querySelector('#dash-spark-wrap');
        var sparkTip = ctx.el.querySelector('#dash-spark-tip');
        var sparkGuide = ctx.el.querySelector('#dash-spark-guide');
        function showSparkTip(idx) {
          var p = pts[idx];
          if (!p || !sparkWrap || !sparkTip) return;
          ctx.el.querySelectorAll('[data-spark-dot]').forEach(function (dot) {
            dot.classList.toggle('active', Number(dot.getAttribute('data-spark-dot')) === idx);
          });
          if (sparkGuide) {
            sparkGuide.setAttribute('x1', p.x);
            sparkGuide.setAttribute('x2', p.x);
            sparkGuide.classList.add('show');
          }
          var prevV = idx > 0 ? pts[idx - 1].v : p.v;
          var diff = p.v - prevV;
          var diffHtml = idx === 0 ? '<span style="color:var(--text-muted)">Awal tahun</span>'
            : diff > 0 ? '<span style="color:var(--accent)">+' + diff + ' vs bln lalu</span>'
            : diff < 0 ? '<span style="color:var(--error-strong)">' + diff + ' vs bln lalu</span>'
            : '<span style="color:var(--text-muted)">Sama dgn bln lalu</span>';
          sparkTip.innerHTML =
            '<div style="font-size:11px;font-weight:600;color:var(--text-muted)">' + bulanNama[idx] + ' 2026</div>' +
            '<div style="font-size:15px;font-weight:700;color:var(--text);margin:2px 0">' + p.v + ' dokumen</div>' +
            '<div style="font-size:10.5px;font-weight:600">' + diffHtml + '</div>';
          var leftPct = Math.max(12, Math.min(88, (p.x / 600) * 100));
          var topPx = Math.max(8, (p.y / 200) * sparkWrap.clientHeight - 10);
          sparkTip.style.left = leftPct + '%';
          sparkTip.style.top = topPx + 'px';
          sparkTip.classList.add('show');
        }
        function hideSparkTip() {
          if (sparkTip) sparkTip.classList.remove('show');
          if (sparkGuide) sparkGuide.classList.remove('show');
          ctx.el.querySelectorAll('[data-spark-dot]').forEach(function (dot) { dot.classList.remove('active'); });
        }
        ctx.on('mouseenter', '[data-spark-hit]', function (e, el) { showSparkTip(Number(el.getAttribute('data-spark-hit'))); });
        ctx.on('focus', '[data-spark-hit]', function (e, el) { showSparkTip(Number(el.getAttribute('data-spark-hit'))); });
        ctx.on('click', '[data-spark-hit]', function (e, el) { showSparkTip(Number(el.getAttribute('data-spark-hit'))); });
        if (sparkWrap) sparkWrap.addEventListener('mouseleave', hideSparkTip);

        // Activity Heatmap Tooltip
        var hmTip = ctx.el.querySelector('#dash-hm-tip');
        ctx.on('mouseenter', '[data-hm-date]', function (e, el) {
          if (!hmTip) return;
          var dt = el.getAttribute('data-hm-date');
          var cnt = el.getAttribute('data-hm-cnt');
          hmTip.innerHTML = '<strong>' + esc(window.fmtTgl(dt)) + '</strong> · ' + cnt + ' aktivitas';
          var rect = el.getBoundingClientRect();
          hmTip.style.left = Math.min(window.innerWidth - 180, Math.max(12, rect.left + rect.width / 2 - 70)) + 'px';
          hmTip.style.top = Math.max(10, rect.top - 36) + 'px';
          hmTip.classList.add('show');
        });
        ctx.on('mouseleave', '[data-hm-date]', function () {
          if (hmTip) hmTip.classList.remove('show');
        });
      });
    }
  });

  // 2. SURAT MASUK
  R.daftar('surat-masuk', {
    judul: 'Surat Masuk',
    muat: function () { return [['suratMasuk.list', {}]]; },
    render: function (ctx) {
      return window.Q('suratMasuk.list', {}).then(function (rows) {
        if (ctx.basi()) return;
        ctx.el.innerHTML =
          '<div class="glass-card">' +
          '  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px">' +
          '    <input id="sm-q" name="sm_search" autocomplete="new-password" readonly onfocus="this.removeAttribute(\'readonly\')" data-lpignore="true" class="input" placeholder="Cari pengirim / perihal..." style="max-width:300px">' +
          '    <button class="btn btn-primary" id="sm-add">' + window.svgIcon('plus') + ' Tambah Surat Masuk</button>' +
          '  </div>' +
          '  <div class="tbl-wrap"><table><thead><tr><th>Agenda</th><th>Tanggal</th><th>Pengirim</th><th>Perihal</th><th>Status</th><th>Aksi</th></tr></thead><tbody id="sm-tb"></tbody></table></div>' +
          '</div>';

        function draw(list) {
          ctx.el.querySelector('#sm-tb').innerHTML = list.map(function (r) {
            return '<tr><td><strong>' + esc(r.nomor_agenda) + '</strong></td><td>' + esc(window.fmtTgl(r.tanggal)) + '</td><td>' + esc(r.pengirim) + '</td><td>' + esc(r.perihal) + '</td><td>' + badgeStatus(r.status) + '</td>' +
              '<td><div style="display:flex;gap:6px"><button class="btn btn-secondary btn-sm" data-view-sm="' + esc(r.id) + '" title="Lihat Detail">' + window.svgIcon('eye') + '</button><button class="btn btn-ghost btn-sm" data-edit="' + esc(r.id) + '" title="Edit">' + window.svgIcon('edit') + '</button><button class="btn btn-danger btn-sm" data-del="' + esc(r.id) + '" title="Hapus">' + window.svgIcon('trash') + '</button></div></td></tr>';
          }).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">Belum ada surat masuk.</td></tr>';
        }
        draw(rows);

        ctx.on('input', '#sm-q', function (e, el) {
          var q = el.value.toLowerCase();
          draw(rows.filter(function (r) { return (r.pengirim + ' ' + r.perihal + ' ' + r.nomor_agenda).toLowerCase().indexOf(q) > -1; }));
        });
        ctx.on('click', '#sm-add', function () { formSm({}); });
        ctx.on('click', '[data-view-sm]', function (e, el) {
          var r = rows.find(function (x) { return x.id === el.getAttribute('data-view-sm'); });
          if (!r) return;
          window.showModal('Detail Surat Masuk: ' + r.nomor_agenda,
            '<div style="display:grid;gap:10px;font-size:13.5px">' +
            '  <div><span style="color:var(--text-muted)">Nomor Agenda:</span><br><strong>' + esc(r.nomor_agenda) + '</strong></div>' +
            '  <div><span style="color:var(--text-muted)">Tanggal Surat:</span><br><strong>' + esc(window.fmtTgl(r.tanggal)) + '</strong></div>' +
            '  <div><span style="color:var(--text-muted)">Pengirim:</span><br><strong>' + esc(r.pengirim) + '</strong></div>' +
            '  <div><span style="color:var(--text-muted)">Perihal:</span><br><strong>' + esc(r.perihal) + '</strong></div>' +
            '  <div><span style="color:var(--text-muted)">Unit / Status:</span><br>' + esc(r.unit || 'Pusat') + ' · ' + badgeStatus(r.status) + '</div>' +
            (r.file_path ? '  <div><a class="btn btn-primary btn-sm" href="' + esc(r.file_path) + '" target="_blank" rel="noopener">Buka Berkas Scan &rarr;</a></div>' : '') +
            '</div>'
          );
        });
        ctx.on('click', '[data-edit]', function (e, el) {
          var r = rows.find(function (x) { return x.id === el.getAttribute('data-edit'); });
          if (r) formSm(r);
        });
        ctx.on('click', '[data-del]', function (e, el) {
          var id = el.getAttribute('data-del');
          modalHapus('Surat Masuk ' + id, function () {
            window.T('suratMasuk.delete', { id: id }).then(function () { window.toast('Dihapus', 'ok'); R.muatUlang(true); });
          });
        });

        function formSm(r) {
          window.showModal(r.id ? 'Edit Surat Masuk' : 'Tambah Surat Masuk',
            '<div class="form-grid">' +
            '  <div class="field"><label>Tanggal Surat</label><input id="f-tgl" type="date" class="input" value="' + esc(r.tanggal || new Date().toISOString().slice(0, 10)) + '"></div>' +
            '  <div class="field"><label>Status</label><select id="f-st" class="input"><option ' + (r.status === 'Diterima' ? 'selected' : '') + '>Diterima</option><option ' + (r.status === 'Diproses' ? 'selected' : '') + '>Diproses</option><option ' + (r.status === 'Selesai' ? 'selected' : '') + '>Selesai</option></select></div>' +
            '  <div class="field form-full"><label>Pengirim</label><input id="f-peng" class="input" value="' + esc(r.pengirim || '') + '" placeholder="Nama instansi / pengirim"></div>' +
            '  <div class="field form-full"><label>Perihal</label><input id="f-per" class="input" value="' + esc(r.perihal || '') + '" placeholder="Ringkasan perihal surat"></div>' +
            '  <div class="field form-full"><label>Unggah Hasil Pindai (Max 50 MB)</label><input id="f-file" type="file" class="input"></div>' +
            '</div>' +
            '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px"><button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-primary" id="f-save">Simpan</button></div>'
          );
          document.getElementById('f-save').onclick = async function () {
            try {
              var file = document.getElementById('f-file').files[0];
              var fp = r.file_path || '';
              if (file) fp = await window.uploadFileChunked(file, 'FOLDER_SURAT_MASUK');
              await window.T('suratMasuk.save', {
                id: r.id || '', tanggal: document.getElementById('f-tgl').value,
                pengirim: document.getElementById('f-peng').value, perihal: document.getElementById('f-per').value,
                status: document.getElementById('f-st').value, file_path: fp
              });
              window.closeModal(); window.toast('Surat Masuk tersimpan!', 'ok'); R.muatUlang(true);
            } catch (err) {
              window.toast('Gagal unggah/simpan: ' + (err.message || err), 'err');
            }
          };
        }
      });
    }
  });

  // 3. SURAT KELUAR + DOC ENGINE
  R.daftar('surat-keluar', {
    judul: 'Surat Keluar & Template Doc Engine',
    muat: function () { return [['suratKeluar.list', {}], ['de.template.list', {}], ['de.dokumen.list', {}], ['de.pejabat.list', {}], ['suratJalan.list', {}]]; },
    render: function (ctx) {
      return Promise.all([
        window.Q('suratKeluar.list', {}),
        window.Q('de.template.list', {}),
        window.Q('de.dokumen.list', {}),
        window.Q('de.pejabat.list', {}),
        window.Q('suratJalan.list', {})
      ]).then(function (res) {
        if (ctx.basi()) return;
        var rows = res[0], tpls = res[1], deDocs = res[2], pjbs = res[3] || [], sjListSk = res[4] || [];
        var tab = ctx.state.tab || 'surat';

        ctx.el.innerHTML =
          '<div class="tabs">' +
          '  <button class="tab-btn ' + (tab === 'surat' ? 'active' : '') + '" data-tab="surat">19 Jenis Surat Keluar</button>' +
          '  <button class="tab-btn ' + (tab === 'docengine' ? 'active' : '') + '" data-tab="docengine">Template Doc Engine (Google Docs/PIN)</button>' +
          '</div>' +
          '<div id="sk-body"></div>';

        var body = ctx.el.querySelector('#sk-body');
        if (tab === 'surat') {
          var isSuperAdminSk = window.Sesi && window.Sesi.me && String(window.Sesi.me.role || '').toLowerCase() === 'super admin';
          body.innerHTML =
            '<div class="glass-card">' +
            '  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:16px">' +
            '    <input id="sk-q" name="sk_search" autocomplete="new-password" readonly onfocus="this.removeAttribute(\'readonly\')" data-lpignore="true" class="input" placeholder="Cari nomor / perihal..." style="max-width:300px">' +
            '    <div style="display:flex;gap:8px;flex-wrap:wrap">' +
            (isSuperAdminSk ? '      <button class="btn btn-danger btn-sm" id="sk-reset-nomor" title="Reset Counter Nomor Surat Keluar (Khusus Super Admin)">Reset Nomor</button>' : '') +
            '      <button class="btn btn-secondary btn-sm" id="sk-print-batch">' + window.svgIcon('print') + ' Cetak Pilih</button>' +
            '      <button class="btn btn-primary" id="sk-add">' + window.svgIcon('plus') + ' Terbitkan Surat Keluar</button>' +
            '    </div>' +
            '  </div>' +
            '  <div class="tbl-wrap"><table><thead><tr><th style="width:36px"><input type="checkbox" id="sk-chk-all" title="Pilih Semua"></th><th>Nomor Surat</th><th>Jenis</th><th>Perihal</th><th>Tgl Terbit</th><th>Status</th><th>Aksi</th></tr></thead><tbody id="sk-tb"></tbody></table></div>' +
            '</div>';

          function drawSk(list) {
            ctx.el.querySelector('#sk-tb').innerHTML = list.map(function (r) {
              return '<tr><td><input type="checkbox" class="sk-row-chk" value="' + esc(r.id) + '"></td><td><strong style="font-family:monospace">' + esc(r.nomor) + '</strong> <button class="btn btn-ghost btn-sm" data-copy="' + esc(r.nomor) + '" title="Salin Nomor">' + window.svgIcon('copy') + '</button></td>' +
                '<td>' + esc(r.kode_jenis) + '</td><td>' + esc(r.perihal) + '</td><td>' + esc(window.fmtTgl(r.tanggal_terbit)) + '</td><td>' + badgeStatus(r.status) + '</td>' +
                '<td><div style="display:flex;gap:6px">' +
                '<button class="btn btn-secondary btn-sm" data-view-sk="' + esc(r.id) + '" title="Lihat Detail / Pratinjau">' + window.svgIcon('eye') + '</button>' +
                '<button class="btn btn-ghost btn-sm" data-print-sk="' + esc(r.id) + '" title="Cetak">' + window.svgIcon('print') + '</button>' +
                '<button class="btn btn-ghost btn-sm" data-qr="' + esc(r.id) + '" title="Preview QR">' + window.svgIcon('qr') + '</button>' +
                (r.status === 'Draf' ? '<button class="btn btn-primary btn-sm" data-app="' + esc(r.id) + '" title="Approve">' + window.svgIcon('check') + '</button>' : '') +
                '<button class="btn btn-ghost btn-sm" data-edit-sk="' + esc(r.id) + '" title="Edit">' + window.svgIcon('edit') + '</button>' +
                (r.status !== 'Dibatalkan' ? '<button class="btn btn-ghost btn-sm" data-cancel-sk="' + esc(r.id) + '" title="Batalkan Nomor" style="color:var(--warning)">' + window.svgIcon('cancel') + '</button>' : '') +
                '<button class="btn btn-danger btn-sm" data-del-sk="' + esc(r.id) + '" title="Hapus">' + window.svgIcon('trash') + '</button>' +
                '</div></td></tr>';
            }).join('') || '<tr><td colspan="7" style="text-align:center;color:var(--text-muted)">Belum ada surat keluar.</td></tr>';
          }
          drawSk(rows);

          function buildSkPagesHtml(targets) {
            var br = (window.Sesi && window.Sesi.boot && window.Sesi.boot.branding) || {};
            var orgNama = br.orgName || 'PT UMKM BNI SEJAHTERA';
            var orgAlm = br.orgAddress || '';
            var orgTelp = br.orgPhone || '';
            var orgMail = br.orgEmail || '';
            var orgLogo = br.orgLogo || '';
            return targets.map(function (d, idx) {
              var det = null;
              try { if (d.detail_json) det = JSON.parse(d.detail_json); } catch (e) {}
              var isNt = String(d.kode_jenis || '').toUpperCase() === 'NT' || (det && (det.nota || det.metode_bayar !== undefined));
              var jTitle = isNt
                ? 'NOTA'
                : String(d.jenis || 'SURAT KELUAR').replace(/^[A-Z]+\s*[—-]\s*/i, '').replace(/\s*\([^)]+\)\s*$/, '').toUpperCase();
              var headerHtml =
                '<div style="display:flex;align-items:center;gap:14px;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:14px">' +
                (orgLogo ? '<img src="' + esc(orgLogo) + '" alt="Logo" style="height:56px;max-width:100px;object-fit:contain">' : '') +
                '  <div>' +
                '    <div style="font-size:17px;font-weight:800;letter-spacing:0.02em;color:#000">' + esc(orgNama) + '</div>' +
                (orgAlm ? '<div style="font-size:11.5px;color:#000">' + esc(orgAlm) + '</div>' : '') +
                ((orgTelp || orgMail) ? '<div style="font-size:11.5px;color:#000">' + [orgTelp ? 'Telp: ' + esc(orgTelp) : '', orgMail ? 'Email: ' + esc(orgMail) : ''].filter(Boolean).join(' | ') + '</div>' : '') +
                '  </div>' +
                '</div>';

              if (isNt) {
                det = det || {};
                var itemsList = (det.items || []).filter(function (it) { return it && String(it.nama_material || it.deskripsi || '').trim(); });
                var matTableHtml = itemsList.length
                  ? '<table style="width:100%;border-collapse:collapse;font-size:11.5px;margin-bottom:14px;color:#000">' +
                    '  <thead><tr>' +
                    '    <th style="border:1px solid #000;padding:6px 8px;width:36px">No.</th>' +
                    '    <th style="border:1px solid #000;padding:6px 8px;text-align:left">Nama Barang &amp; Spesifikasi</th>' +
                    '    <th style="border:1px solid #000;padding:6px 8px;width:54px">Qty</th>' +
                    '    <th style="border:1px solid #000;padding:6px 8px;width:70px">Satuan</th>' +
                    '    <th style="border:1px solid #000;padding:6px 8px;text-align:right;width:105px">Harga Satuan</th>' +
                    '    <th style="border:1px solid #000;padding:6px 8px;text-align:right;width:115px">Subtotal</th>' +
                    '  </tr></thead>' +
                    '  <tbody>' + itemsList.map(function (it, i) {
                      var qn = Number(it.qty || 1), hn = Number(it.harga || 0), sn = qn * hn;
                      return '<tr>' +
                        '<td style="border:1px solid #000;padding:5px 8px;text-align:center">' + (i + 1) + '</td>' +
                        '<td style="border:1px solid #000;padding:5px 8px">' + esc(it.nama_material || it.deskripsi) + '</td>' +
                        '<td style="border:1px solid #000;padding:5px 8px;text-align:center">' + esc(qn) + '</td>' +
                        '<td style="border:1px solid #000;padding:5px 8px;text-align:center">' + esc(it.satuan || 'Pcs') + '</td>' +
                        '<td style="border:1px solid #000;padding:5px 8px;text-align:right">' + rp(hn) + '</td>' +
                        '<td style="border:1px solid #000;padding:5px 8px;text-align:right">' + rp(sn) + '</td>' +
                        '</tr>';
                    }).join('') + '</tbody>' +
                    '</table>'
                  : '';
                var subTot = Number(det.subtotal || 0);
                var diskonVal = Number(det.diskon || 0);
                var dpVal = Number(det.dp || 0);
                var dppVal = det.dpp !== undefined ? Number(det.dpp) : Math.max(0, subTot - diskonVal - dpVal);
                var dppLainVal = det.dpp_lainnya !== undefined ? Number(det.dpp_lainnya) : Math.round(dppVal * 11 / 12);
                var ppnVal = det.ppn !== undefined ? Number(det.ppn) : 0;
                var totalAkhir = det.total_akhir !== undefined ? Number(det.total_akhir) : (dppVal + ppnVal);
                var ttdHormat = det.penanda_tangan || d.penerbit || '';
                var ttdParts = String(ttdHormat).match(/^(.*?)\s*\(([^)]+)\)$/);
                var catHtml = String(det.catatan || '').trim() ? ('<div style="font-weight:700;margin-bottom:4px">Catatan &amp; Ketentuan:</div><div style="white-space:pre-line;line-height:1.45">' + esc(det.catatan) + '</div>') : '';
                var trfHtml = String(det.transfer || '').trim() ? ('<div style="font-weight:700;margin:10px 0 4px">Pembayaran via Transfer:</div><div style="white-space:pre-line;line-height:1.45">' + esc(det.transfer) + '</div>') : '';

                return '<div class="sk-page" style="' + (idx < targets.length - 1 ? 'page-break-after:always;' : '') + 'padding:20px;color:#000;background:#fff">' +
                  headerHtml +
                  '<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px;font-size:11.5px">' +
                  '  <table style="width:100%;border-collapse:collapse">' +
                  '    <tr><th colspan="2" style="border:1px solid #000;padding:5px 8px;text-align:left;font-weight:800">INFORMASI TRANSAKSI</th></tr>' +
                  '    <tr><td style="border:1px solid #000;padding:4px 8px;width:42%">No. Nota</td><td style="border:1px solid #000;padding:4px 8px;font-weight:700">' + esc(d.nomor || '(PRATINJAU)') + '</td></tr>' +
                  '    <tr><td style="border:1px solid #000;padding:4px 8px">Tanggal</td><td style="border:1px solid #000;padding:4px 8px">' + esc(window.fmtTgl(d.tanggal_terbit)) + '</td></tr>' +
                  '    <tr><td style="border:1px solid #000;padding:4px 8px">Metode Bayar</td><td style="border:1px solid #000;padding:4px 8px">' + esc(det.metode_bayar || 'Transfer Bank') + '</td></tr>' +
                  '    <tr><td style="border:1px solid #000;padding:4px 8px">Status</td><td style="border:1px solid #000;padding:4px 8px;font-weight:700">' + esc(det.status_nota || d.status || 'Lunas') + '</td></tr>' +
                  '  </table>' +
                  '  <table style="width:100%;border-collapse:collapse">' +
                  '    <tr><th colspan="2" style="border:1px solid #000;padding:5px 8px;text-align:left;font-weight:800">DATA PEMBELI / PELANGGAN</th></tr>' +
                  '    <tr><td style="border:1px solid #000;padding:4px 8px;width:36%">Nama Pembeli</td><td style="border:1px solid #000;padding:4px 8px">' + esc(d.tujuan || '-') + '</td></tr>' +
                  '    <tr><td style="border:1px solid #000;padding:4px 8px">Alamat</td><td style="border:1px solid #000;padding:4px 8px">' + esc(det.alamat || '-') + '</td></tr>' +
                  '    <tr><td style="border:1px solid #000;padding:4px 8px">No. Telepon</td><td style="border:1px solid #000;padding:4px 8px">' + esc(det.telp || '-') + '</td></tr>' +
                  '    <tr><td style="border:1px solid #000;padding:4px 8px">No. PO</td><td style="border:1px solid #000;padding:4px 8px">' + esc(det.no_po || '-') + '</td></tr>' +
                  '  </table>' +
                  '</div>' +
                  matTableHtml +
                  '<div style="display:grid;grid-template-columns:1.15fr 0.85fr;gap:16px;align-items:start;font-size:11.5px;margin-bottom:26px">' +
                  '  <div>' + catHtml + trfHtml + '</div>' +
                  '  <table style="width:100%;border-collapse:collapse">' +
                  '    <tr><td style="border:1px solid #000;padding:5px 8px;font-weight:700">Subtotal</td><td style="border:1px solid #000;padding:5px 8px;text-align:right;font-weight:700">' + rp(subTot) + '</td></tr>' +
                  (diskonVal > 0 ? '<tr><td style="border:1px solid #000;padding:5px 8px;font-weight:700">Diskon</td><td style="border:1px solid #000;padding:5px 8px;text-align:right">' + rp(diskonVal) + '</td></tr>' : '') +
                  '    <tr><td style="border:1px solid #000;padding:5px 8px;font-weight:700">DP / Uang Muka</td><td style="border:1px solid #000;padding:5px 8px;text-align:right">' + rp(dpVal) + '</td></tr>' +
                  '    <tr><td style="border:1px solid #000;padding:5px 8px;font-weight:700">DPP</td><td style="border:1px solid #000;padding:5px 8px;text-align:right">' + rp(dppVal) + '</td></tr>' +
                  '    <tr><td style="border:1px solid #000;padding:5px 8px;font-weight:700">DPP Lainnya (11/12)</td><td style="border:1px solid #000;padding:5px 8px;text-align:right">' + rp(dppLainVal) + '</td></tr>' +
                  '    <tr><td style="border:1px solid #000;padding:5px 8px;font-weight:700">PPN 12%</td><td style="border:1px solid #000;padding:5px 8px;text-align:right">' + rp(ppnVal) + '</td></tr>' +
                  '    <tr><td style="border:1.5px solid #000;padding:6px 8px;font-weight:800;font-size:12.5px">TOTAL AKHIR</td><td style="border:1.5px solid #000;padding:6px 8px;text-align:right;font-weight:800;font-size:12.5px">' + rp(totalAkhir) + '</td></tr>' +
                  '  </table>' +
                  '</div>' +
                  '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;text-align:center;font-size:11.5px">' +
                  '  <div><div style="font-weight:700">Tanda Terima / Pembeli</div><div style="height:56px"></div><div style="font-weight:700;text-decoration:underline">' + esc(det.nama_penerima || '______________________') + '</div></div>' +
                  '  <div><div style="font-weight:700">Mengetahui</div><div style="height:56px"></div><div style="font-weight:700;text-decoration:underline">' + esc(det.nama_mengetahui || '______________________') + '</div><div style="font-size:10.5px">' + esc(det.jabatan_mengetahui || '') + '</div></div>' +
                  '  <div><div style="font-weight:700">Hormat kami</div><div style="font-weight:700">' + esc(orgNama) + '</div><div style="height:42px"></div><div style="font-weight:700;text-decoration:underline">' + esc(ttdParts ? ttdParts[1] : (ttdHormat || '______________________')) + '</div><div style="font-size:10.5px">' + esc(ttdParts ? ttdParts[2] : '') + '</div></div>' +
                  '</div>' +
                  '</div>';
              }

              return '<div class="sk-page" style="' + (idx < targets.length - 1 ? 'page-break-after:always;' : '') + 'padding:24px;color:#000">' +
                headerHtml +
                '<div style="text-align:center;margin-bottom:18px"><div style="font-size:16px;font-weight:800;text-decoration:underline">' + esc(jTitle) + '</div><div style="font-family:monospace;font-size:13px;margin-top:4px">Nomor: ' + esc(d.nomor) + '</div></div>' +
                '<table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:24px">' +
                '  <tr><td style="width:140px;padding:5px 0;color:#475569">Tanggal</td><td style="padding:5px 0">: <strong>' + esc(window.fmtTgl(d.tanggal_terbit)) + '</strong></td></tr>' +
                '  <tr><td style="padding:5px 0;color:#475569">Kepada Yth.</td><td style="padding:5px 0">: <strong>' + esc(d.tujuan || '-') + '</strong></td></tr>' +
                '  <tr><td style="padding:5px 0;color:#475569;vertical-align:top">Perihal</td><td style="padding:5px 0">: <strong>' + esc(d.perihal || '-') + '</strong></td></tr>' +
                '</table>' +
                '<div style="min-height:140px;border:1px dashed #cbd5e1;border-radius:8px;padding:14px;font-size:12.5px;color:#334155;margin-bottom:32px">' +
                '  Dokumen resmi diterbitkan melalui sistem e-Surat BNI dengan nomor <strong>' + esc(d.nomor) + '</strong>.' +
                '</div>' +
                '<div style="display:flex;justify-content:flex-end">' +
                '  <div style="text-align:center;min-width:200px;font-size:12.5px">' +
                '    <div>Hormat kami,</div>' +
                '    <div style="font-weight:700;margin-top:2px">' + esc(orgNama) + '</div>' +
                '    <div style="height:56px"></div>' +
                '    <div style="font-weight:700;text-decoration:underline">' + esc(d.penerbit || '-') + '</div>' +
                '  </div>' +
                '</div>' +
                '</div>';
            }).join('');
          }
          function printSkBatch(targets) {
            if (!targets || !targets.length) return window.toast('Pilih minimal 1 dokumen untuk dicetak.', 'err');
            var pagesHtml = buildSkPagesHtml(targets);
            var w = window.open('', '_blank');
            if (!w) return window.toast('Izinkan popup browser untuk mencetak.', 'err');
            w.document.write('<!DOCTYPE html><html><head><title>Cetak Batch Surat Keluar</title><style>body{font-family:Arial,sans-serif;margin:0;background:#fff;color:#000}@media print{@page{size:A4 portrait;margin:12mm}}</style></head><body>' + pagesHtml + '</body></html>');
            w.document.close();
            setTimeout(function () { w.print(); }, 280);
          }

          function syncSkPrintBtn() {
            var cnt = ctx.el.querySelectorAll('.sk-row-chk:checked').length;
            var btn = ctx.el.querySelector('#sk-print-batch');
            if (btn) btn.innerHTML = window.svgIcon('print') + (cnt ? ' Cetak Pilih (' + cnt + ')' : ' Cetak Pilih');
          }
          ctx.on('change', '#sk-chk-all', function (e, el) {
            ctx.el.querySelectorAll('.sk-row-chk').forEach(function (c) { c.checked = el.checked; });
            syncSkPrintBtn();
          });
          ctx.on('change', '.sk-row-chk', syncSkPrintBtn);
          ctx.on('click', '#sk-print-batch', function () {
            var ids = [];
            ctx.el.querySelectorAll('.sk-row-chk:checked').forEach(function (c) { ids.push(c.value); });
            var targets = rows.filter(function (r) { return ids.indexOf(r.id) > -1; });
            if (!targets.length) return window.toast('Centang minimal 1 surat untuk dicetak sekaligus.', 'err');
            printSkBatch(targets);
          });
          ctx.on('click', '[data-print-sk]', function (e, el) {
            var r = rows.find(function (x) { return x.id === el.getAttribute('data-print-sk'); });
            if (r) printSkBatch([r]);
          });

          ctx.on('input', '#sk-q', function (e, el) {
            var q = el.value.toLowerCase();
            drawSk(rows.filter(function (r) { return (r.nomor + ' ' + r.perihal).toLowerCase().indexOf(q) > -1; }));
          });
          ctx.on('click', '[data-copy]', function (e, el) { window.copyText(el.getAttribute('data-copy')); });
          ctx.on('click', '[data-view-sk]', function (e, el) {
            var r = rows.find(function (x) { return x.id === el.getAttribute('data-view-sk'); });
            if (!r) return;
            if (String(r.kode_jenis || '').toUpperCase() === 'NT') {
              window.showModal('Pratinjau Nota: ' + r.nomor,
                '<div style="background:#fff;color:#000;border-radius:8px;max-height:66vh;overflow:auto">' + buildSkPagesHtml([r]) + '</div>' +
                '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:14px">' +
                '  <button class="btn btn-ghost" onclick="closeModal()">Tutup</button>' +
                '  <button class="btn btn-primary" id="sk-nt-modal-cetak">' + window.svgIcon('print') + ' Cetak Nota</button>' +
                '</div>', true
              );
              var mc = document.getElementById('sk-nt-modal-cetak');
              if (mc) mc.onclick = function () { printSkBatch([r]); };
              return;
            }
            window.showModal('Detail Surat Keluar: ' + r.nomor,
              '<div style="display:grid;gap:10px;font-size:13.5px">' +
              '  <div><span style="color:var(--text-muted)">Nomor Surat:</span><br><strong style="font-family:monospace">' + esc(r.nomor) + '</strong></div>' +
              '  <div><span style="color:var(--text-muted)">Jenis &amp; Tanggal Terbit:</span><br>' + esc(r.jenis) + ' · ' + esc(window.fmtTgl(r.tanggal_terbit)) + '</div>' +
              '  <div><span style="color:var(--text-muted)">Perihal:</span><br><strong>' + esc(r.perihal) + '</strong></div>' +
              '  <div><span style="color:var(--text-muted)">Tujuan / Penerbit:</span><br>' + esc(r.tujuan || '-') + ' · ' + esc(r.penerbit || '-') + '</div>' +
              '  <div><span style="color:var(--text-muted)">Status &amp; Masa Berlaku:</span><br>' + badgeStatus(r.status) + ' · s/d ' + esc(window.fmtTgl(r.expired_date)) + '</div>' +
              (r.file_path ? '  <div><a class="btn btn-primary btn-sm" href="' + esc(r.file_path) + '" target="_blank" rel="noopener">Buka Berkas PDF &rarr;</a></div>' : '') +
              '</div>'
            );
          });
          ctx.on('click', '[data-del-sk]', function (e, el) {
            var id = el.getAttribute('data-del-sk');
            modalHapus('Surat Keluar ' + id, function () {
              window.T('suratKeluar.delete', { id: id }, { sesudah: [['suratKeluar.list', {}]] }).then(function () { window.toast('Surat Keluar dihapus', 'ok'); R.muatUlang(true); });
            });
          });
          ctx.on('click', '[data-cancel-sk]', function (e, el) {
            var r = rows.find(function (x) { return x.id === el.getAttribute('data-cancel-sk'); });
            if (!r) return;
            window.showModal('Konfirmasi Batalkan Nomor Surat',
              '<p style="margin:0 0 18px;color:var(--text-muted)">Batalkan nomor surat <strong style="font-family:monospace">' + esc(r.nomor) + '</strong>? Nomor ini akan ditandai <strong>Dibatalkan</strong> dan tidak berlaku lagi.</p>' +
              '<div style="display:flex;justify-content:flex-end;gap:10px"><button class="btn btn-ghost" onclick="closeModal()">Tutup</button><button class="btn btn-danger" id="cf-cancel-sk">Ya, Batalkan Nomor</button></div>'
            );
            setTimeout(function () {
              var b = document.getElementById('cf-cancel-sk');
              if (b) b.onclick = function () {
                window.closeModal();
                window.T('suratKeluar.cancel', { id: r.id }, { sesudah: [['suratKeluar.list', {}]] }).then(function () { window.toast('Nomor ' + r.nomor + ' dibatalkan', 'ok'); R.muatUlang(true); });
              };
            }, 30);
          });
          ctx.on('click', '[data-app]', function (e, el) {
            window.T('suratKeluar.approve', { id: el.getAttribute('data-app') }, { sesudah: [['suratKeluar.list', {}]] }).then(function () {
              window.toast('Dokumen disetujui & aktif!', 'ok'); R.muatUlang(true);
            });
          });
          ctx.on('click', '[data-qr]', function (e, el) {
            var r = rows.find(function (x) { return x.id === el.getAttribute('data-qr'); });
            if (!r) return;
            var payload = r.qr_code_data || r.nomor || '';
            var parts = String(payload).split('|');
            var kodeVerif = String(parts.length > 1 ? parts[parts.length - 1] : (r.id || '')).slice(0, 10).toUpperCase();
            var verifyUrl = window.location.origin + window.location.pathname + '?verify=' + encodeURIComponent(payload) + '#verifikasi-qr';
            window.showModal('QR Code Verifikasi Surat',
              '<div style="display:grid;gap:16px">' +
              '  <div style="display:flex;gap:20px;align-items:flex-start;flex-wrap:wrap">' +
              '    <div style="display:grid;gap:8px;justify-items:center;flex-shrink:0">' +
              '      <div style="background:#fff;padding:12px;border-radius:14px;width:204px;height:204px;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 16px rgba(0,0,0,0.25)" id="qr-svg-box">' +
              '        <span style="color:#475569;font-size:12px">Memuat QR...</span>' +
              '      </div>' +
              '      <div style="font-size:13px;color:var(--text-muted);text-align:center">Kode Verifikasi: <strong style="font-family:monospace;color:var(--text)">' + esc(kodeVerif) + '</strong></div>' +
              '    </div>' +
              '    <div style="flex:1;min-width:220px;display:grid;gap:8px;font-size:13px">' +
              '      <div><div style="font-size:11px;color:var(--text-muted);text-transform:uppercase">Nomor Surat</div><div style="font-family:monospace;font-weight:700;font-size:15px;color:#7dd3fc">' + esc(r.nomor) + '</div></div>' +
              '      <div><div style="font-size:11px;color:var(--text-muted);text-transform:uppercase">Jenis Surat</div><div>' + esc(r.jenis || r.kode_jenis || '-') + '</div></div>' +
              '      <div><div style="font-size:11px;color:var(--text-muted);text-transform:uppercase">Tanggal Terbit</div><div>' + esc(window.fmtTgl(r.tanggal_terbit)) + '</div></div>' +
              '      <div><div style="font-size:11px;color:var(--text-muted);text-transform:uppercase">Tujuan / Mitra</div><div>' + esc(r.tujuan || '-') + '</div></div>' +
              '      <div><div style="font-size:11px;color:var(--text-muted);text-transform:uppercase">Perihal</div><div>' + esc(r.perihal || '-') + '</div></div>' +
              '      <div><div style="font-size:11px;color:var(--text-muted);text-transform:uppercase">Status</div><div style="margin-top:2px">' + badgeStatus(r.status) + '</div></div>' +
              '    </div>' +
              '  </div>' +
              '  <div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '    <button class="btn btn-primary" id="qr-uji-publik">Uji Halaman Verifikasi Publik</button>' +
              '  </div>' +
              '</div>'
            );
            function renderQrLocal() {
              var box = document.getElementById('qr-svg-box');
              if (!box) return;
              if (typeof window.qrcode === 'function') {
                var qr = window.qrcode(0, 'M');
                qr.addData(verifyUrl);
                qr.make();
                box.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0 });
                var svg = box.querySelector('svg');
                if (svg) { svg.setAttribute('width', '180'); svg.setAttribute('height', '180'); svg.style.display = 'block'; }
              } else {
                box.innerHTML = '<img src="https://quickchart.io/qr?size=180&margin=1&text=' + encodeURIComponent(verifyUrl) + '" alt="QR Code Verifikasi" width="180" height="180" style="display:block">';
              }
            }
            if (typeof window.qrcode === 'function') {
              renderQrLocal();
            } else {
              var sc = document.createElement('script');
              sc.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js';
              sc.onload = renderQrLocal;
              sc.onerror = renderQrLocal;
              document.head.appendChild(sc);
            }
            var btnUji = document.getElementById('qr-uji-publik');
            if (btnUji) {
              btnUji.onclick = function () {
                window.closeModal();
                if (typeof window.renderPublicVerifyPage === 'function') {
                  window.renderPublicVerifyPage(payload, kodeVerif);
                } else {
                  window.open(verifyUrl, '_blank');
                }
              };
            }
          });
          ctx.on('click', '#sk-reset-nomor', function () {
            window.showModal('Reset Nomor Surat Keluar (Super Admin)',
              '<p style="margin:0 0 14px;color:var(--text-muted);font-size:13.5px">Fitur ini khusus <strong>Super Admin</strong> untuk mengatur ulang counter penomoran otomatis Surat Keluar setelah masa uji coba. Isi <strong>0</strong> agar surat berikutnya mulai dari nomor <strong>001</strong>.</p>' +
              '<div class="form-grid">' +
              '  <div class="field"><label>Counter Terakhir Global SK (SPN, SK, NT, dll)</label><input id="rst-sk-global" type="number" min="0" class="input" value="0"></div>' +
              '  <div class="field"><label>Counter Terakhir BA Retro (BAP, BAST, BA, MNT)</label><input id="rst-sk-ba" type="number" min="0" class="input" value="0"></div>' +
              '</div>' +
              '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px">' +
              '  <button class="btn btn-ghost" onclick="closeModal()">Batal</button>' +
              '  <button class="btn btn-danger" id="btn-do-reset-sk">Reset Nomor Sekarang</button>' +
              '</div>'
            );
            setTimeout(function () {
              var btn = document.getElementById('btn-do-reset-sk');
              if (btn) btn.onclick = function () {
                var gVal = Math.max(0, parseInt(document.getElementById('rst-sk-global').value || '0', 10) || 0);
                var bVal = Math.max(0, parseInt(document.getElementById('rst-sk-ba').value || '0', 10) || 0);
                btn.disabled = true;
                window.T('suratKeluar.resetNomor', { global_sk: gVal, ba_retro: bVal }).then(function () {
                  window.closeModal();
                  window.toast('Nomor urut Surat Keluar berhasil direset (mulai dari ' + String(gVal + 1).padStart(3, '0') + ')', 'ok');
                  R.muatUlang(true);
                }).catch(function (err) {
                  btn.disabled = false;
                  window.toast(err.message || 'Gagal mereset nomor surat keluar', 'err');
                });
              };
            }, 30);
          });
          ctx.on('click', '#sk-add', function () {
            var pjbOptsSk = pjbs.map(function (p) {
              var lbl = p.nama + (p.jabatan ? ' (' + p.jabatan + ')' : '');
              return '<option value="' + esc(lbl) + '">' + esc(lbl) + '</option>';
            }).join('') || '<option value="HADI ANWAR (Direktur)">HADI ANWAR (Direktur)</option>';
            var pjbOptsSkBlank = '<option value="">-- Kosongkan (Garis Tanda Tangan) --</option>' + pjbOptsSk;
            window.showModal('Buat & Terbitkan Surat Keluar',
              '<div class="form-grid">' +
              '  <div class="field form-full"><label>Jenis Dokumen (20 Kode)</label><select id="sk-jenis" class="input">' +
              JENIS_SURAT.map(function (j) { return '<option value="' + j.kode.replace('_P', '') + '">' + j.nama + '</option>'; }).join('') +
              '  </select></div>' +
              '  <div class="field"><label>Tanggal Surat</label><input id="sk-tgl" type="date" class="input" value="' + new Date().toISOString().slice(0, 10) + '"></div>' +
              '  <div class="field"><label>Pejabat Penandatangan</label><select id="sk-pjb" class="input">' + pjbOptsSk + '</select></div>' +
              '  <div class="field form-full"><label>Mitra / Kepada / Tujuan</label><input id="sk-tuj" class="input" placeholder="Ketik manual nama mitra / perusahaan / instansi tujuan"></div>' +
              '  <div class="field form-full"><label>Perihal Surat</label><textarea id="sk-per" class="input" rows="2" placeholder="Ringkasan perihal surat..."></textarea></div>' +
              '  <div id="sk-nt-batch-box" class="field form-full glass-card" style="display:none;padding:16px;border-color:rgba(122,205,169,0.45);background:rgba(15,41,34,0.45)">' +
              '    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">' +
              '      <h4 style="margin:0;color:var(--accent);font-size:14px">Form Khusus Nota Penjualan / Transaksi (NT)</h4>' +
              '      <button type="button" class="btn btn-ghost btn-sm" id="sk-nt-preview-top">' + window.svgIcon('print') + ' Pratinjau &amp; Cetak Nota</button>' +
              '    </div>' +
              '    <div class="field" style="margin-bottom:12px">' +
              '      <label>Tarik Data Otomatis dari Surat Jalan (Opsional)</label>' +
              '      <select id="sk-nt-from-sj" class="input"><option value="">-- Ketik Manual / Pilih Nomor Surat Jalan --</option>' +
              sjListSk.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.nomor_sj + ' — ' + (s.penerima || '-')) + '</option>'; }).join('') +
              '      </select>' +
              '    </div>' +
              '    <div class="form-grid" style="margin-bottom:12px">' +
              '      <div class="glass-card" style="padding:12px"><div style="font-size:11px;font-weight:700;color:var(--text-muted);margin-bottom:8px">INFORMASI TRANSAKSI</div>' +
              '        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
              '          <div class="field"><label>Metode Bayar</label><select id="sk-nt-metode" class="input"><option>Transfer Bank</option><option>Tunai / Cash</option><option>QRIS</option><option>Tempo / Kredit</option></select></div>' +
              '          <div class="field"><label>Status</label><select id="sk-nt-status" class="input"><option>Lunas</option><option>DP / Sebagian</option><option>Belum Lunas</option></select></div>' +
              '        </div>' +
              '      </div>' +
              '      <div class="glass-card" style="padding:12px"><div style="font-size:11px;font-weight:700;color:var(--text-muted);margin-bottom:8px">DATA PEMBELI / PELANGGAN</div>' +
              '        <div style="display:grid;gap:8px">' +
              '          <div class="field"><label>Alamat Pembeli</label><input id="sk-nt-alm" class="input" placeholder="Alamat lengkap pembeli..."></div>' +
              '          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
              '            <div class="field"><label>No. Telepon</label><input id="sk-nt-telp" class="input" placeholder="08xx / (0283)..."></div>' +
              '            <div class="field"><label>No. PO</label><input id="sk-nt-po" class="input" placeholder="Nomor PO (opsional)"></div>' +
              '          </div>' +
              '        </div>' +
              '      </div>' +
              '    </div>' +
              '    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
              '      <span style="font-size:12.5px;font-weight:600;color:var(--text-muted)">Daftar Barang &amp; Spesifikasi</span>' +
              '      <button type="button" class="btn btn-ghost btn-sm" id="sk-nt-add-mat">+ Tambah Barang</button>' +
              '    </div>' +
              '    <div style="border:1px solid var(--border);border-radius:10px;padding:10px;background:var(--surface-low);margin-bottom:14px">' +
              '      <div style="display:grid;grid-template-columns:2.2fr 64px 72px 110px 100px 34px;gap:6px;font-size:10.5px;font-weight:700;color:var(--text-muted);margin-bottom:6px"><span>NAMA BARANG &amp; SPESIFIKASI</span><span>QTY</span><span>SATUAN</span><span>HARGA SATUAN</span><span>SUBTOTAL</span><span></span></div>' +
              '      <div id="sk-nt-mat-rows" style="display:grid;gap:8px"></div>' +
              '    </div>' +
              '    <div class="form-grid" style="margin-bottom:14px;align-items:start">' +
              '      <div style="display:grid;gap:10px">' +
              '        <div class="field"><label>Catatan &amp; Ketentuan</label><textarea id="sk-nt-catatan" class="input" rows="4">1. Barang yang sudah dibeli tidak dapat dikembalikan atau ditukar tanpa persetujuan.\n2. Komplain kerusakan atau kekurangan barang maksimal 1x24 jam setelah barang diterima.\n3. Nota ini merupakan bukti pembayaran yang sah.</textarea></div>' +
              '        <div class="field"><label>Pembayaran via Transfer (Tekan Enter untuk baris baru)</label><textarea id="sk-nt-transfer" class="input" rows="3" placeholder="Bank Mandiri / BCA No. Rek ...&#10;a.n. Nama Pemilik Rekening"></textarea></div>' +
              '      </div>' +
              '      <div class="glass-card" style="padding:12px;display:grid;gap:8px">' +
              '        <div style="display:flex;justify-content:space-between;font-weight:700"><span>Subtotal</span><span id="sk-nt-sub-txt">Rp 0</span></div>' +
              '        <div class="field"><label>Diskon (Rp)</label><input id="sk-nt-diskon" type="number" class="input" value="0" min="0" style="min-height:34px"></div>' +
              '        <div class="field"><label>DP / Uang Muka (Rp)</label><input id="sk-nt-dp" type="number" class="input" value="0" min="0" style="min-height:34px"></div>' +
              '        <div class="field"><label>DPP (Rp)</label><input id="sk-nt-dpp" type="number" class="input" value="0" readonly style="min-height:34px"></div>' +
              '        <div class="field"><label>DPP Lainnya (Rp) (Otomatis 11/12 DPP)</label><input id="sk-nt-dppl" type="number" class="input" value="0" style="min-height:34px"></div>' +
              '        <div class="field"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px"><label style="margin:0">PPN 12% (Rp)</label><div style="display:flex;gap:4px"><button type="button" class="btn btn-primary btn-sm" id="sk-nt-ppn-off" style="padding:2px 8px;min-height:24px;font-size:11px">Tanpa PPN</button><button type="button" class="btn btn-ghost btn-sm" id="sk-nt-ppn-on" style="padding:2px 8px;min-height:24px;font-size:11px">Gunakan PPN</button></div></div><input id="sk-nt-ppn" type="number" class="input" value="0" readonly style="min-height:34px"></div>' +
              '        <div style="display:flex;justify-content:space-between;font-weight:800;font-size:14px;border-top:1px solid var(--accent);padding-top:8px;color:var(--accent)"><span>TOTAL AKHIR</span><span id="sk-nt-total-txt">Rp 0</span></div>' +
              '      </div>' +
              '    </div>' +
              '    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:12px">' +
              '      <div class="field"><label>Tanda Terima / Pembeli (Opsional)</label><input id="sk-nt-np" class="input" placeholder="Nama penerima / pembeli"></div>' +
              '      <div class="field"><label>Mengetahui (Opsional)</label><select id="sk-nt-nm" class="input">' + pjbOptsSkBlank + '</select></div>' +
              '      <div class="field"><label>Hormat kami</label><select id="sk-nt-ttd" class="input">' + pjbOptsSkBlank + '</select></div>' +
              '    </div>' +
              '    <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;cursor:pointer;margin:0;padding:8px 10px;border-radius:8px;border:1px solid var(--border)">' +
              '      <input type="checkbox" id="sk-nt-mm"> <span><strong>Mode Batch Nota (NT)</strong> &mdash; Terbitkan &amp; Cetak Banyak Tujuan Sekaligus</span>' +
              '    </label>' +
              '    <div id="sk-nt-mm-area" style="display:none;margin-top:10px">' +
              '      <label style="font-size:12px;color:var(--text-muted);display:block;margin-bottom:6px">Masukkan 1 tujuan per baris (pisahkan dengan | atau Tab): Nama Pembeli | Alamat | No. Telepon | No. PO</label>' +
              '      <textarea id="sk-nt-lines" class="input" rows="3" placeholder="PT PLN UP2K Kalsel | Jl. Panglima Batur | 0812xxx | PO-01"></textarea>' +
              '    </div>' +
              '  </div>' +
              '</div>' +
              '<div style="display:flex;justify-content:flex-start;gap:10px;flex-wrap:wrap;margin-top:18px"><button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-primary" id="sk-save">' + window.svgIcon('check') + ' Simpan &amp; Langsung Terbitkan</button><button type="button" class="btn btn-secondary" id="sk-nt-cetak-btn" style="display:none">' + window.svgIcon('print') + ' Cetak Nota</button></div>', true
            );
            var selJenis = document.getElementById('sk-jenis');
            var ntBox = document.getElementById('sk-nt-batch-box');
            var ntCetakBtn = document.getElementById('sk-nt-cetak-btn');
            var ntChk = document.getElementById('sk-nt-mm');
            var ntArea = document.getElementById('sk-nt-mm-area');
            var ntMatWrap = document.getElementById('sk-nt-mat-rows');
            var usePpn = false;

            function hitungNt() {
              var sub = 0;
              if (ntMatWrap) {
                ntMatWrap.querySelectorAll('.sk-nt-mat-row').forEach(function (rw) {
                  var q = Number(rw.querySelector('.ntm-qty').value || 0);
                  var h = Number(rw.querySelector('.ntm-hrg').value || 0);
                  var st = q * h;
                  sub += st;
                  rw.querySelector('.ntm-sub').textContent = rp(st);
                });
              }
              var dsk = Number(document.getElementById('sk-nt-diskon').value || 0);
              var dp = Number(document.getElementById('sk-nt-dp').value || 0);
              var dpp = Math.max(0, sub - dsk - dp);
              var dppl = Math.round(dpp * 11 / 12);
              document.getElementById('sk-nt-sub-txt').textContent = rp(sub);
              document.getElementById('sk-nt-dpp').value = dpp;
              document.getElementById('sk-nt-dppl').value = dppl;
              var ppn = usePpn ? Math.round(dppl * 0.12) : 0;
              document.getElementById('sk-nt-ppn').value = ppn;
              document.getElementById('sk-nt-total-txt').textContent = rp(dpp + ppn);
            }
            function addNtMatRow(it) {
              it = it || {};
              var row = document.createElement('div');
              row.className = 'sk-nt-mat-row';
              row.style.cssText = 'display:grid;grid-template-columns:2.2fr 64px 72px 110px 100px 34px;gap:6px;align-items:center';
              row.innerHTML =
                '<input class="input ntm-nama" value="' + esc(it.nama || it.nama_material || it.deskripsi || '') + '" placeholder="Nama barang & spesifikasi" style="min-height:34px">' +
                '<input type="number" class="input ntm-qty" value="' + esc(it.qty || 1) + '" min="1" style="min-height:34px">' +
                '<input class="input ntm-sat" value="' + esc(it.satuan || 'Pcs') + '" style="min-height:34px">' +
                '<input type="number" class="input ntm-hrg" value="' + esc(it.harga || 0) + '" min="0" style="min-height:34px">' +
                '<span class="ntm-sub" style="font-size:12px;font-weight:600;text-align:right">Rp 0</span>' +
                '<button type="button" class="btn btn-danger btn-sm ntm-del" style="min-height:34px;padding:0">&times;</button>';
              row.querySelector('.ntm-qty').oninput = hitungNt;
              row.querySelector('.ntm-hrg').oninput = hitungNt;
              row.querySelector('.ntm-del').onclick = function () {
                if (ntMatWrap.children.length > 1) { row.remove(); hitungNt(); }
              };
              ntMatWrap.appendChild(row);
            }
            addNtMatRow();
            var selFromSj = document.getElementById('sk-nt-from-sj');
            if (selFromSj) {
              selFromSj.onchange = function () {
                var picked = sjListSk.find(function (s) { return s.id === selFromSj.value; });
                if (!picked) return;
                if (picked.tanggal) document.getElementById('sk-tgl').value = String(picked.tanggal).slice(0, 10);
                if (picked.penerima) document.getElementById('sk-tuj').value = picked.penerima;
                document.getElementById('sk-per').value = picked.perihal || ('Nota Pengiriman ' + picked.nomor_sj + ' - ' + (picked.penerima || ''));
                document.getElementById('sk-nt-alm').value = picked.alamat || '';
                document.getElementById('sk-nt-po').value = picked.nomor_sj || '';
                document.getElementById('sk-nt-np').value = picked.nama_penerima || picked.penerima || '';
                if (picked.pejabat) document.getElementById('sk-pjb').value = picked.pejabat;
                if (picked.nama_mengetahui) document.getElementById('sk-nt-nm').value = picked.nama_mengetahui;
                if (picked.penanda_tangan) document.getElementById('sk-nt-ttd').value = picked.penanda_tangan;
                var sjItems = [];
                try { sjItems = JSON.parse(picked.items_json || '[]'); } catch (e) {}
                if (sjItems.length && ntMatWrap) {
                  ntMatWrap.innerHTML = '';
                  sjItems.forEach(function (it) { addNtMatRow(it); });
                }
                hitungNt();
                window.toast('Data Nota diisi otomatis dari ' + picked.nomor_sj, 'ok');
              };
            }
            document.getElementById('sk-nt-add-mat').onclick = function () { addNtMatRow({}); };
            document.getElementById('sk-nt-diskon').oninput = hitungNt;
            document.getElementById('sk-nt-dp').oninput = hitungNt;
            document.getElementById('sk-nt-dppl').oninput = function () {
              var dpplV = Number(document.getElementById('sk-nt-dppl').value || 0);
              var dppV = Number(document.getElementById('sk-nt-dpp').value || 0);
              var ppnV = usePpn ? Math.round(dpplV * 0.12) : 0;
              document.getElementById('sk-nt-ppn').value = ppnV;
              document.getElementById('sk-nt-total-txt').textContent = rp(dppV + ppnV);
            };
            document.getElementById('sk-nt-ppn-off').onclick = function () {
              usePpn = false;
              this.className = 'btn btn-primary btn-sm';
              document.getElementById('sk-nt-ppn-on').className = 'btn btn-ghost btn-sm';
              hitungNt();
            };
            document.getElementById('sk-nt-ppn-on').onclick = function () {
              usePpn = true;
              this.className = 'btn btn-primary btn-sm';
              document.getElementById('sk-nt-ppn-off').className = 'btn btn-ghost btn-sm';
              hitungNt();
            };
            var trfEl = document.getElementById('sk-nt-transfer');
            if (trfEl) {
              trfEl.addEventListener('keydown', function (ev) {
                if (ev.key === 'Enter') ev.stopPropagation();
              });
            }
            function collectNtDet() {
              var items = [];
              var sub = 0;
              ntMatWrap.querySelectorAll('.sk-nt-mat-row').forEach(function (rw) {
                var nm = rw.querySelector('.ntm-nama').value.trim();
                var q = Number(rw.querySelector('.ntm-qty').value || 1);
                var h = Number(rw.querySelector('.ntm-hrg').value || 0);
                if (!nm && h <= 0) return;
                sub += q * h;
                items.push({ nama_material: nm || '-', qty: q, satuan: rw.querySelector('.ntm-sat').value || 'Pcs', harga: h });
              });
              var dsk = Number(document.getElementById('sk-nt-diskon').value || 0);
              var dp = Number(document.getElementById('sk-nt-dp').value || 0);
              var dpp = Number(document.getElementById('sk-nt-dpp').value || 0);
              var dppl = Number(document.getElementById('sk-nt-dppl').value || 0);
              var ppn = Number(document.getElementById('sk-nt-ppn').value || 0);
              var nmMen = document.getElementById('sk-nt-nm').value;
              var mParts = String(nmMen || '').match(/^(.*?)\s*\(([^)]+)\)$/);
              return {
                nota: true,
                metode_bayar: document.getElementById('sk-nt-metode').value,
                status_nota: document.getElementById('sk-nt-status').value,
                alamat: document.getElementById('sk-nt-alm').value,
                telp: document.getElementById('sk-nt-telp').value,
                no_po: document.getElementById('sk-nt-po').value,
                catatan: document.getElementById('sk-nt-catatan').value,
                transfer: document.getElementById('sk-nt-transfer').value,
                subtotal: sub, diskon: dsk, dp: dp, dpp: dpp, dpp_lainnya: dppl, ppn: ppn, total_akhir: dpp + ppn,
                nama_penerima: document.getElementById('sk-nt-np').value,
                nama_mengetahui: mParts ? mParts[1] : nmMen,
                jabatan_mengetahui: mParts ? mParts[2] : '',
                penanda_tangan: document.getElementById('sk-nt-ttd').value,
                items: items
              };
            }
            function previewNtNow() {
              var det = collectNtDet();
              printSkBatch([{
                kode_jenis: 'NT',
                nomor: '(PRATINJAU)',
                tanggal_terbit: document.getElementById('sk-tgl').value,
                tujuan: document.getElementById('sk-tuj').value || '-',
                perihal: document.getElementById('sk-per').value || '-',
                penerbit: document.getElementById('sk-pjb').value,
                status: det.status_nota,
                detail_json: JSON.stringify(det)
              }]);
            }
            document.getElementById('sk-nt-preview-top').onclick = previewNtNow;
            ntCetakBtn.onclick = previewNtNow;

            function toggleNtBox() {
              var isNtSel = selJenis.value === 'NT';
              if (ntBox) ntBox.style.display = isNtSel ? 'block' : 'none';
              if (ntCetakBtn) ntCetakBtn.style.display = isNtSel ? 'inline-flex' : 'none';
            }
            toggleNtBox();
            selJenis.onchange = toggleNtBox;
            if (ntChk && ntArea) {
              ntChk.onchange = function () { ntArea.style.display = ntChk.checked ? 'block' : 'none'; };
            }
            document.getElementById('sk-save').onclick = async function () {
              var sel = document.getElementById('sk-jenis');
              var baseP = {
                kode_jenis: sel.value, jenis: sel.options[sel.selectedIndex].text,
                tanggal_terbit: document.getElementById('sk-tgl').value,
                expired_days: 365,
                penerbit: document.getElementById('sk-pjb').value
              };
              var ntBaseDet = sel.value === 'NT' ? collectNtDet() : null;
              try {
                if (sel.value === 'NT' && ntChk && ntChk.checked) {
                  var rawNt = (document.getElementById('sk-nt-lines').value || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
                  if (!rawNt.length) return window.toast('Isi minimal 1 baris tujuan pada Mode Batch Nota (NT).', 'err');
                  var defPerihal = document.getElementById('sk-per').value || 'Nota';
                  var createdNt = [];
                  for (var ni = 0; ni < rawNt.length; ni++) {
                    var cols = rawNt[ni].split(/\s*\|\s*|\t/).map(function (c) { return c.trim(); });
                    var rowDet = Object.assign({}, ntBaseDet, {
                      alamat: cols[1] || ntBaseDet.alamat || '-',
                      telp: cols[2] || ntBaseDet.telp || '-',
                      no_po: cols[3] || ntBaseDet.no_po || '-'
                    });
                    var cr = await window.T('suratKeluar.create', Object.assign({}, baseP, {
                      tujuan: cols[0] || '-',
                      perihal: defPerihal,
                      detail_json: JSON.stringify(rowDet)
                    }));
                    createdNt.push(cr);
                  }
                  window.closeModal();
                  window.toast(createdNt.length + ' Nota (NT) berhasil diterbitkan!', 'ok');
                  R.muatUlang(true);
                  printSkBatch(createdNt);
                  return;
                }
                var created = await window.T('suratKeluar.create', Object.assign({}, baseP, {
                  perihal: document.getElementById('sk-per').value || (sel.value === 'NT' ? 'Nota Penjualan / Transaksi' : ''),
                  tujuan: document.getElementById('sk-tuj').value,
                  detail_json: ntBaseDet ? JSON.stringify(ntBaseDet) : ''
                }), { sesudah: [['suratKeluar.list', {}]] });
                window.closeModal();
                window.toast('Terbit: ' + created.nomor, 'ok');
                R.muatUlang(true);
                if (sel.value === 'NT') printSkBatch([created]);
              } catch (err) { window.toast(err.message || err, 'err'); }
            };
          });
          ctx.on('click', '[data-edit-sk]', function (e, el) {
            var r = rows.find(function (x) { return x.id === el.getAttribute('data-edit-sk'); });
            if (!r) return;
            window.showModal('Form Terbit / Edit Surat Keluar: ' + r.nomor,
              '<div class="form-grid">' +
              '  <div class="field form-full"><label>Jenis Dokumen</label><input class="input" value="' + esc(r.jenis || r.kode_jenis) + '" readonly></div>' +
              '  <div class="field"><label>Tanggal Terbit</label><input id="esk-tgl" type="date" class="input" value="' + esc(r.tanggal_terbit || '') + '"></div>' +
              '  <div class="field"><label>Status</label><select id="esk-st" class="input">' +
              ['Draf', 'Aktif', 'Dibatalkan'].map(function (st) { return '<option ' + (r.status === st ? 'selected' : '') + '>' + st + '</option>'; }).join('') +
              '  </select></div>' +
              '  <div class="field form-full"><label>Perihal</label><textarea id="esk-per" class="input" rows="3">' + esc(r.perihal) + '</textarea></div>' +
              '  <div class="field form-full"><label>Tujuan / Penerima</label><input id="esk-tuj" class="input" value="' + esc(r.tujuan || '') + '"></div>' +
              '  <div class="field form-full"><label>Unggah PDF Final (Max 15 MB)</label><input id="esk-file" type="file" class="input"></div>' +
              '</div>' +
              '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px"><button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-primary" id="esk-save">Simpan &amp; Terbitkan</button></div>',
              true
            );
            document.getElementById('esk-save').onclick = async function () {
              try {
                var f = document.getElementById('esk-file').files[0];
                var fp = r.file_path || '';
                if (f) fp = await window.uploadFileChunked(f, 'FOLDER_SURAT_KELUAR');
                await window.T('suratKeluar.update', {
                  id: r.id, perihal: document.getElementById('esk-per').value,
                  tujuan: document.getElementById('esk-tuj').value,
                  status: document.getElementById('esk-st').value, file_path: fp
                }, { sesudah: [['suratKeluar.list', {}]] });
                window.closeModal(); window.toast('Surat Keluar diperbarui!', 'ok'); R.muatUlang(true);
              } catch (err) {
                window.toast('Gagal unggah/simpan: ' + (err.message || err), 'err');
              }
            };
          });
        } else {
          body.innerHTML =
            '<div class="glass-card" style="margin-bottom:16px">' +
            '  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px">' +
            '    <h3 style="margin:0">Template Terdaftar (gas-doc-engine)</h3>' +
            '    <div style="display:flex;gap:8px">' +
            '      <button class="btn btn-ghost btn-sm" id="de-add-tpl">+ Tambah / Pindai Template</button>' +
            '      <button class="btn btn-primary btn-sm" id="de-new-doc">+ Isi Form Template</button>' +
            '    </div>' +
            '  </div>' +
            '  <div class="tbl-wrap"><table><thead><tr><th>Kode</th><th>Nama Template</th><th>Engine</th><th>Field Terdeteksi</th></tr></thead><tbody>' +
            (tpls.map(function (t) {
              var fields = []; try { fields = JSON.parse(t.bidang || '[]'); } catch (e) {}
              return '<tr><td><strong>' + esc(t.kode) + '</strong></td><td>' + esc(t.nama) + '</td><td><span class="badge badge-info">' + esc(t.engine) + '</span></td><td>' + fields.map(function (f) { return f.key; }).join(', ') + '</td></tr>';
            }).join('') || '<tr><td colspan="4" style="text-align:center;color:var(--text-muted)">Belum ada template. Klik "+ Tambah / Pindai Template".</td></tr>') +
            '  </tbody></table></div>' +
            '</div>' +
            '<div class="glass-card">' +
            '  <h3 style="margin:0 0 12px">Antrean Persetujuan & Terbit Dokumen</h3>' +
            '  <div class="tbl-wrap"><table><thead><tr><th>ID</th><th>Nomor Terbit</th><th>Status</th><th>Kode Verifikasi</th><th>Aksi</th></tr></thead><tbody>' +
            (deDocs.map(function (d) {
              return '<tr><td>' + esc(d.id) + '</td><td><strong>' + esc(d.nomor || '-') + '</strong></td><td>' + badgeStatus(d.status) + '</td><td style="font-family:monospace">' + esc(d.kodeVerifikasi) + '</td><td><div style="display:flex;gap:6px">' +
                '<button class="btn btn-secondary btn-sm" data-view-de="' + esc(d.id) + '" title="Lihat">' + window.svgIcon('eye') + '</button>' +
                (d.status !== 'TERBIT' ? '<button class="btn btn-primary btn-sm" data-terbit="' + esc(d.id) + '">Setujui & Terbitkan (PIN)</button>' : '<span class="badge badge-ok">Beku Permanen</span>') + '</div></td></tr>';
            }).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--text-muted)">Belum ada dokumen dari Doc Engine.</td></tr>') +
            '  </tbody></table></div>' +
            '</div>';

          ctx.on('click', '#de-add-tpl', function () {
            window.showModal('Tambah / Pindai Template Dokumen',
              '<div class="form-grid">' +
              '  <div class="field"><label>Kode Template</label><input id="dt-kd" class="input" value="TPL-SPN"></div>' +
              '  <div class="field"><label>Nama Template</label><input id="dt-nm" class="input" placeholder="Template Surat Penawaran"></div>' +
              '  <div class="field form-full"><label>Google Docs / Sheets File ID (atau biarkan MANUAL)</label><input id="dt-fid" class="input" value="MANUAL"></div>' +
              '  <div class="field form-full"><label>Daftar Placeholder {{...}}</label><textarea id="dt-txt" class="input" rows="3">{{PERIHAL}} {{TUJUAN}} {{NILAI_PENAWARAN}} {{ISI}}</textarea></div>' +
              '</div><div style="display:flex;justify-content:flex-end;margin-top:16px"><button class="btn btn-primary" id="dt-save">Pindai &amp; Simpan Template</button></div>'
            );
            document.getElementById('dt-save').onclick = function () {
              window.T('de.template.pindai', {
                kode: document.getElementById('dt-kd').value, nama: document.getElementById('dt-nm').value,
                fileId: document.getElementById('dt-fid').value, sampleText: document.getElementById('dt-txt').value
              }).then(function () { window.closeModal(); window.toast('Template berhasil ditambahkan!', 'ok'); R.muatUlang(true); })
                .catch(function (err) { window.toast(err.message, 'err'); });
            };
          });

          ctx.on('click', '#de-new-doc', function () {
            if (!tpls.length) return window.toast('Belum ada template. Klik "+ Tambah / Pindai Template" terlebih dahulu.', 'err');
            function renderFields(tpl) {
              var fields = []; try { fields = JSON.parse(tpl.bidang || '[]'); } catch (e) {}
              document.getElementById('de-dyn-fields').innerHTML = fields.map(function (f) {
                return '<div class="field form-full"><label>' + esc(f.label) + '</label>' +
                  (f.type === 'textarea' ? '<textarea id="de-f-' + f.key + '" class="input" rows="3"></textarea>' : '<input id="de-f-' + f.key + '" type="' + (f.type || 'text') + '" class="input">') + '</div>';
              }).join('');
              return fields;
            }
            window.showModal('Isi Form Otomatis Doc Engine',
              '<div class="form-grid">' +
              '  <div class="field form-full"><label>Pilih Template</label><select id="de-tpl-sel" class="input">' +
              tpls.map(function (t, i) { return '<option value="' + i + '">' + esc(t.kode + ' — ' + t.nama) + '</option>'; }).join('') +
              '  </select></div>' +
              '  <div id="de-dyn-fields" class="form-full form-grid"></div>' +
              '</div><div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px"><button class="btn btn-primary" id="de-sub">Simpan Draf &amp; Ajukan TTD</button></div>'
            );
            var activeTpl = tpls[0];
            var activeFields = renderFields(activeTpl);
            document.getElementById('de-tpl-sel').onchange = function () {
              activeTpl = tpls[Number(this.value)];
              activeFields = renderFields(activeTpl);
            };
            document.getElementById('de-sub').onclick = function () {
              var isian = {};
              activeFields.forEach(function (f) { var el = document.getElementById('de-f-' + f.key); if (el) isian[f.key] = el.value; });
              window.T('de.dokumen.buat', { templateId: activeTpl.id, dataIsian: isian }).then(function () {
                window.closeModal(); window.toast('Diajukan untuk tanda tangan pejabat!', 'ok'); R.muatUlang(true);
              }).catch(function (err) { window.toast(err.message, 'err'); });
            };
          });
          ctx.on('click', '[data-view-de]', function (e, el) {
            var d = deDocs.find(function (x) { return x.id === el.getAttribute('data-view-de'); });
            if (!d) return;
            window.showModal('Detail Dokumen: ' + (d.nomor || d.id), '<pre style="white-space:pre-wrap;font-size:12.5px">' + esc(d.dataIsian) + '</pre>');
          });
          ctx.on('click', '[data-terbit]', function (e, el) {
            var docId = el.getAttribute('data-terbit');
            window.Q('de.pejabat.list', {}).then(function (pjbs) {
              pjbs = pjbs || [];
              window.showModal('Form Terbit Dokumen Resmi',
                '<div class="form-grid">' +
                '  <div class="field form-full"><label>Pejabat Penanda Tangan</label><select id="tb-pjb" class="input"><option value="">-- Bypass Super Admin --</option>' +
                pjbs.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.nama + ' (' + p.jabatan + ')') + '</option>'; }).join('') +
                '  </select></div>' +
                '  <div class="field"><label>PIN Pejabat (6 Digit, kosongkan jika Bypass)</label><input id="tb-pin" type="password" maxlength="6" class="input" placeholder="123456"></div>' +
                '  <div class="field"><label>Catatan Persetujuan</label><input id="tb-cat" class="input" value="Disetujui & Diterbitkan"></div>' +
                '</div>' +
                '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px"><button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-primary" id="tb-go">Setujui &amp; Terbitkan Resmi</button></div>'
              );
              document.getElementById('tb-go').onclick = function () {
                var pjbId = document.getElementById('tb-pjb').value;
                window.T('de.dokumen.terbitkan', {
                  dokumenId: docId, pejabatId: pjbId,
                  pin: document.getElementById('tb-pin').value,
                  bypass: !pjbId, catatan: document.getElementById('tb-cat').value
                }).then(function (doc) {
                  window.closeModal(); window.toast('Dokumen Resmi Terbit: ' + doc.nomor, 'ok'); R.muatUlang(true);
                }).catch(function (err) { window.toast(err.message, 'err'); });
              };
            });
          });
        }

        ctx.on('click', '[data-tab]', function (e, el) {
          ctx.state.tab = el.getAttribute('data-tab');
          R.tampilkan(true);
        });
      });
    }
  });

  // 4. SURAT JALAN BATCH + THERMAL PRINTER
  R.daftar('surat-jalan', {
    judul: 'Surat Jalan Batch & Cetak Thermal',
    muat: function () { return [['suratJalan.list', {}], ['de.pejabat.list', {}]]; },
    render: function (ctx) {
      return Promise.all([window.Q('suratJalan.list', {}), window.Q('de.pejabat.list', {})]).then(function (res) {
        if (ctx.basi()) return;
        var sjs = res[0], pjbs = res[1] || [];
        var brgs = [];
        var isSuperAdminSj = window.Sesi && window.Sesi.me && String(window.Sesi.me.role || '').toLowerCase() === 'super admin';
        ctx.el.innerHTML =
          '<div class="glass-card">' +
          '  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:16px">' +
          '    <h2 style="margin:0;font-size:1rem">Daftar Surat Jalan Massal (Batch)</h2>' +
          '    <div style="display:flex;gap:8px;flex-wrap:wrap">' +
          (isSuperAdminSj ? '      <button class="btn btn-danger btn-sm" id="sj-reset-nomor" title="Reset Counter Nomor Surat Jalan Batch (Khusus Super Admin)">Reset Nomor</button>' : '') +
          '      <button class="btn btn-secondary btn-sm" id="sj-print-batch">' + window.svgIcon('print') + ' Cetak Pilih</button>' +
          '      <button class="btn btn-secondary btn-sm" id="sj-tpl-btn">' + window.svgIcon('download') + ' Form Template Excel (Opsional)</button>' +
          '      <button class="btn btn-primary" id="sj-new">' + window.svgIcon('plus') + ' Buat Batch Surat Jalan</button>' +
          '    </div>' +
          '  </div>' +
          '  <div class="tbl-wrap"><table><thead><tr><th style="width:36px"><input type="checkbox" id="sj-chk-all" title="Pilih Semua"></th><th>Nomor SJ</th><th>Tanggal</th><th>Penerima</th><th>Status</th><th>Cetak</th><th>Aksi</th></tr></thead><tbody>' +
          sjs.map(function (r) {
            return '<tr><td><input type="checkbox" class="sj-row-chk" value="' + esc(r.id) + '"></td><td><strong style="font-family:monospace;color:#7dd3fc;letter-spacing:0.02em">' + esc(r.nomor_sj) + '</strong></td><td>' + esc(window.fmtTgl(r.tanggal)) + '</td><td>' + esc(r.penerima) + '</td><td>' + badgeStatus(r.status) + '</td><td>' + (r.cetak_count || 0) + 'x</td>' +
              '<td><div style="display:flex;gap:6px">' +
              '<button class="btn btn-secondary btn-sm" data-view-sj="' + esc(r.id) + '" title="Lihat Detail">' + window.svgIcon('eye') + '</button>' +
              '<button class="btn btn-ghost btn-sm" data-edit-sj="' + esc(r.id) + '" title="Edit">' + window.svgIcon('edit') + '</button>' +
              '<button class="btn btn-ghost btn-sm" data-cetak="' + esc(r.id) + '" title="Cetak Surat Jalan">' + window.svgIcon('print') + '</button>' +
              '<button class="btn btn-danger btn-sm" data-del-sj="' + esc(r.id) + '" title="Hapus">' + window.svgIcon('trash') + '</button>' +
              '</div></td></tr>';
          }).join('') +
          '  </tbody></table></div>' +
          '</div>';

        ctx.on('click', '#sj-reset-nomor', function () {
          window.showModal('Reset Nomor Surat Jalan Batch (Super Admin)',
            '<p style="margin:0 0 14px;color:var(--text-muted);font-size:13.5px">Fitur ini khusus <strong>Super Admin</strong> untuk mengatur ulang counter penomoran otomatis Surat Jalan Batch setelah masa uji coba. Isi <strong>0</strong> agar Surat Jalan berikutnya mulai dari nomor <strong>001</strong>.</p>' +
            '<div class="form-grid">' +
            '  <div class="field form-full"><label>Counter Terakhir Surat Jalan Batch (SJ)</label><input id="rst-sj-batch" type="number" min="0" class="input" value="0"></div>' +
            '</div>' +
            '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px">' +
            '  <button class="btn btn-ghost" onclick="closeModal()">Batal</button>' +
            '  <button class="btn btn-danger" id="btn-do-reset-sj">Reset Nomor Sekarang</button>' +
            '</div>'
          );
          setTimeout(function () {
            var btn = document.getElementById('btn-do-reset-sj');
            if (btn) btn.onclick = function () {
              var sVal = Math.max(0, parseInt(document.getElementById('rst-sj-batch').value || '0', 10) || 0);
              btn.disabled = true;
              window.T('suratJalan.resetNomor', { sj_batch: sVal }).then(function () {
                window.closeModal();
                window.toast('Nomor urut Surat Jalan Batch berhasil direset (mulai dari ' + String(sVal + 1).padStart(3, '0') + ')', 'ok');
                R.muatUlang(true);
              }).catch(function (err) {
                btn.disabled = false;
                window.toast(err.message || 'Gagal mereset nomor surat jalan batch', 'err');
              });
            };
          }, 30);
        });
        function syncSjPrintBtn() {
          var cnt = ctx.el.querySelectorAll('.sj-row-chk:checked').length;
          var btn = ctx.el.querySelector('#sj-print-batch');
          if (btn) btn.innerHTML = window.svgIcon('print') + (cnt ? ' Cetak Pilih (' + cnt + ')' : ' Cetak Pilih');
        }
        ctx.on('change', '#sj-chk-all', function (e, el) {
          ctx.el.querySelectorAll('.sj-row-chk').forEach(function (c) { c.checked = el.checked; });
          syncSjPrintBtn();
        });
        ctx.on('change', '.sj-row-chk', syncSjPrintBtn);
        function buildSjPrintHtml(targets) {
          var brd = (window.Sesi && window.Sesi.boot && window.Sesi.boot.branding) || {};
          var orgName = brd.orgName || 'PT UMKM BNI SEJAHTERA';
          var orgAddr = brd.orgAddress || '';
          var orgPhone = brd.orgPhone || '';
          var orgEmail = brd.orgEmail || '';
          var orgLogo = brd.orgLogo || '';
          var contactLine = [orgPhone ? 'Telp: ' + orgPhone : '', orgEmail ? 'Email: ' + orgEmail : ''].filter(Boolean).join(' | ');

          return targets.map(function (sj, idx) {
            var items = []; try { items = JSON.parse(sj.items_json || '[]'); } catch (ex) {}
            var mhParts = String(sj.nama_mengetahui || sj.pejabat || '').split('(');
            var mhNama = mhParts[0] ? mhParts[0].trim() : '';
            var mhJab = sj.jabatan_mengetahui || (mhParts[1] ? mhParts[1].replace(/\)/g, '').trim() : '');
            var ttdParts = String(sj.penanda_tangan || '').split('(');
            var ttdNama = ttdParts[0] ? ttdParts[0].trim() : '';
            var ttdJab = ttdParts[1] ? ttdParts[1].replace(/\)/g, '').trim() : '';

            return '<div style="padding:28px 32px;background:#fff;color:#000;font-family:Arial,Helvetica,sans-serif;font-size:12.5px;' + (idx < targets.length - 1 ? 'page-break-after:always;' : '') + '">' +
              '<div style="display:flex;align-items:center;gap:16px">' +
              (orgLogo ? '<img src="' + esc(orgLogo) + '" alt="Logo" style="height:68px;max-width:90px;object-fit:contain">' : '') +
              '  <div>' +
              '    <div style="font-size:19px;font-weight:800;letter-spacing:0.02em;text-transform:uppercase;color:#000">' + esc(orgName) + '</div>' +
              (orgAddr ? '    <div style="font-size:11.5px;color:#222;margin-top:2px">' + esc(orgAddr) + '</div>' : '') +
              (contactLine ? '    <div style="font-size:11.5px;color:#222;margin-top:1px">' + esc(contactLine) + '</div>' : '') +
              '  </div>' +
              '</div>' +
              '<div style="border-top:2px solid #000;border-bottom:1px solid #000;height:4px;margin:12px 0 14px"></div>' +
              '<div style="text-align:center;margin-bottom:16px">' +
              '  <div style="font-size:16px;font-weight:800;text-decoration:underline;letter-spacing:0.06em">SURAT JALAN</div>' +
              '  <div style="font-family:monospace;font-size:13px;margin-top:3px">Nomor: <strong>' + esc(sj.nomor_sj) + '</strong></div>' +
              '</div>' +
              '<div style="display:grid;grid-template-columns:1.15fr 1fr;gap:16px;margin-bottom:14px;line-height:1.55">' +
              '  <div>' +
              '    <div><strong>Kepada Yth:</strong> ' + esc(sj.penerima) + '</div>' +
              '    <div><strong>Alamat:</strong> ' + esc(sj.alamat || '-') + '</div>' +
              '    <div><strong>Perihal:</strong> ' + esc(sj.perihal || '-') + '</div>' +
              '  </div>' +
              '  <div>' +
              '    <div><strong>Tanggal:</strong> ' + esc(window.fmtTgl(sj.tanggal)) + '</div>' +
              '    <div><strong>No. Kendaraan:</strong> ' + esc(sj.kendaraan || '-') + '</div>' +
              '    <div><strong>Driver / Ekspedisi:</strong> ' + esc(sj.supir || '-') + '</div>' +
              '  </div>' +
              '</div>' +
              '<table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:28px">' +
              '  <thead><tr style="background:#f8fafc"><th style="border:1px solid #000;padding:7px 8px;text-align:center;width:44px">NO</th><th style="border:1px solid #000;padding:7px 8px;text-align:center">NAMA MATERIAL / BARANG</th><th style="border:1px solid #000;padding:7px 8px;text-align:center;width:70px">QTY</th><th style="border:1px solid #000;padding:7px 8px;text-align:center;width:85px">SATUAN</th><th style="border:1px solid #000;padding:7px 8px;text-align:center">KETERANGAN</th></tr></thead>' +
              '  <tbody>' + items.map(function (it, i2) {
                return '<tr><td style="border:1px solid #000;padding:7px 8px;text-align:center">' + (i2 + 1) + '</td><td style="border:1px solid #000;padding:7px 8px">' + esc(it.nama_material || it.deskripsi) + '</td><td style="border:1px solid #000;padding:7px 8px;text-align:center">' + it.qty + '</td><td style="border:1px solid #000;padding:7px 8px;text-align:center">' + esc(it.satuan || 'Unit') + '</td><td style="border:1px solid #000;padding:7px 8px">' + esc(it.keterangan || '') + '</td></tr>';
              }).join('') + '</tbody>' +
              '</table>' +
              '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px;text-align:center;margin-top:24px;font-size:12px">' +
              '  <div><div>Penerima</div><div style="height:54px"></div><div style="font-weight:700;text-decoration:underline">' + esc(sj.nama_penerima || '____________________') + '</div></div>' +
              '  <div><div>Mengetahui</div><div style="height:54px"></div><div style="font-weight:700;text-decoration:underline">' + esc(mhNama || '____________________') + '</div>' + (mhJab ? '<div>' + esc(mhJab) + '</div>' : '') + '</div>' +
              '  <div><div>Hormat kami</div><div style="font-weight:700">' + esc(orgName) + '</div><div style="height:38px"></div><div style="font-weight:700;text-decoration:underline">' + esc(ttdNama || '____________________') + '</div>' + (ttdJab ? '<div>' + esc(ttdJab) + '</div>' : '') + '</div>' +
              '</div></div>';
          }).join('');
        }

        function openSjPrintPreview(targets) {
          var pagesHtml = buildSjPrintHtml(targets);
          window.showModal('Pratinjau Cetak Surat Jalan (' + targets.length + ' Dokumen)',
            '<div id="print-area" style="max-height:64vh;overflow-y:auto;border:1px solid var(--border);border-radius:8px;background:#fff">' + pagesHtml + '</div>' +
            '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px">' +
            '  <button class="btn btn-ghost" onclick="closeModal()">Tutup</button>' +
            '  <button class="btn btn-primary" id="sj-do-mailmerge">' + window.svgIcon('print') + ' Cetak / Simpan PDF (' + targets.length + ' Halaman)</button>' +
            '</div>', true
          );
          document.getElementById('sj-do-mailmerge').onclick = function () { window.print(); };
        }

        ctx.on('click', '#sj-print-batch', function () {
          var selIds = [];
          ctx.el.querySelectorAll('.sj-row-chk:checked').forEach(function (c) { selIds.push(c.value); });
          if (!selIds.length) return window.toast('Centang minimal 1 Surat Jalan untuk dicetak sekaligus.', 'err');
          var targets = sjs.filter(function (x) { return selIds.indexOf(x.id) > -1; });
          openSjPrintPreview(targets);
        });

        ctx.on('click', '#sj-tpl-btn', function () {
          window.showModal('Form Template Excel Surat Jalan Batch (Opsional)',
            '<div style="display:grid;gap:16px">' +
            '  <div class="glass-card" style="padding:14px">' +
            '    <h4 style="margin:0 0 6px">1. Unduh Template Excel (.xlsx)</h4>' +
            '    <p style="margin:0 0 10px;font-size:12.5px;color:var(--text-muted)">Berisi kolom standar: <code>Kode_Barang</code>, <code>Deskripsi</code>, <code>Qty</code>, <code>Penerima</code>, <code>Alamat</code>, <code>Supir</code>, <code>Kendaraan</code>.</p>' +
            '    <button class="btn btn-ghost btn-sm" id="sj-dl-xlsx">' + window.svgIcon('download') + ' Unduh Template_SJ_Batch.xlsx</button>' +
            '  </div>' +
            '  <div class="glass-card" style="padding:14px">' +
            '    <h4 style="margin:0 0 6px">2. Unggah File Excel Terisi</h4>' +
            '    <input id="sj-up-xlsx" type="file" accept=".xlsx,.xls,.csv" class="input">' +
            '    <div id="sj-xlsx-preview" style="margin-top:10px;font-size:12.5px;color:var(--text-muted)"></div>' +
            '  </div>' +
            '</div>' +
            '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px"><button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-primary" id="sj-import-go">Terbitkan SJ dari Excel</button></div>'
          );
          var parsedBatch = null;
          document.getElementById('sj-dl-xlsx').onclick = function () {
            if (!window.XLSX) return window.toast('Library SheetJS sedang dimuat...', 'err');
            var sample = brgs.slice(0, 2).map(function (b) {
              return { Kode_Barang: b.kode_barang, Deskripsi: b.deskripsi, Qty: 5, Penerima: 'Cabang BNI Pusat', Alamat: 'Jl. Sudirman No. 1', Supir: 'Budi', Kendaraan: 'B 1234 ABC' };
            });
            if (!sample.length) sample = [{ Kode_Barang: 'KRT-A4-80', Deskripsi: 'Kertas HVS A4', Qty: 5, Penerima: 'Cabang BNI', Alamat: 'Jakarta', Supir: 'Budi', Kendaraan: 'B 1234 ABC' }];
            var wb = window.XLSX.utils.book_new();
            window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.json_to_sheet(sample), 'Template_SJ');
            window.XLSX.writeFile(wb, 'Template_Surat_Jalan_Batch.xlsx');
          };
          document.getElementById('sj-up-xlsx').onchange = function (e) {
            var f = e.target.files[0]; if (!f || !window.XLSX) return;
            var rd = new FileReader();
            rd.onload = function (ev) {
              var wb = window.XLSX.read(new Uint8Array(ev.target.result), { type: 'array' });
              var rowsX = window.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
              var items = [];
              rowsX.forEach(function (rx) {
                var br = brgs.find(function (b) { return String(b.kode_barang).toUpperCase() === String(rx.Kode_Barang || '').toUpperCase().trim(); });
                if (br && Number(rx.Qty) > 0) items.push({ id: br.id, kode_barang: br.kode_barang, deskripsi: br.deskripsi, satuan: br.satuan, qty: Number(rx.Qty) });
              });
              parsedBatch = {
                penerima: (rowsX[0] && rowsX[0].Penerima) || 'Penerima Excel',
                alamat: (rowsX[0] && rowsX[0].Alamat) || '-',
                supir: (rowsX[0] && rowsX[0].Supir) || '-',
                kendaraan: (rowsX[0] && rowsX[0].Kendaraan) || '-',
                items: items
              };
              document.getElementById('sj-xlsx-preview').innerHTML = items.length
                ? '<span class="badge badge-ok">' + items.length + ' item cocok dengan Tracking Barang · Penerima: ' + esc(parsedBatch.penerima) + '</span>'
                : '<span class="badge badge-err">Tidak ada Kode_Barang yang cocok dengan Tracking Barang.</span>';
            };
            rd.readAsArrayBuffer(f);
          };
          document.getElementById('sj-import-go').onclick = function () {
            if (!parsedBatch || !parsedBatch.items.length) return window.toast('Unggah file Excel dengan Kode_Barang yang valid terlebih dahulu.', 'err');
            window.T('suratJalan.createBatch', parsedBatch).then(function (created) {
              window.closeModal(); window.toast('Batch SJ Excel Terbit: ' + created.nomor_sj, 'ok'); R.muatUlang(true);
            }).catch(function (err) { window.toast(err.message, 'err'); });
          };
        });

        function openSjForm(sj) {
          sj = sj || {};
          var pjbOpts = '<option value="">-- Kosongkan (Garis Tanda Tangan) --</option>' +
            pjbs.map(function (p) {
              var lbl = p.nama + ' (' + p.jabatan + ')';
              return '<option value="' + esc(lbl) + '">' + esc(lbl) + '</option>';
            }).join('');
          window.showModal(sj.id ? 'Edit Surat Jalan: ' + sj.nomor_sj : 'Buat Batch Surat Jalan',
            '<div style="display:grid;gap:14px">' +
            '  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px">' +
            '    <div class="field"><label>Jenis Surat (19 Kode)</label><select id="sj-jenis" class="input">' +
            JENIS_SURAT.map(function (j) { return '<option value="' + j.kode + '" ' + (j.kode === 'SJ' ? 'selected' : '') + '>' + j.nama + '</option>'; }).join('') +
            '    </select></div>' +
            '    <div class="field"><label>Tanggal Surat</label><input id="sj-tgl" type="date" class="input" value="' + esc(sj.tanggal || new Date().toISOString().slice(0, 10)) + '"></div>' +
            '    <div class="field"><label>Pejabat Penandatangan</label><select id="sj-pjb" class="input">' + pjbOpts + '</select></div>' +
            '  </div>' +
            '  <div class="field"><label>Mitra / Kepada / Tujuan</label><input id="sj-pen" class="input" value="' + esc(sj.penerima || '') + '" placeholder="Ketik manual nama mitra / perusahaan / instansi tujuan"></div>' +
            '  <div class="field"><label>Perihal Surat</label><textarea id="sj-per" class="input" rows="2" placeholder="Ringkasan perihal surat...">' + esc(sj.perihal || '') + '</textarea></div>' +
            '  <div class="glass-card" style="padding:16px;border-color:rgba(0,212,255,0.28);background:rgba(15,23,42,0.45)">' +
            '    <h4 style="margin:0 0 12px;color:var(--accent);font-size:14px">Detail Khusus Surat Jalan (SJ) &amp; Daftar Material</h4>' +
            '    <div class="form-grid" style="margin-bottom:12px">' +
            '      <div class="field"><label>Alamat Tujuan</label><input id="sj-alm" class="input" value="' + esc(sj.alamat || '') + '" placeholder="Alamat pengiriman..."></div>' +
            '      <div class="field"><label>Penanda Tangan (Hormat kami)</label><select id="sj-ttd" class="input">' + pjbOpts + '</select></div>' +
            '      <div class="field"><label>No. Kendaraan</label><input id="sj-kend" class="input" value="' + esc(sj.kendaraan || '') + '" placeholder="DA 1234 XX"></div>' +
            '      <div class="field"><label>Driver / Ekspedisi</label><input id="sj-sup" class="input" value="' + esc(sj.supir || '') + '" placeholder="Nama driver"></div>' +
            '    </div>' +
            '    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:14px">' +
            '      <div class="field"><label>Nama Penerima (Opsional)</label><input id="sj-np" class="input" value="' + esc(sj.nama_penerima || '') + '" placeholder="Nama penerima"></div>' +
            '      <div class="field"><label>Nama Mengetahui (Opsional)</label><input id="sj-nm" class="input" value="' + esc(sj.nama_mengetahui || '') + '" placeholder="Nama mengetahui"></div>' +
            '      <div class="field"><label>Jabatan Mengetahui (Opsional)</label><input id="sj-jm" class="input" value="' + esc(sj.jabatan_mengetahui || '') + '" placeholder="Jabatan mengetahui"></div>' +
            '    </div>' +
            '    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
            '      <span style="font-size:12.5px;font-weight:600;color:var(--text-muted)">Daftar Material / Barang</span>' +
            '      <button type="button" class="btn btn-ghost btn-sm" id="sj-add-mat">+ Tambah Baris Material</button>' +
            '    </div>' +
            '    <div style="border:1px solid var(--border);border-radius:10px;padding:10px;background:var(--surface-low)">' +
            '      <div style="display:grid;grid-template-columns:2fr 70px 85px 1.2fr 36px;gap:8px;font-size:10.5px;font-weight:700;color:var(--text-muted);margin-bottom:6px"><span>NAMA MATERIAL</span><span>QTY</span><span>SATUAN</span><span>KETERANGAN</span><span></span></div>' +
            '      <div id="sj-mat-rows" style="display:grid;gap:8px"></div>' +
            '    </div>' +
            '    <label style="display:flex;align-items:center;gap:8px;margin-top:12px;font-size:12.5px;padding:8px 10px;border-radius:8px;border:1px solid var(--border);cursor:pointer">' +
            '      <input type="checkbox" id="sj-mm-mode"> <span><strong>Mode Mail Merge</strong> &mdash; Terbitkan &amp; Cetak Banyak Tujuan Sekaligus</span>' +
            '    </label>' +
            '    <div id="sj-mm-box" style="display:none;margin-top:10px">' +
            '      <div class="field">' +
            '        <label style="font-size:12px;color:var(--text-muted);line-height:1.5">Masukkan 1 tujuan per baris (bisa copy-paste dari Excel, pisahkan kolom dengan | atau Tab): Kepada | Alamat | No. Kendaraan | Driver</label>' +
            '        <textarea id="sj-mm-lines" class="input" rows="4" placeholder="PT PLN UP2K Kalsel | Jl. Panglima Batur | DA 1001 AA | Budi&#10;PT PLN UP2K Kalteng | Jl. Tjilik Riwut | KH 2002 BB | Andi"></textarea>' +
            '      </div>' +
            '    </div>' +
            (!sj.id ? '    <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;cursor:pointer;margin-top:10px;padding:8px 10px;border-radius:8px;border:1px solid rgba(122,205,169,0.35);background:rgba(122,205,169,0.08)"><input type="checkbox" id="sj-auto-nota" checked> <span><strong>Terhubung ke Nota (NT)</strong> &mdash; Otomatis buat &amp; isi Nota di Surat Keluar dari Surat Jalan ini</span></label>' : '') +
            '  </div>' +
            '</div>' +
            '<div style="display:flex;justify-content:flex-start;gap:10px;margin-top:16px">' +
            '  <button type="button" class="btn btn-ghost" id="sj-save-draft">Simpan sebagai Draf</button>' +
            '  <button type="button" class="btn btn-primary" id="sj-save-pub">' + window.svgIcon('check') + ' Simpan &amp; Langsung Terbitkan</button>' +
            '</div>', true
          );

          if (sj.pejabat) document.getElementById('sj-pjb').value = sj.pejabat;
          if (sj.penanda_tangan) document.getElementById('sj-ttd').value = sj.penanda_tangan;

          var matWrap = document.getElementById('sj-mat-rows');
          function addMatRow(it) {
            it = it || {};
            var row = document.createElement('div');
            row.className = 'sj-mat-row';
            row.style.cssText = 'display:grid;grid-template-columns:2fr 70px 85px 1.2fr 36px;gap:8px;align-items:center';
            row.innerHTML =
              '<input class="input sm-nama" value="' + esc(it.nama_material || it.deskripsi || '') + '" placeholder="Nama material" style="min-height:36px">' +
              '<input type="number" class="input sm-qty" value="' + esc(it.qty || 1) + '" min="1" style="min-height:36px">' +
              '<input class="input sm-sat" value="' + esc(it.satuan || 'Unit') + '" style="min-height:36px">' +
              '<input class="input sm-ket" value="' + esc(it.keterangan || '') + '" placeholder="Ket." style="min-height:36px">' +
              '<button type="button" class="btn btn-danger btn-sm sm-del" style="min-height:36px;padding:0">&times;</button>';
            row.querySelector('.sm-del').onclick = function () {
              if (matWrap.children.length > 1) row.remove();
            };
            matWrap.appendChild(row);
          }
          var existingItems = [];
          try { existingItems = JSON.parse(sj.items_json || '[]'); } catch (e) {}
          if (existingItems.length) existingItems.forEach(addMatRow);
          else addMatRow({});

          document.getElementById('sj-add-mat').onclick = function () { addMatRow({}); };
          var mmChk = document.getElementById('sj-mm-mode');
          var mmBox = document.getElementById('sj-mm-box');
          if (mmChk && mmBox) {
            mmChk.onchange = function () {
              mmBox.style.display = mmChk.checked ? 'block' : 'none';
            };
          }

          async function submitSj(statusAwal) {
            var items = [];
            matWrap.querySelectorAll('.sj-mat-row').forEach(function (rw, idx) {
              var nm = rw.querySelector('.sm-nama').value.trim();
              if (!nm) return;
              items.push({
                kode_barang: 'MAT-' + ('00' + (idx + 1)).slice(-2),
                deskripsi: nm, nama_material: nm,
                qty: Number(rw.querySelector('.sm-qty').value || 1),
                satuan: rw.querySelector('.sm-sat').value || 'Unit',
                keterangan: rw.querySelector('.sm-ket').value || ''
              });
            });
            var autoNotaChk = document.getElementById('sj-auto-nota');
            var basePayload = {
              tanggal: document.getElementById('sj-tgl').value,
              perihal: document.getElementById('sj-per').value,
              pejabat: document.getElementById('sj-pjb').value,
              penanda_tangan: document.getElementById('sj-ttd').value,
              nama_penerima: document.getElementById('sj-np').value,
              nama_mengetahui: document.getElementById('sj-nm').value,
              jabatan_mengetahui: document.getElementById('sj-jm').value,
              status: statusAwal,
              auto_nota: !sj.id && !!(autoNotaChk && autoNotaChk.checked),
              items: items
            };
            try {
              if (!sj.id && mmChk && mmChk.checked) {
                var rawLines = (document.getElementById('sj-mm-lines').value || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
                if (!rawLines.length) return window.toast('Isi minimal 1 baris tujuan pada Mode Mail Merge.', 'err');
                var createdList = [];
                for (var li = 0; li < rawLines.length; li++) {
                  var cols = rawLines[li].split(/\s*\|\s*|\t/).map(function (c) { return c.trim(); });
                  var cr = await window.T('suratJalan.createBatch', Object.assign({}, basePayload, {
                    penerima: cols[0] || document.getElementById('sj-pen').value || 'Penerima',
                    alamat: cols[1] || document.getElementById('sj-alm').value || '-',
                    kendaraan: cols[2] || document.getElementById('sj-kend').value || '-',
                    supir: cols[3] || document.getElementById('sj-sup').value || '-'
                  }));
                  createdList.push(cr);
                }
                window.closeModal();
                window.toast(createdList.length + ' Surat Jalan Mail Merge berhasil diterbitkan!', 'ok');
                R.muatUlang(true);
                if (statusAwal === 'Siap Kirim' && createdList.length) printSjBatch(createdList);
                return;
              }
              var created = await window.T('suratJalan.createBatch', Object.assign({}, basePayload, {
                id: sj.id || '',
                penerima: document.getElementById('sj-pen').value,
                alamat: document.getElementById('sj-alm').value,
                supir: document.getElementById('sj-sup').value,
                kendaraan: document.getElementById('sj-kend').value
              }), { sesudah: [['suratJalan.list', {}], ['suratKeluar.list', {}]] });
              window.closeModal();
              var msgSj = (sj.id ? 'Surat Jalan diperbarui: ' : 'Batch SJ Tersimpan: ') + created.nomor_sj + (created.nota_nomor ? ' & Nota ' + created.nota_nomor + ' otomatis dibuat!' : '');
              window.toast(msgSj, 'ok');
              R.muatUlang(true);
            } catch (err) { window.toast(err.message, 'err'); }
          }
          document.getElementById('sj-save-draft').onclick = function () { submitSj('Draf'); };
          document.getElementById('sj-save-pub').onclick = function () { submitSj('Siap Kirim'); };
        }

        ctx.on('click', '#sj-new', function () { openSjForm({}); });
        ctx.on('click', '[data-edit-sj]', function (e, el) {
          var sj = sjs.find(function (x) { return x.id === el.getAttribute('data-edit-sj'); });
          if (sj) openSjForm(sj);
        });

        ctx.on('click', '[data-view-sj]', function (e, el) {
          var sj = sjs.find(function (x) { return x.id === el.getAttribute('data-view-sj'); });
          if (!sj) return;
          var items = []; try { items = JSON.parse(sj.items_json || '[]'); } catch (ex) {}
          window.showModal('Detail Surat Jalan: ' + sj.nomor_sj,
            '<div style="display:grid;gap:10px;font-size:13.5px">' +
            '  <div><span style="color:var(--text-muted)">Nomor SJ:</span><br><strong style="font-family:monospace">' + esc(sj.nomor_sj) + '</strong></div>' +
            '  <div><span style="color:var(--text-muted)">Tanggal &amp; Penerima:</span><br>' + esc(window.fmtTgl(sj.tanggal)) + ' · <strong>' + esc(sj.penerima) + '</strong></div>' +
            '  <div><span style="color:var(--text-muted)">Alamat:</span><br>' + esc(sj.alamat || '-') + '</div>' +
            '  <div><span style="color:var(--text-muted)">Supir / Kendaraan:</span><br>' + esc(sj.supir || '-') + ' / ' + esc(sj.kendaraan || '-') + '</div>' +
            '  <div><span style="color:var(--text-muted)">Daftar Barang (' + items.length + ' item):</span><ul style="margin:6px 0 0;padding-left:18px">' +
            items.map(function (it) { return '<li><strong>' + esc(it.kode_barang) + '</strong> — ' + esc(it.deskripsi) + ' (<strong>' + it.qty + ' ' + esc(it.satuan || 'pcs') + '</strong>)</li>'; }).join('') +
            '  </ul></div>' +
            '</div>'
          );
        });
        ctx.on('click', '[data-del-sj]', function (e, el) {
          var id = el.getAttribute('data-del-sj');
          modalHapus('Surat Jalan ' + id, function () {
            window.T('suratJalan.delete', { id: id }).then(function () { window.toast('Surat Jalan dihapus!', 'ok'); R.muatUlang(true); });
          });
        });
        ctx.on('click', '[data-cetak]', function (e, el) {
          var sj = sjs.find(function (x) { return x.id === el.getAttribute('data-cetak'); });
          if (!sj) return;
          window.T('suratJalan.cetak', { id: sj.id }).catch(function () {});
          openSjPrintPreview([sj]);
        });
      });
    }
  });

  // 5-8. KONTRAK KELUAR, KONTRAK MASUK, E-FAKTUR, ARSIP PENTING
  function daftarCrudSederhana(id, judul, listAct, saveAct, cols, fields, rowMapper, delAct, folderKey) {
    R.daftar(id, {
      judul: judul,
      muat: function () { return [[listAct, {}]]; },
      render: function (ctx) {
        return window.Q(listAct, {}).then(function (rows) {
          if (ctx.basi()) return;
          ctx.el.innerHTML =
            '<div class="glass-card">' +
            '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">' +
            '    <h2 style="margin:0;font-size:1rem">' + judul + '</h2>' +
            '    <button class="btn btn-primary" data-add-crud="1">' + window.svgIcon('plus') + ' Tambah Data</button>' +
            '  </div>' +
            '  <div class="tbl-wrap"><table><thead><tr>' + cols.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '<th>Aksi</th></tr></thead><tbody>' +
            (rows.map(function (r) {
              return '<tr>' + rowMapper(r) + '<td><div style="display:flex;gap:6px">' +
                '<button class="btn btn-secondary btn-sm" data-view-crud="' + esc(r.id) + '" title="Lihat Detail">' + window.svgIcon('eye') + '</button>' +
                '<button class="btn btn-ghost btn-sm" data-edit-crud="' + esc(r.id) + '" title="Edit">' + window.svgIcon('edit') + '</button>' +
                (delAct ? '<button class="btn btn-danger btn-sm" data-del-crud="' + esc(r.id) + '" title="Hapus">' + window.svgIcon('trash') + '</button>' : '') +
                '</div></td></tr>';
            }).join('') || '<tr><td colspan="' + (cols.length + 1) + '" style="text-align:center;color:var(--text-muted)">Belum ada data.</td></tr>') +
            '  </tbody></table></div>' +
            '</div>';

          function openForm(r) {
            window.showModal((r.id ? 'Edit ' : 'Tambah ') + judul,
              '<div class="form-grid">' +
              fields.map(function (f) {
                return '<div class="field ' + (f.full ? 'form-full' : '') + '"><label>' + f.label + '</label>' +
                  '<input id="cf-' + f.key + '" type="' + (f.type || 'text') + '" class="input" value="' + esc(r[f.key] || f.def || '') + '"></div>';
              }).join('') +
              (folderKey ? '<div class="field form-full"><label>Upload Berkas Dokumen (PDF / Gambar, Max 15 MB)</label><input id="cf-file" type="file" class="input"></div>' : '') +
              '</div><div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px"><button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-primary" id="cf-save">Simpan</button></div>'
            );
            document.getElementById('cf-save').onclick = async function () {
              try {
                var pay = { id: r.id || '', file_path: r.file_path || '' };
                fields.forEach(function (f) { pay[f.key] = document.getElementById('cf-' + f.key).value; });
                var fEl = document.getElementById('cf-file');
                if (fEl && fEl.files[0]) {
                  pay.file_path = await window.uploadFileChunked(fEl.files[0], folderKey);
                }
                await window.T(saveAct, pay);
                window.closeModal(); window.toast('Tersimpan!', 'ok'); R.muatUlang(true);
              } catch (err) {
                window.toast('Gagal unggah/simpan: ' + (err.message || err), 'err');
              }
            };
          }
          ctx.on('click', '[data-add-crud]', function () { openForm({}); });
          ctx.on('click', '[data-view-crud]', function (e, el) {
            var r = rows.find(function (x) { return x.id === el.getAttribute('data-view-crud'); });
            if (!r) return;
            window.showModal('Detail ' + judul,
              '<div style="display:grid;gap:10px;font-size:13.5px">' +
              Object.keys(r).filter(function (k) { return k !== 'id' && r[k] !== ''; }).map(function (k) {
                if (k === 'file_path') return '<div><a class="btn btn-primary btn-sm" href="' + esc(r[k]) + '" target="_blank" rel="noopener">Buka Berkas Terlampir &rarr;</a></div>';
                var vDisp = /^\d{4}-\d{2}-\d{2}/.test(String(r[k])) ? window.fmtTgl(r[k]) : r[k];
                return '<div><span style="color:var(--text-muted);text-transform:uppercase;font-size:11px">' + esc(k.replace(/_/g, ' ')) + '</span><br><strong>' + esc(vDisp) + '</strong></div>';
              }).join('') +
              '</div>'
            );
          });
          ctx.on('click', '[data-edit-crud]', function (e, el) {
            var r = rows.find(function (x) { return x.id === el.getAttribute('data-edit-crud'); });
            if (r) openForm(r);
          });
          if (delAct) {
            ctx.on('click', '[data-del-crud]', function (e, el) {
              var id = el.getAttribute('data-del-crud');
              modalHapus(judul + ' ' + id, function () {
                window.T(delAct, { id: id }).then(function () { window.toast('Data dihapus', 'ok'); R.muatUlang(true); });
              });
            });
          }
        });
      }
    });
  }

  daftarCrudSederhana('kontrak-keluar', 'Kontrak Keluar', 'kontrakKeluar.list', 'kontrakKeluar.save',
    ['Nomor', 'Vendor', 'Perihal', 'Nilai', 'Berakhir', 'Status'],
    [
      { key: 'vendor', label: 'Nama Vendor' },
      { key: 'nilai', label: 'Nilai Kontrak (Rp)', type: 'number' },
      { key: 'perihal', label: 'Perihal Kontrak', full: true },
      { key: 'tanggal_mulai', label: 'Tanggal Mulai', type: 'date' },
      { key: 'tanggal_akhir', label: 'Tanggal Akhir', type: 'date' }
    ],
    function (r) { return '<td><strong>' + esc(r.nomor) + '</strong></td><td>' + esc(r.vendor) + '</td><td>' + esc(r.perihal) + '</td><td>' + rp(r.nilai) + '</td><td>' + esc(window.fmtTgl(r.tanggal_akhir)) + '</td><td>' + badgeStatus(r.status) + '</td>'; },
    'kontrakKeluar.delete', 'FOLDER_KONTRAK'
  );

  daftarCrudSederhana('kontrak-masuk', 'Kontrak Masuk', 'kontrakMasuk.list', 'kontrakMasuk.save',
    ['Nomor Eksternal', 'Vendor', 'Perihal', 'Nilai', 'Berakhir', 'Status'],
    [
      { key: 'nomor_eksternal', label: 'Nomor Eksternal (Editable)' },
      { key: 'vendor', label: 'Pihak Pengirim Kontrak' },
      { key: 'perihal', label: 'Perihal Kontrak', full: true },
      { key: 'nilai', label: 'Nilai (Rp)', type: 'number' },
      { key: 'tanggal_akhir', label: 'Tanggal Akhir', type: 'date' }
    ],
    function (r) { return '<td><strong style="font-family:monospace">' + esc(r.nomor_eksternal) + '</strong></td><td>' + esc(r.vendor) + '</td><td>' + esc(r.perihal) + '</td><td>' + rp(r.nilai) + '</td><td>' + esc(window.fmtTgl(r.tanggal_akhir)) + '</td><td>' + badgeStatus(r.status) + '</td>'; },
    null, 'FOLDER_KONTRAK'
  );

  R.daftar('e-faktur', {
    judul: 'E-Faktur',
    muat: function () { return [['efaktur.list', {}]]; },
    render: function (ctx) {
      return window.Q('efaktur.list', {}).then(function (rows) {
        if (ctx.basi()) return;
        var normCount = rows.filter(function (r) { return String(r.status_coretax || '').toLowerCase() === 'normal'; }).length;
        var pengCount = rows.filter(function (r) { return String(r.status_coretax || '').toLowerCase() === 'pengganti'; }).length;
        var normPct = rows.length ? ((normCount / rows.length) * 100).toFixed(1) : '0.0';
        var filterSt = ctx.state.efFilter || 'semua';

        ctx.el.innerHTML =
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:20px">' +
          '  <div><h1 style="margin:0;font-size:28px;font-weight:700;letter-spacing:-0.02em">E-Faktur</h1><p style="margin:4px 0 0;font-size:13px;color:var(--text-muted)">Pencatatan dan pengelolaan faktur pajak dengan dukungan revisi nomor Coretax DJP</p></div>' +
          '  <div style="display:flex;gap:10px;flex-wrap:wrap">' +
          '    <button class="btn btn-ghost" id="ef-export">' + window.svgIcon('download') + ' Export Excel/PDF</button>' +
          '    <button class="btn btn-primary" id="ef-add">' + window.svgIcon('plus') + ' Catat E-Faktur</button>' +
          '  </div>' +
          '</div>' +
          '<section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:18px">' +
          '  <div class="glass-card"><div class="kpi-top"><div><div class="kpi-lbl">TOTAL E-FAKTUR</div><div style="display:flex;align-items:baseline;gap:10px;margin-top:8px"><span class="kpi-val" style="margin:0">' + rows.length + '</span><span class="badge badge-ok">Bulan Ini</span></div></div><div class="kpi-ico">' + window.svgIcon('receipt') + '</div></div></div>' +
          '  <div class="glass-card"><div class="kpi-top"><div><div class="kpi-lbl">STATUS NORMAL (CORETAX)</div><div style="display:flex;align-items:baseline;gap:10px;margin-top:8px"><span class="kpi-val" style="margin:0">' + normCount + '</span><span class="badge badge-ok">' + normPct + '% Tervalidasi</span></div></div><div class="kpi-ico">' + window.svgIcon('check') + '</div></div></div>' +
          '  <div class="glass-card"><div class="kpi-top"><div><div class="kpi-lbl">FAKTUR PENGGANTI / REVISI</div><div style="display:flex;align-items:baseline;gap:10px;margin-top:8px"><span class="kpi-val" style="margin:0">' + pengCount + '</span><span class="badge badge-warn">Revisi Coretax</span></div></div><div class="kpi-ico warn">' + window.svgIcon('edit') + '</div></div></div>' +
          '</section>' +
          '<div class="glass-card" style="padding:14px 18px;margin-bottom:18px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px">' +
          '  <div style="position:relative;flex:1;min-width:220px;max-width:440px">' +
          '    <span style="position:absolute;left:11px;top:11px;color:var(--text-muted);pointer-events:none">' + window.svgIcon('search') + '</span>' +
          '    <input id="ef-q" name="ef_search" autocomplete="new-password" readonly onfocus="this.removeAttribute(\'readonly\')" data-lpignore="true" class="input" placeholder="Cari nomor faktur, vendor, atau status..." style="padding-left:36px">' +
          '  </div>' +
          '  <div style="display:flex;flex-wrap:wrap;gap:8px">' +
          '    <button class="btn btn-sm ' + (filterSt === 'semua' ? 'btn-primary' : 'btn-ghost') + '" data-eff="semua">Semua</button>' +
          '    <button class="btn btn-sm ' + (filterSt === 'normal' ? 'btn-primary' : 'btn-ghost') + '" data-eff="normal">Normal</button>' +
          '    <button class="btn btn-sm ' + (filterSt === 'pengganti' ? 'btn-primary' : 'btn-ghost') + '" data-eff="pengganti">Pengganti</button>' +
          '    <button class="btn btn-sm ' + (filterSt === 'draf' ? 'btn-primary' : 'btn-ghost') + '" data-eff="draf">Draf</button>' +
          '  </div>' +
          '</div>' +
          '<div class="glass-card" style="padding:0;overflow:hidden">' +
          '  <div style="overflow-x:auto"><table><thead><tr><th>NOMOR FAKTUR</th><th>VENDOR / MITRA</th><th style="text-align:right">NILAI KONTRAK (RP.)</th><th style="text-align:right">PPN 12% (RP.)</th><th>TANGGAL FAKTUR</th><th>STATUS CORETAX</th><th style="text-align:right">AKSI</th></tr></thead><tbody id="ef-tb"></tbody></table></div>' +
          '</div>';

        function drawEf() {
          var q = (ctx.el.querySelector('#ef-q').value || '').toLowerCase();
          var list = rows.filter(function (r) {
            if (q && (r.nomor_faktur + ' ' + r.vendor + ' ' + r.status_coretax).toLowerCase().indexOf(q) === -1) return false;
            if (filterSt !== 'semua' && String(r.status_coretax || '').toLowerCase() !== filterSt) return false;
            return true;
          });
          ctx.el.querySelector('#ef-tb').innerHTML = list.map(function (r) {
            var st = String(r.status_coretax || 'Normal');
            var stLow = st.toLowerCase();
            var bCls = stLow === 'normal' ? 'badge-ok' : stLow === 'pengganti' ? 'badge-warn' : stLow === 'batal' ? 'badge-err' : 'badge-info';
            var stLbl = stLow === 'normal' ? 'Aktif / Normal' : st;
            return '<tr>' +
              '<td style="font-family:monospace;font-weight:600">' + esc(r.nomor_faktur) + '</td>' +
              '<td>' + esc(r.vendor) + '</td>' +
              '<td style="text-align:right;font-weight:600">' + Number(r.jumlah || 0).toLocaleString('id-ID') + '</td>' +
              '<td style="text-align:right;font-weight:600">' + Number(r.ppn || 0).toLocaleString('id-ID') + '</td>' +
              '<td style="color:var(--text-muted)">' + esc(window.fmtTgl(r.tanggal_faktur)) + '</td>' +
              '<td><span class="badge ' + bCls + '">' + esc(stLbl) + '</span> <span class="badge ' + (String(r.status_bayar || '').toLowerCase() === 'terbayar' ? 'badge-ok' : 'badge-warn') + '">' + esc(r.status_bayar || 'Belum Bayar') + '</span></td>' +
              '<td style="text-align:right"><div style="display:inline-flex;gap:6px">' +
              (function () {
                var sb = String(r.status_bayar || '').toLowerCase() === 'terbayar';
                return '<button class="btn btn-sm ' + (sb ? 'btn-primary' : 'btn-ghost') + '" data-pay-ef="' + esc(r.id) + '" title="' + (sb ? 'Terbayar (klik untuk ubah ke Belum Bayar)' : 'Belum Bayar (klik untuk tandai Terbayar)') + '">' + window.svgIcon(sb ? 'check' : 'wallet') + '</button>';
              })() +
              '  <button class="btn btn-secondary btn-sm" data-vef="' + esc(r.id) + '" title="Lihat Detail">' + window.svgIcon('eye') + '</button>' +
              '  <button class="btn btn-ghost btn-sm" data-eef="' + esc(r.id) + '" title="Edit">' + window.svgIcon('edit') + '</button>' +
              '  <button class="btn btn-danger btn-sm" data-def="' + esc(r.id) + '" title="Hapus">' + window.svgIcon('trash') + '</button>' +
              '</div></td>' +
              '</tr>';
          }).join('') || '<tr><td colspan="7" style="text-align:center;color:var(--text-muted)">Belum ada data E-Faktur.</td></tr>';
        }
        drawEf();

        function openEfForm(r) {
          r = r || {};
          window.showModal(r.id ? 'Edit E-Faktur (Coretax)' : 'Catat E-Faktur Baru',
            '<div class="form-grid">' +
            '  <div class="field"><label>Nomor Faktur (Coretax Editable)</label><input id="ef-no" class="input" value="' + esc(r.nomor_faktur || '') + '" placeholder="010.004-26.12345678"></div>' +
            '  <div class="field"><label>Vendor / Mitra</label><input id="ef-ven" class="input" value="' + esc(r.vendor || '') + '" placeholder="PT Nusantara Logistik"></div>' +
            '  <div class="field"><label>NPWP Lawan Transaksi</label><input id="ef-npwp" class="input" value="' + esc(r.npwp || '') + '" placeholder="01.234.567.8-091.000"></div>' +
            '  <div class="field"><label>Nilai Kontrak (Rp.)</label><input id="ef-jml" type="number" class="input" value="' + esc(r.jumlah || '') + '" placeholder="49950000"></div>' +
            '  <div class="field"><label>DPP (Rp.)</label><input id="ef-dpp" type="number" class="input" value="' + esc(r.dpp || r.jumlah || '') + '" placeholder="49950000"></div>' +
            '  <div class="field"><label>DPP Lainnya (Rp.)</label><input id="ef-dppl" type="number" class="input" value="' + esc(r.dpp_lainnya || '') + '" placeholder="Otomatis 11/12 DPP"></div>' +
            '  <div class="field"><label>PPN 12% (Rp.)</label><input id="ef-ppn" type="number" class="input" value="' + esc(r.ppn || '') + '" placeholder="Otomatis 12% x DPP Lainnya"></div>' +
            '  <div class="field"><label>Tanggal Faktur</label><input id="ef-tgl" type="date" class="input" value="' + esc(r.tanggal_faktur || new Date().toISOString().slice(0, 10)) + '"></div>' +
            '  <div class="field"><label>Status Coretax</label><select id="ef-st" class="input">' +
            ['Normal', 'Pengganti', 'Draf', 'Batal'].map(function (st) { return '<option ' + ((r.status_coretax || 'Normal') === st ? 'selected' : '') + '>' + st + '</option>'; }).join('') +
            '  </select></div>' +
            '  <div class="field"><label>Catatan</label><input id="ef-cat" class="input" value="' + esc(r.catatan || '') + '"></div>' +
            '  <div class="field form-full"><label>Upload Berkas E-Faktur (PDF / Gambar, Max 15 MB)</label><input id="ef-file" type="file" class="input"></div>' +
            '</div>' +
            '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px"><button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-primary" id="ef-save">Simpan E-Faktur</button></div>'
          );
          var dppEl = document.getElementById('ef-dpp');
          var dpplEl = document.getElementById('ef-dppl');
          var ppnEl = document.getElementById('ef-ppn');
          dppEl.oninput = function () {
            var v = Number(dppEl.value || 0);
            var dl = Math.round(v * 11 / 12);
            dpplEl.value = dl;
            ppnEl.value = Math.round(dl * 0.12);
          };
          dpplEl.oninput = function () {
            ppnEl.value = Math.round(Number(dpplEl.value || 0) * 0.12);
          };
          document.getElementById('ef-save').onclick = async function () {
            try {
              var fEl = document.getElementById('ef-file');
              var fp = r.file_path || '';
              if (fEl && fEl.files[0]) fp = await window.uploadFileChunked(fEl.files[0], 'FOLDER_EFAKTUR');
              await window.T('efaktur.save', {
                id: r.id || '', nomor_faktur: document.getElementById('ef-no').value,
                vendor: document.getElementById('ef-ven').value, npwp: document.getElementById('ef-npwp').value,
                jumlah: document.getElementById('ef-jml').value || dppEl.value,
                dpp: dppEl.value, dpp_lainnya: dpplEl.value, ppn: ppnEl.value,
                tanggal_faktur: document.getElementById('ef-tgl').value,
                status_coretax: document.getElementById('ef-st').value,
                catatan: document.getElementById('ef-cat').value, file_path: fp
              });
              window.closeModal(); window.toast('E-Faktur tersimpan!', 'ok'); R.muatUlang(true);
            } catch (err) { window.toast('Gagal: ' + (err.message || err), 'err'); }
          };
        }

        ctx.on('input', '#ef-q', drawEf);
        ctx.on('click', '[data-eff]', function (e, el) {
          filterSt = el.getAttribute('data-eff'); ctx.state.efFilter = filterSt;
          ctx.el.querySelectorAll('[data-eff]').forEach(function (b) {
            var on = b.getAttribute('data-eff') === filterSt;
            b.classList.toggle('btn-primary', on); b.classList.toggle('btn-ghost', !on);
          });
          drawEf();
        });
        ctx.on('click', '#ef-add', function () { openEfForm({}); });
        ctx.on('click', '[data-pay-ef]', function (e, el) {
          var r = rows.find(function (x) { return x.id === el.getAttribute('data-pay-ef'); });
          if (!r) return;
          var nextSt = String(r.status_bayar || '').toLowerCase() === 'terbayar' ? 'Belum Bayar' : 'Terbayar';
          window.T('efaktur.save', Object.assign({}, r, { status_bayar: nextSt })).then(function () {
            window.toast('Status pembayaran E-Faktur: ' + nextSt, 'ok');
            R.muatUlang(true);
          });
        });
        ctx.on('click', '[data-eef]', function (e, el) {
          var r = rows.find(function (x) { return x.id === el.getAttribute('data-eef'); });
          if (r) openEfForm(r);
        });
        ctx.on('click', '[data-vef]', function (e, el) {
          var r = rows.find(function (x) { return x.id === el.getAttribute('data-vef'); });
          if (!r) return;
          window.showModal('Detail E-Faktur: ' + r.nomor_faktur,
            '<div style="display:grid;gap:10px;font-size:13.5px">' +
            '  <div><span style="color:var(--text-muted)">Nomor Faktur:</span><br><strong style="font-family:monospace">' + esc(r.nomor_faktur) + '</strong></div>' +
            '  <div><span style="color:var(--text-muted)">Vendor / NPWP:</span><br><strong>' + esc(r.vendor) + '</strong> (' + esc(r.npwp || '-') + ')</div>' +
            '  <div><span style="color:var(--text-muted)">Nilai Kontrak / DPP / DPP Lainnya / PPN 12%:</span><br><strong>' + rp(r.jumlah) + '</strong> · DPP: ' + rp(r.dpp || r.jumlah) + ' · DPP Lainnya: ' + rp(r.dpp_lainnya || 0) + ' · PPN: <strong>' + rp(r.ppn) + '</strong></div>' +
            '  <div><span style="color:var(--text-muted)">Tanggal &amp; Status Coretax:</span><br>' + esc(window.fmtTgl(r.tanggal_faktur)) + ' · ' + badgeStatus(r.status_coretax) + '</div>' +
            (r.file_path ? '  <div><a class="btn btn-primary btn-sm" href="' + esc(r.file_path) + '" target="_blank" rel="noopener">Buka Berkas Faktur &rarr;</a></div>' : '') +
            '</div>'
          );
        });
        ctx.on('click', '[data-def]', function (e, el) {
          var id = el.getAttribute('data-def');
          modalHapus('E-Faktur ' + id, function () {
            window.T('efaktur.delete', { id: id }).then(function () { window.toast('E-Faktur dihapus', 'ok'); R.muatUlang(true); });
          });
        });
        ctx.on('click', '#ef-export', function () {
          if (!window.XLSX) return window.toast('Library SheetJS sedang dimuat...', 'err');
          var wb = window.XLSX.utils.book_new();
          window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.json_to_sheet(rows), 'EFaktur');
          window.XLSX.writeFile(wb, 'Daftar_EFaktur_eSURAT.xlsx');
          window.toast('E-Faktur berhasil diexport ke Excel!', 'ok');
        });
      });
    }
  });

  daftarCrudSederhana('arsip-penting', 'Arsip Penting & Legal', 'arsipPenting.list', 'arsipPenting.save',
    ['Kode', 'Judul Dokumen', 'Kategori', 'Lokasi Fisik', 'Expired', 'Status'],
    [
      { key: 'judul', label: 'Judul Dokumen', full: true },
      { key: 'kategori', label: 'Kategori', def: 'Legal' },
      { key: 'lokasi_fisik', label: 'Lokasi Fisik' },
      { key: 'expired_date', label: 'Tanggal Kedaluwarsa', type: 'date' }
    ],
    function (r) { return '<td><strong>' + esc(r.kode_arsip) + '</strong></td><td>' + esc(r.judul) + '</td><td>' + esc(r.kategori) + '</td><td>' + esc(r.lokasi_fisik) + '</td><td>' + esc(window.fmtTgl(r.expired_date)) + '</td><td>' + badgeStatus(r.status) + '</td>'; },
    null, 'FOLDER_ARSIP_PENTING'
  );
})();
