/**
 * pages-ops.js — Radar Tenggat, Archive Search, Laporan Bulanan (Excel/PDF),
 * Tracking Barang, Verifikasi QR, Tagihan & Pembayaran, CRM & Notif WA,
 * History Log, User Management, Settings (+ Rahasia + Printer + Migrasi Database).
 */
(function () {
  var R = window.Router;
  var esc = window.esc;
  var rp = window.rp;

  // 9. RADAR TENGGAT (1:1 Referensi Stitch)
  R.daftar('radar-tenggat', {
    judul: 'Radar Tenggat',
    muat: function () { return [['radar.list', {}]]; },
    render: function (ctx) {
      return window.Q('radar.list', {}).then(function (rows) {
        if (ctx.basi()) return;
        var expCount = rows.filter(function (r) { return r.hari_sisa < 0; }).length;
        var warnCount = rows.filter(function (r) { return r.hari_sisa >= 0 && r.hari_sisa < 30; }).length;
        var filterMode = ctx.state.filter || 'semua';

        ctx.el.innerHTML =
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:20px">' +
          '  <div><h1 style="margin:0;font-size:28px;font-weight:700;letter-spacing:-0.02em">Radar Tenggat</h1><p style="margin:4px 0 0;font-size:13px;color:var(--text-muted)">Pemantauan 10 daftar prioritas masa berlaku dokumen berbasis Perihal Dokumen</p></div>' +
          '  <button class="btn btn-primary" id="rad-export">' + window.svgIcon('download') + ' Export Excel/PDF</button>' +
          '</div>' +
          '<section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:18px">' +
          '  <div class="glass-card"><div class="kpi-top"><div><div class="kpi-lbl" style="text-transform:none;letter-spacing:0">Total Dokumen Dipantau</div><div class="kpi-val" data-kpi-target="' + rows.length + '">' + rows.length + '</div></div><div class="kpi-ico">' + window.svgIcon('contract') + '</div></div><div style="margin-top:10px;font-size:12px;color:var(--text-muted)">Dokumen aktif &amp; kontrak</div></div>' +
          '  <div class="glass-card"><div class="kpi-top"><div><div class="kpi-lbl" style="text-transform:none;letter-spacing:0">Sudah Kedaluwarsa (Expired)</div><div class="kpi-val" data-kpi-target="' + expCount + '" style="color:var(--error-strong)">' + expCount + '</div></div><div class="kpi-ico" style="background:rgba(239,68,68,0.15);border-color:rgba(239,68,68,0.35);color:var(--error-strong)">' + window.svgIcon('alert') + '</div></div><div style="margin-top:10px;font-size:12px;color:var(--text-muted)">Memerlukan perpanjangan segera</div></div>' +
          '  <div class="glass-card"><div class="kpi-top"><div><div class="kpi-lbl" style="text-transform:none;letter-spacing:0">Mendekati Tenggat (&lt; 30 Hari)</div><div class="kpi-val" data-kpi-target="' + warnCount + '" style="color:var(--tertiary)">' + warnCount + '</div></div><div class="kpi-ico warn">' + window.svgIcon('history') + '</div></div><div style="margin-top:10px;font-size:12px;color:var(--text-muted)">Prioritas tindak lanjut</div></div>' +
          '</section>' +
          '<div class="glass-card" style="padding:14px 18px;margin-bottom:18px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px">' +
          '  <div style="position:relative;flex:1;min-width:220px;max-width:420px">' +
          '    <span style="position:absolute;left:11px;top:11px;color:var(--text-muted);pointer-events:none">' + window.svgIcon('search') + '</span>' +
          '    <input id="rad-q" name="rad_search" autocomplete="new-password" readonly onfocus="this.removeAttribute(\'readonly\')" data-lpignore="true" class="input" placeholder="Cari perihal atau nomor dokumen..." style="padding-left:36px">' +
          '  </div>' +
          '  <div class="filter-chips">' +
          '    <button class="filter-chip ' + (filterMode === 'semua' ? 'active' : '') + '" data-rf="semua">Semua</button>' +
          '    <button class="filter-chip ' + (filterMode === 'expired' ? 'active' : '') + '" data-rf="expired">Expired</button>' +
          '    <button class="filter-chip ' + (filterMode === 'kritis' ? 'active' : '') + '" data-rf="kritis">Kritis (&lt; 7 Hari)</button>' +
          '    <button class="filter-chip ' + (filterMode === 'peringatan' ? 'active' : '') + '" data-rf="peringatan">Peringatan (&lt; 30 Hari)</button>' +
          '  </div>' +
          '</div>' +
          '<div class="glass-card" style="padding:0;overflow:hidden">' +
          '  <div style="padding:16px 20px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">' +
          '    <h3 style="margin:0;font-size:15px;font-weight:600">10 Daftar Prioritas Radar Tenggat</h3>' +
          '    <span id="rad-count" style="font-size:12px;color:var(--text-muted)">Menampilkan 0 dokumen</span>' +
          '  </div>' +
          '  <div style="overflow-x:auto"><table><thead><tr><th>Perihal Dokumen</th><th>Jenis Dokumen</th><th>Nomor Dokumen</th><th>Expired Date</th><th>Hari Sisa / Status</th><th style="text-align:right">Aksi</th></tr></thead><tbody id="rad-tb"></tbody></table></div>' +
          '</div>';

        if (window.animateKpiCounters) window.animateKpiCounters(ctx.el);

        function drawRadar() {
          var q = (ctx.el.querySelector('#rad-q').value || '').toLowerCase();
          var list = rows.filter(function (r) {
            if (q && (r.perihal + ' ' + r.nomor + ' ' + r.jenis_dokumen).toLowerCase().indexOf(q) === -1) return false;
            if (filterMode === 'expired') return r.hari_sisa < 0;
            if (filterMode === 'kritis') return r.hari_sisa >= 0 && r.hari_sisa < 7;
            if (filterMode === 'peringatan') return r.hari_sisa >= 0 && r.hari_sisa < 30;
            return true;
          }).slice(0, 10);

          ctx.el.querySelector('#rad-count').textContent = 'Menampilkan ' + list.length + ' dokumen';
          var tb = ctx.el.querySelector('#rad-tb');
          tb.classList.remove('filter-fade-in');
          void tb.offsetWidth;
          tb.classList.add('filter-fade-in');
          tb.innerHTML = list.map(function (r) {
            var cls = r.hari_sisa < 0 ? 'badge-err' : r.hari_sisa <= 30 ? 'badge-warn' : 'badge-ok';
            var dotCls = r.hari_sisa < 0 ? 'err' : r.hari_sisa <= 30 ? 'warn' : 'ok';
            var txt = r.hari_sisa < 0 ? 'Expired (' + r.hari_sisa + ' Hari)' : r.hari_sisa + ' Hari Lagi';
            return '<tr><td style="font-weight:600">' + esc(r.perihal) + '</td><td style="color:var(--text-muted)">' + esc(r.jenis_dokumen) + '</td><td style="font-family:monospace">' + esc(r.nomor) + '</td><td style="color:var(--text-muted)">' + esc(window.fmtTgl(r.expired_date)) + '</td><td><span class="badge ' + cls + '"><span class="pulse-dot ' + dotCls + '"></span>' + txt + '</span></td>' +
              '<td style="text-align:right"><button class="btn btn-ghost btn-sm" data-view-rad="' + esc(r.id) + '">' + window.svgIcon('eye') + ' View</button></td></tr>';
          }).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">Tidak ada dokumen yang sesuai filter.</td></tr>';
        }
        drawRadar();

        ctx.on('input', '#rad-q', drawRadar);
        ctx.on('click', '[data-rf]', function (e, el) {
          filterMode = el.getAttribute('data-rf');
          ctx.state.filter = filterMode;
          ctx.el.querySelectorAll('[data-rf]').forEach(function (b) {
            b.classList.toggle('active', b.getAttribute('data-rf') === filterMode);
          });
          drawRadar();
        });
        ctx.on('click', '[data-view-rad]', function (e, el) {
          var r = rows.find(function (x) { return x.id === el.getAttribute('data-view-rad'); });
          if (!r) return;
          window.showModal('Detail Radar Tenggat: ' + r.nomor,
            '<div style="display:grid;gap:10px;font-size:13.5px">' +
            '  <div><span style="color:var(--text-muted)">Perihal:</span><br><strong>' + esc(r.perihal) + '</strong></div>' +
            '  <div><span style="color:var(--text-muted)">Jenis &amp; Nomor:</span><br>' + esc(r.jenis_dokumen) + ' · <strong style="font-family:monospace">' + esc(r.nomor) + '</strong></div>' +
            '  <div><span style="color:var(--text-muted)">Tanggal Berakhir:</span><br><strong>' + esc(window.fmtTgl(r.expired_date)) + '</strong> (' + (r.hari_sisa < 0 ? 'Expired ' + Math.abs(r.hari_sisa) + ' hari' : r.hari_sisa + ' hari lagi') + ')</div>' +
            '</div>'
          );
        });
        ctx.on('click', '#rad-export', function () {
          if (!window.XLSX) return window.toast('Library SheetJS sedang dimuat...', 'err');
          var wb = window.XLSX.utils.book_new();
          var ws = window.XLSX.utils.json_to_sheet(rows.slice(0, 10));
          window.XLSX.utils.book_append_sheet(wb, ws, 'RadarTenggat');
          window.XLSX.writeFile(wb, 'Radar_Tenggat_eSURAT.xlsx');
          window.toast('Radar Tenggat berhasil diexport ke Excel!', 'ok');
        });
      });
    }
  });

  // 10. ARCHIVE SEARCH
  R.daftar('archive-search', {
    judul: 'Archive Search',
    muat: function () { return [['archive.search', {}]]; },
    render: function (ctx) {
      return window.Q('archive.search', {}).then(function (rows) {
        if (ctx.basi()) return;
        ctx.el.innerHTML =
          '<div class="glass-card">' +
          '  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px">' +
          '    <input id="arc-q" name="arc_search" autocomplete="new-password" readonly onfocus="this.removeAttribute(\'readonly\')" data-lpignore="true" class="input" placeholder="Cari nomor, perihal, atau jenis dokumen..." style="flex:1;min-width:220px">' +
          '    <select id="arc-st" class="input" style="max-width:180px"><option value="">Semua Status</option><option>Aktif</option><option>Draf</option></select>' +
          '  </div>' +
          '  <div class="tbl-wrap"><table><thead><tr><th>Nomor</th><th>Jenis</th><th>Perihal</th><th>Tgl Terbit</th><th>Status</th></tr></thead><tbody id="arc-tb"></tbody></table></div>' +
          '</div>';

        function draw() {
          var q = (ctx.el.querySelector('#arc-q').value || '').toLowerCase();
          var st = (ctx.el.querySelector('#arc-st').value || '').toLowerCase();
          var filtered = rows.filter(function (r) {
            return (!q || (r.nomor + ' ' + r.perihal + ' ' + r.jenis).toLowerCase().indexOf(q) > -1) &&
                   (!st || String(r.status).toLowerCase() === st);
          });
          ctx.el.querySelector('#arc-tb').innerHTML = filtered.map(function (r) {
            return '<tr><td><strong style="font-family:monospace">' + esc(r.nomor) + '</strong></td><td>' + esc(r.jenis) + '</td><td>' + esc(r.perihal) + '</td><td>' + esc(window.fmtTgl(r.tanggal_terbit)) + '</td><td><span class="badge badge-info">' + esc(r.status) + '</span></td></tr>';
          }).join('');
        }
        draw();
        ctx.on('input', '#arc-q', draw);
        ctx.on('change', '#arc-st', draw);
      });
    }
  });

  // 11. LAPORAN & EKSPOR DATA (1:1 Referensi + Surat Jalan Batch)
  R.daftar('laporan-bulanan', {
    judul: 'Laporan & Ekspor',
    muat: function () { return [['suratKeluar.list', {}], ['de.pejabat.list', {}]]; },
    render: function (ctx) {
      var KATEGORI = [
        { id: 'sm', label: 'Surat Masuk', act: 'suratMasuk.list' },
        { id: 'sk', label: 'Surat Keluar', act: 'suratKeluar.list' },
        { id: 'kk', label: 'Kontrak Keluar', act: 'kontrakKeluar.list' },
        { id: 'km', label: 'Kontrak Masuk', act: 'kontrakMasuk.list' },
        { id: 'ef', label: 'E-Faktur', act: 'efaktur.list' },
        { id: 'ba', label: 'Berita Acara', act: 'suratKeluar.list' },
        { id: 'ap', label: 'Arsip Penting', act: 'arsipPenting.list' },
        { id: 'sj', label: 'Surat Jalan Batch', act: 'suratJalan.list' },
        { id: 'tgh', label: 'Tagihan', act: 'billing.list' },
        { id: 'pby', label: 'Pembayaran', act: 'billing.payments' }
      ];
      var BULAN_LIST = [
        ['01', 'Januari'], ['02', 'Februari'], ['03', 'Maret'], ['04', 'April'],
        ['05', 'Mei'], ['06', 'Juni'], ['07', 'Juli'], ['08', 'Agustus'],
        ['09', 'September'], ['10', 'Oktober'], ['11', 'November'], ['12', 'Desember']
      ];
      var katId = ctx.state.kat || 'ef';
      var kat = KATEGORI.find(function (k) { return k.id === katId; }) || KATEGORI[4];

      return Promise.all([window.Q(kat.act, {}), window.Q('de.pejabat.list', {})]).then(function (resAll) {
        if (ctx.basi()) return;
        var rawRows = resAll[0], pjbs = resAll[1] || [];
        var normRows = (rawRows || []).map(function (r) {
          if (kat.id === 'ba') {
            var kd = String(r.kode_jenis || '').toUpperCase();
            if (['BA', 'BAP', 'BAST', 'MNT'].indexOf(kd) === -1) return null;
          }
          var no = r.nomor || r.nomor_faktur || r.nomor_eksternal || r.nomor_sj || r.nomor_agenda || r.kode_arsip || r.NoKwitansi || r.TagihanID || r.PembayaranID || r.id || '-';
          var tgl = r.tanggal || r.tanggal_terbit || r.tanggal_faktur || r.tanggal_mulai || r.tanggal_dokumen || r.TanggalBayar || r.JatuhTempo || r.CreatedAt || '';
          var perihal = r.perihal || r.judul || r.Judul || r.catatan || (r.Metode ? ('Pembayaran ' + r.Metode + (r.NoReferensi ? ' (' + r.NoReferensi + ')' : '')) : '') || (r.penerima ? 'Pengiriman ke ' + r.penerima : '-');
          var pihak = r.vendor || r.pengirim || r.penerima || r.tujuan || r.NamaSubjek || r.SubjekID || r.lokasi_fisik || '-';
          var st = r.status || r.status_coretax || r.Status || 'Aktif';
          var nilai = Number(r.nilai || r.jumlah || r.TotalTagihan || r.Jumlah || 0);
          return { no: no, tgl: String(tgl).slice(0, 10), perihal: perihal, pihak: pihak, status: st, nilai: nilai };
        }).filter(Boolean);

        ctx.el.innerHTML =
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px;margin-bottom:20px">' +
          '  <div>' +
          '    <div style="display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700;letter-spacing:0.08em;color:var(--accent);text-transform:uppercase;margin-bottom:4px">' + window.svgIcon('chart') + '<span>PUSAT PELAPORAN &amp; AUDIT</span></div>' +
          '    <h1 style="margin:0;font-size:28px;font-weight:700;letter-spacing:-0.02em">Laporan &amp; Ekspor Data</h1>' +
          '    <p style="margin:4px 0 0;font-size:13px;color:var(--text-muted)">Ekspor laporan operasional &amp; arsip digital ke format Excel (.xlsx/.csv) dan PDF resmi</p>' +
          '  </div>' +
          '  <span class="badge badge-ok" style="padding:6px 12px;border-radius:9999px">Sinkronisasi Real-time Aktif</span>' +
          '</div>' +
          '<div class="glass-card" style="margin-bottom:18px">' +
          '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">' +
          '    <div style="display:flex;align-items:center;gap:10px"><div class="kpi-ico" style="width:32px;height:32px">' + window.svgIcon('chart') + '</div><strong style="font-size:15px">Filter &amp; Konfigurasi Laporan</strong></div>' +
          '    <span style="font-size:12px;color:var(--text-muted)">Pilih jenis laporan &amp; periode</span>' +
          '  </div>' +
          '  <div style="font-size:12px;font-weight:600;color:var(--text-muted);margin-bottom:8px">Jenis Laporan (10 Kategori)</div>' +
          '  <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px">' +
          KATEGORI.map(function (k) {
            var on = k.id === kat.id;
            return '<button class="btn btn-sm ' + (on ? 'btn-primary' : 'btn-ghost') + '" style="border-radius:9999px;padding:6px 14px" data-lap-kat="' + k.id + '">' + k.label + '</button>';
          }).join('') +
          '  </div>' +
          '  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;align-items:end">' +
          '    <div class="field"><label>Periode Bulan</label><select id="lap-bln" class="input"><option value="">Semua Bulan</option>' +
          BULAN_LIST.map(function (b) { return '<option value="' + b[0] + '">' + b[1] + '</option>'; }).join('') +
          '    </select></div>' +
          '    <div class="field"><label>Periode Tahun</label><select id="lap-thn" class="input"><option value="">Semua Tahun</option>' +
          ['2026', '2027', '2028', '2029', '2030'].map(function (y) { return '<option value="' + y + '">' + y + '</option>'; }).join('') +
          '    </select></div>' +
          '    <div class="field"><label>Rentang Tanggal (Dari)</label><input id="lap-dari" type="date" class="input" value="' + esc(ctx.state.dari || '') + '"></div>' +
          '    <div class="field"><label>Rentang Tanggal (Sampai)</label><input id="lap-sampai" type="date" class="input" value="' + esc(ctx.state.sampai || '') + '"></div>' +
          '    <div class="field"><label>Filter Status</label><select id="lap-st" class="input"><option value="">Semua Status</option><option>Aktif</option><option>Normal</option><option>Draf</option><option>Pengganti</option><option>Dikirim</option><option>Siap Kirim</option><option>Belum Bayar</option><option>Lunas</option><option>Terverifikasi</option><option>Menunggu</option><option>Dibatalkan</option></select></div>' +
          '    <div style="display:flex;gap:10px">' +
          '      <button class="btn btn-primary" id="exp-xlsx" style="flex:1">' + window.svgIcon('download') + ' Excel</button>' +
          '      <button class="btn btn-ghost" id="exp-pdf" style="flex:1">PDF Kop</button>' +
          '    </div>' +
          '  </div>' +
          '</div>' +
          '<div class="glass-card" style="padding:0;overflow:hidden">' +
          '  <div style="padding:16px 20px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">' +
          '    <div style="display:flex;align-items:center;gap:8px;font-size:15px;font-weight:600">' + window.svgIcon('eye') + '<span>Pratinjau Tabel Laporan: <span style="color:var(--accent)">' + esc(kat.label) + '</span></span></div>' +
          '    <span id="lap-cnt" class="badge badge-info">Menampilkan 0 baris data</span>' +
          '  </div>' +
          '  <div style="overflow-x:auto"><table><thead><tr><th>NO. DOKUMEN</th><th>TANGGAL</th><th>PERIHAL / DESKRIPSI</th><th>PIHAK TERKAIT</th><th>STATUS</th><th style="text-align:right">NILAI TRANSAKSI (RP)</th></tr></thead><tbody id="lap-tb"></tbody><tfoot><tr style="background:rgba(0,212,255,0.06)"><td colspan="5" style="text-align:right;font-weight:700">Auto-Sum Total Nilai</td><td id="lap-sum" style="text-align:right;font-weight:700;color:var(--accent);white-space:nowrap">Rp 0</td></tr></tfoot></table></div>' +
          '</div>';

        var stEl = ctx.el.querySelector('#lap-st');
        var blnEl = ctx.el.querySelector('#lap-bln');
        var thnEl = ctx.el.querySelector('#lap-thn');
        if (ctx.state.st) stEl.value = ctx.state.st;
        if (ctx.state.bln) blnEl.value = ctx.state.bln;
        if (ctx.state.thn) thnEl.value = ctx.state.thn;

        function getPeriodText() {
          var dari = ctx.el.querySelector('#lap-dari').value;
          var sampai = ctx.el.querySelector('#lap-sampai').value;
          var bln = blnEl.value;
          var thn = thnEl.value;
          if (dari && sampai) return window.fmtTgl(dari) + ' s/d ' + window.fmtTgl(sampai);
          if (dari) return 'Mulai ' + window.fmtTgl(dari);
          if (sampai) return 's/d ' + window.fmtTgl(sampai);
          if (bln || thn) {
            var nmBln = '';
            if (bln) {
              var bObj = BULAN_LIST.find(function (x) { return x[0] === bln; });
              nmBln = bObj ? bObj[1] : bln;
            }
            return [nmBln ? 'Bulan ' + nmBln : '', thn ? 'Tahun ' + thn : ''].filter(Boolean).join(' ');
          }
          return '';
        }

        function getFiltered() {
          var dari = ctx.el.querySelector('#lap-dari').value;
          var sampai = ctx.el.querySelector('#lap-sampai').value;
          var bln = blnEl.value;
          var thn = thnEl.value;
          var st = (stEl.value || '').toLowerCase();
          return normRows.filter(function (r) {
            if (thn && (!r.tgl || r.tgl.slice(0, 4) !== thn)) return false;
            if (bln && (!r.tgl || r.tgl.slice(5, 7) !== bln)) return false;
            if (dari && r.tgl && r.tgl < dari) return false;
            if (sampai && r.tgl && r.tgl > sampai) return false;
            if (st && String(r.status).toLowerCase() !== st) return false;
            return true;
          });
        }

        function drawLap() {
          var list = getFiltered();
          var total = list.reduce(function (s, r) { return s + (r.nilai || 0); }, 0);
          ctx.el.querySelector('#lap-cnt').textContent = 'Menampilkan ' + list.length + ' baris data';
          ctx.el.querySelector('#lap-sum').textContent = rp(total);
          ctx.el.querySelector('#lap-tb').innerHTML = list.map(function (r) {
            return '<tr><td style="font-family:monospace;font-weight:600;color:var(--accent)">' + esc(r.no) + '</td><td style="color:var(--text-muted);white-space:nowrap">' + esc(window.fmtTgl(r.tgl)) + '</td><td>' + esc(r.perihal) + '</td><td><strong>' + esc(r.pihak) + '</strong></td><td><span class="badge badge-ok">' + esc(r.status) + '</span></td><td style="text-align:right;font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums">' + (r.nilai ? rp(r.nilai) : '-') + '</td></tr>';
          }).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">Tidak ada data pada filter ini.</td></tr>';
        }
        drawLap();

        ctx.on('click', '[data-lap-kat]', function (e, el) {
          ctx.state.kat = el.getAttribute('data-lap-kat');
          R.tampilkan(true);
        });
        ctx.on('change', '#lap-dari, #lap-sampai, #lap-st, #lap-bln, #lap-thn', function () {
          ctx.state.dari = ctx.el.querySelector('#lap-dari').value;
          ctx.state.sampai = ctx.el.querySelector('#lap-sampai').value;
          ctx.state.bln = blnEl.value;
          ctx.state.thn = thnEl.value;
          ctx.state.st = stEl.value;
          drawLap();
        });
        ctx.on('click', '#exp-xlsx', function () {
          if (!window.XLSX) return window.toast('Library SheetJS sedang dimuat...', 'err');
          var list = getFiltered();
          var total = list.reduce(function (s, r) { return s + (r.nilai || 0); }, 0);
          var wb = window.XLSX.utils.book_new();
          var xlRows = list.map(function (r) {
            return { No_Dokumen: r.no, Tanggal: window.fmtTgl(r.tgl), Perihal: r.perihal, Pihak_Terkait: r.pihak, Status: r.status, Nilai_Rp: Number(r.nilai || 0) };
          });
          xlRows.push({ No_Dokumen: '', Tanggal: '', Perihal: '', Pihak_Terkait: '', Status: 'TOTAL NILAI', Nilai_Rp: total });
          var ws = window.XLSX.utils.json_to_sheet(xlRows);
          ws['!cols'] = [{ wch: 24 }, { wch: 13 }, { wch: 38 }, { wch: 26 }, { wch: 15 }, { wch: 20 }];
          for (var ri = 2; ri <= xlRows.length + 1; ri++) {
            var cRef = 'F' + ri;
            if (ws[cRef] && typeof ws[cRef].v === 'number') ws[cRef].z = '#,##0';
          }
          window.XLSX.utils.book_append_sheet(wb, ws, kat.label.slice(0, 30));
          window.XLSX.writeFile(wb, 'Laporan_' + kat.label.replace(/\s+/g, '_') + '.xlsx');
          window.toast('File Excel berhasil diunduh!', 'ok');
        });
        ctx.on('click', '#exp-pdf', function () {
          var list = getFiltered();
          var total = list.reduce(function (s, r) { return s + (r.nilai || 0); }, 0);
          var br = (window.Sesi && window.Sesi.boot && window.Sesi.boot.branding) || {};
          var orgNama = br.orgName || 'PT UMKM BNI SEJAHTERA';
          var orgAlm = br.orgAddress || '';
          var orgTelp = br.orgPhone || '';
          var orgMail = br.orgEmail || '';
          var orgLogo = br.orgLogo || '';
          var periodeTxt = getPeriodText();
          var stFilter = stEl.value || 'Semua Status';
          var nowDt = new Date();
          var BULAN_NAMA = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
          var jamStr = ('0' + nowDt.getHours()).slice(-2) + ':' + ('0' + nowDt.getMinutes()).slice(-2);
          var tglCetakNama = ('0' + nowDt.getDate()).slice(-2) + ' ' + BULAN_NAMA[nowDt.getMonth()] + ' ' + nowDt.getFullYear();
          var userLoginNama = (window.Sesi && window.Sesi.me && (window.Sesi.me.nama || window.Sesi.me.username || window.Sesi.me.email)) || 'User';
          var dicetakStr = userLoginNama + ' (user) ' + jamStr + ' WIB ' + tglCetakNama;

          var ttdOptsHtml = '<option value="">-- Kosongkan (Garis) --</option>' +
            pjbs.map(function (p) {
              var lbl = p.nama + (p.jabatan ? ' (' + p.jabatan + ')' : '');
              return '<option value="' + esc(p.id) + '">' + esc(lbl) + '</option>';
            }).join('');

          function getPjbObj(id) {
            return pjbs.find(function (p) { return p.id === id; }) || null;
          }
          function sigCellHtml(pjb) {
            return '<div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-height:68px">' +
              (pjb ? '<div style="margin-top:44px;font-weight:700;text-decoration:underline;font-size:11.5px">' + esc(pjb.nama) + '</div><div style="font-size:10.5px;color:#475569">' + esc(pjb.jabatan || '') + '</div>'
                   : '<div style="margin-top:52px;width:130px;border-bottom:1px solid #0f172a"></div>') +
              '</div>';
          }

          var bodyRows = list.map(function (r, idx) {
            return '<tr>' +
              '<td style="text-align:center;border:1px solid #cbd5e1;padding:6px 8px">' + (idx + 1) + '</td>' +
              '<td style="font-family:monospace;border:1px solid #cbd5e1;padding:6px 8px;white-space:nowrap">' + esc(r.no) + '</td>' +
              '<td style="border:1px solid #cbd5e1;padding:6px 8px;white-space:nowrap">' + esc(window.fmtTgl(r.tgl)) + '</td>' +
              '<td style="border:1px solid #cbd5e1;padding:6px 8px">' + esc(r.perihal) + '</td>' +
              '<td style="border:1px solid #cbd5e1;padding:6px 8px">' + esc(r.pihak) + '</td>' +
              '<td style="text-align:center;border:1px solid #cbd5e1;padding:6px 8px;white-space:nowrap">' + esc(r.status) + '</td>' +
              '<td style="text-align:right;border:1px solid #cbd5e1;padding:6px 8px;white-space:nowrap;font-variant-numeric:tabular-nums">' + (r.nilai ? rp(r.nilai) : '-') + '</td>' +
              '</tr>';
          }).join('') || '<tr><td colspan="7" style="text-align:center;border:1px solid #cbd5e1;padding:12px;color:#64748b">Tidak ada data pada filter ini.</td></tr>';

          function buildKopHtml() {
            var p1 = getPjbObj(ctx.state.ttd1 || '');
            var p2 = getPjbObj(ctx.state.ttd2 || '');
            var p3 = getPjbObj(ctx.state.ttd3 || '');
            var p4 = getPjbObj(ctx.state.ttd4 || '');
            var metaArr = [
              periodeTxt ? ('Periode: ' + esc(periodeTxt)) : '',
              'Status: ' + esc(stFilter),
              'Total Data: ' + list.length + ' baris'
            ].filter(Boolean);
            return '<div style="display:flex;align-items:center;gap:14px;border-bottom:3px double #0f172a;padding-bottom:10px;margin-bottom:14px">' +
              (orgLogo ? '<img src="' + esc(orgLogo) + '" alt="Logo" style="height:56px;max-width:96px;object-fit:contain">' : '') +
              '  <div>' +
              '    <div style="font-size:17px;font-weight:800;letter-spacing:0.02em;color:#0f172a">' + esc(orgNama) + '</div>' +
              (orgAlm ? '<div style="font-size:11.5px;color:#334155">' + esc(orgAlm) + '</div>' : '') +
              ((orgTelp || orgMail) ? '<div style="font-size:11.5px;color:#334155">' + [orgTelp ? 'Telp: ' + esc(orgTelp) : '', orgMail ? 'Email: ' + esc(orgMail) : ''].filter(Boolean).join(' | ') + '</div>' : '') +
              '  </div>' +
              '</div>' +
              '<div style="text-align:center;margin-bottom:14px">' +
              '  <div style="font-size:15px;font-weight:800;text-decoration:underline;color:#0f172a">LAPORAN ' + esc(kat.label.toUpperCase()) + '</div>' +
              '  <div style="font-size:11.5px;color:#475569;margin-top:3px">' + metaArr.join(' | ') + '</div>' +
              '</div>' +
              '<table style="width:100%;border-collapse:collapse;font-size:11.5px;color:#0f172a">' +
              '  <thead><tr style="background:#f1f5f9">' +
              '    <th style="border:1px solid #cbd5e1;padding:7px 8px;width:36px">NO</th>' +
              '    <th style="border:1px solid #cbd5e1;padding:7px 8px;text-align:left">NO. DOKUMEN</th>' +
              '    <th style="border:1px solid #cbd5e1;padding:7px 8px;text-align:left">TANGGAL</th>' +
              '    <th style="border:1px solid #cbd5e1;padding:7px 8px;text-align:left">PERIHAL / DESKRIPSI</th>' +
              '    <th style="border:1px solid #cbd5e1;padding:7px 8px;text-align:left">PIHAK TERKAIT</th>' +
              '    <th style="border:1px solid #cbd5e1;padding:7px 8px">STATUS</th>' +
              '    <th style="border:1px solid #cbd5e1;padding:7px 8px;text-align:right;min-width:120px">NILAI (RP)</th>' +
              '  </tr></thead>' +
              '  <tbody>' + bodyRows + '</tbody>' +
              '  <tfoot><tr style="background:#f8fafc;font-weight:700">' +
              '    <td colspan="6" style="border:1px solid #cbd5e1;padding:7px 8px;text-align:right">Auto-Sum Total Nilai</td>' +
              '    <td style="border:1px solid #cbd5e1;padding:7px 8px;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums">' + rp(total) + '</td>' +
              '  </tr></tfoot>' +
              '</table>' +
              '<div style="display:grid;grid-template-columns:1fr 2fr 1fr;gap:20px;margin-top:26px;text-align:center;font-size:11.5px;color:#0f172a">' +
              '  <div><div style="font-weight:600">Disetujui</div>' + sigCellHtml(p1) + '</div>' +
              '  <div><div style="font-weight:600">Diketahui</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">' + sigCellHtml(p2) + sigCellHtml(p3) + '</div></div>' +
              '  <div><div style="font-weight:600">Dibuat</div>' + sigCellHtml(p4) + '</div>' +
              '</div>' +
              '<div style="margin-top:18px;font-size:10.5px;color:#64748b">Dicetak pada: ' + esc(dicetakStr) + '</div>';
          }

          window.showModal('Pratinjau Cetak PDF Kop: ' + kat.label,
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:14px">' +
            '  <div class="field"><label style="font-size:11.5px">Disetujui</label><select id="lap-ttd-1" class="input" style="min-height:36px">' + ttdOptsHtml + '</select></div>' +
            '  <div class="field"><label style="font-size:11.5px">Diketahui (1)</label><select id="lap-ttd-2" class="input" style="min-height:36px">' + ttdOptsHtml + '</select></div>' +
            '  <div class="field"><label style="font-size:11.5px">Diketahui (2)</label><select id="lap-ttd-3" class="input" style="min-height:36px">' + ttdOptsHtml + '</select></div>' +
            '  <div class="field"><label style="font-size:11.5px">Dibuat</label><select id="lap-ttd-4" class="input" style="min-height:36px">' + ttdOptsHtml + '</select></div>' +
            '</div>' +
            '<div id="lap-preview-sheet" style="background:#fff;color:#0f172a;padding:22px;border-radius:10px;max-height:54vh;overflow:auto">' + buildKopHtml() + '</div>' +
            '<div style="display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;margin-top:16px">' +
            '  <button class="btn btn-ghost" onclick="closeModal()">Tutup</button>' +
            '  <button class="btn btn-secondary" id="lap-pdf-print">' + window.svgIcon('print') + ' Cetak / Save PDF</button>' +
            '  <button class="btn btn-primary" id="lap-pdf-dl">' + window.svgIcon('download') + ' Download PDF (.pdf)</button>' +
            '</div>', true
          );

          ['1', '2', '3', '4'].forEach(function (n) {
            var sEl = document.getElementById('lap-ttd-' + n);
            if (!sEl) return;
            if (ctx.state['ttd' + n]) sEl.value = ctx.state['ttd' + n];
            sEl.onchange = function () {
              ctx.state['ttd' + n] = sEl.value;
              var sh = document.getElementById('lap-preview-sheet');
              if (sh) sh.innerHTML = buildKopHtml();
            };
          });

          document.getElementById('lap-pdf-print').onclick = function () {
            var w = window.open('', '_blank');
            if (!w) return window.toast('Izinkan popup browser untuk mencetak.', 'err');
            w.document.write('<!DOCTYPE html><html><head><title>Laporan ' + esc(kat.label) + '</title><style>body{font-family:Arial,sans-serif;margin:20px;color:#0f172a}@media print{@page{size:A4 landscape;margin:12mm}}</style></head><body>' + buildKopHtml() + '</body></html>');
            w.document.close();
            setTimeout(function () { w.print(); }, 250);
          };

          document.getElementById('lap-pdf-dl').onclick = function () {
            if (!window.jspdf) return window.toast('Library jsPDF sedang dimuat...', 'err');
            var doc = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
            doc.setFontSize(14); doc.setFont(undefined, 'bold');
            doc.text(orgNama + ' — LAPORAN ' + kat.label.toUpperCase(), 14, 16);
            doc.setFontSize(9); doc.setFont(undefined, 'normal');
            var subArr = [
              periodeTxt ? ('Periode: ' + periodeTxt) : '',
              'Status: ' + stFilter,
              'Total: ' + list.length + ' baris',
              'Auto-Sum: ' + rp(total)
            ].filter(Boolean);
            doc.text(subArr.join(' | '), 14, 22);
            doc.line(14, 25, 283, 25);

            var y = 32;
            function drawHeader() {
              doc.setFillColor(241, 245, 249);
              doc.rect(14, y - 5, 269, 7, 'F');
              doc.setDrawColor(203, 213, 225);
              doc.rect(14, y - 5, 269, 7);
              doc.setFontSize(8.5); doc.setFont(undefined, 'bold');
              doc.text('NO', 16, y);
              doc.text('NO. DOKUMEN', 25, y);
              doc.text('TANGGAL', 73, y);
              doc.text('PERIHAL / DESKRIPSI', 98, y);
              doc.text('PIHAK TERKAIT', 172, y);
              doc.text('STATUS', 222, y);
              doc.text('NILAI (RP)', 281, y, { align: 'right' });
              y += 6.5;
              doc.setFont(undefined, 'normal');
            }
            drawHeader();
            list.forEach(function (r, idx) {
              if (y > 186) { doc.addPage(); y = 18; drawHeader(); }
              doc.setFontSize(8);
              doc.text(String(idx + 1), 16, y);
              doc.text(String(r.no || '-').slice(0, 24), 25, y);
              doc.text(window.fmtTgl(r.tgl), 73, y);
              doc.text(String(r.perihal || '-').slice(0, 40), 98, y);
              doc.text(String(r.pihak || '-').slice(0, 25), 172, y);
              doc.text(String(r.status || '-').slice(0, 14), 222, y);
              doc.text(r.nilai ? rp(r.nilai) : '-', 281, y, { align: 'right' });
              doc.setDrawColor(226, 232, 240);
              doc.line(14, y + 2, 283, y + 2);
              y += 6.5;
            });
            doc.setFont(undefined, 'bold');
            doc.text('Auto-Sum Total Nilai: ' + rp(total), 281, y + 3, { align: 'right' });
            y += 14;
            if (y > 165) { doc.addPage(); y = 22; }
            doc.setFontSize(9);
            doc.text('Disetujui', 42, y, { align: 'center' });
            doc.text('Diketahui', 148, y, { align: 'center' });
            doc.text('Dibuat', 252, y, { align: 'center' });
            var yLine = y + 20;
            var sArr = [
              { p: getPjbObj(ctx.state.ttd1 || ''), x: 42 },
              { p: getPjbObj(ctx.state.ttd2 || ''), x: 118 },
              { p: getPjbObj(ctx.state.ttd3 || ''), x: 178 },
              { p: getPjbObj(ctx.state.ttd4 || ''), x: 252 }
            ];
            sArr.forEach(function (it) {
              if (it.p) {
                doc.setFont(undefined, 'bold');
                doc.text(String(it.p.nama || ''), it.x, yLine, { align: 'center' });
                doc.setFont(undefined, 'normal'); doc.setFontSize(8);
                doc.text(String(it.p.jabatan || ''), it.x, yLine + 4, { align: 'center' });
                doc.setFontSize(9);
              } else {
                doc.line(it.x - 20, yLine, it.x + 20, yLine);
              }
            });
            doc.setFont(undefined, 'normal'); doc.setFontSize(8);
            doc.text('Dicetak pada: ' + dicetakStr, 14, yLine + 14);
            doc.save('Laporan_' + kat.label.replace(/\s+/g, '_') + '.pdf');
            window.toast('PDF Kop Surat berhasil diunduh!', 'ok');
          };
        });
      });
    }
  });

  // 12. TRACKING BARANG
  R.daftar('tracking-barang', {
    judul: 'Tracking Barang Gudang',
    muat: function () { return [['barang.list', {}]]; },
    render: function (ctx) {
      return window.Q('barang.list', {}).then(function (rows) {
        if (ctx.basi()) return;
        ctx.el.innerHTML =
          '<div class="glass-card">' +
          '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">' +
          '    <h2 style="margin:0;font-size:1rem">Stok Barang Siap Kirim (Surat Jalan Batch)</h2>' +
          '    <button class="btn btn-primary" id="brg-add">' + window.svgIcon('plus') + ' Tambah Barang</button>' +
          '  </div>' +
          '  <div class="tbl-wrap"><table><thead><tr><th>Kode</th><th>Deskripsi</th><th>Stok</th><th>Terkirim</th><th>Lokasi</th><th>Aksi</th></tr></thead><tbody>' +
          rows.map(function (r) {
            return '<tr><td><strong>' + esc(r.kode_barang) + '</strong></td><td>' + esc(r.deskripsi) + '</td><td><strong>' + r.qty_stock + '</strong> ' + esc(r.satuan) + '</td><td>' + (r.qty_shipped || 0) + '</td><td>' + esc(r.lokasi_gudang) + '</td>' +
              '<td><div style="display:flex;gap:6px"><button class="btn btn-ghost btn-sm" data-ebrg="' + esc(r.id) + '" title="Edit">' + window.svgIcon('edit') + '</button><button class="btn btn-danger btn-sm" data-dbrg="' + esc(r.id) + '" title="Hapus">' + window.svgIcon('trash') + '</button></div></td></tr>';
          }).join('') +
          '  </tbody></table></div>' +
          '</div>';

        function openBrg(r) {
          window.showModal(r.id ? 'Edit Barang' : 'Tambah Barang',
            '<div class="form-grid">' +
            '  <div class="field"><label>Kode Barang</label><input id="b-kd" class="input" value="' + esc(r.kode_barang || '') + '"></div>' +
            '  <div class="field"><label>Satuan</label><input id="b-sat" class="input" value="' + esc(r.satuan || 'Pcs') + '"></div>' +
            '  <div class="field form-full"><label>Deskripsi Barang</label><input id="b-des" class="input" value="' + esc(r.deskripsi || '') + '"></div>' +
            '  <div class="field"><label>Stok Tersedia</label><input id="b-qty" type="number" class="input" value="' + esc(r.qty_stock || 0) + '"></div>' +
            '  <div class="field"><label>Lokasi Rak / Gudang</label><input id="b-lok" class="input" value="' + esc(r.lokasi_gudang || 'Gudang Utama') + '"></div>' +
            '</div><div style="display:flex;justify-content:flex-end;margin-top:16px"><button class="btn btn-primary" id="b-save">Simpan</button></div>'
          );
          document.getElementById('b-save').onclick = function () {
            window.T('barang.save', {
              id: r.id || '', kode_barang: document.getElementById('b-kd').value,
              satuan: document.getElementById('b-sat').value, deskripsi: document.getElementById('b-des').value,
              qty_stock: document.getElementById('b-qty').value, lokasi_gudang: document.getElementById('b-lok').value
            }).then(function () { window.closeModal(); window.toast('Barang tersimpan!', 'ok'); R.muatUlang(true); });
          };
        }
        ctx.on('click', '#brg-add', function () { openBrg({}); });
        ctx.on('click', '[data-ebrg]', function (e, el) {
          var r = rows.find(function (x) { return x.id === el.getAttribute('data-ebrg'); });
          if (r) openBrg(r);
        });
        ctx.on('click', '[data-dbrg]', function (e, el) {
          var id = el.getAttribute('data-dbrg');
          window.showModal('Konfirmasi Hapus Barang',
            '<p style="margin:0 0 18px;color:var(--text-muted)">Apakah Anda yakin ingin menghapus barang <strong>' + esc(id) + '</strong>?</p>' +
            '<div style="display:flex;justify-content:flex-end;gap:10px"><button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-danger" id="cf-del-brg">Ya, Hapus</button></div>'
          );
          setTimeout(function () {
            var b = document.getElementById('cf-del-brg');
            if (b) b.onclick = function () {
              window.closeModal();
              window.T('barang.delete', { id: id }).then(function () { window.toast('Barang dihapus!', 'ok'); R.muatUlang(true); });
            };
          }, 30);
        });
      });
    }
  });

  // 13. VERIFIKASI QR INTERNAL
  R.daftar('verifikasi-qr', {
    judul: 'Verifikasi QR Internal',
    render: function (ctx) {
      ctx.el.innerHTML =
        '<div class="glass-card" style="max-width:680px">' +
        '  <h2 style="margin:0 0 10px;font-size:1.05rem">Validasi Tanda Tangan QR HMAC-SHA256</h2>' +
        '  <p style="margin:0 0 16px;color:var(--text-muted);font-size:13.5px">Tempel string hasil scan QR atau ketik nomor surat (contoh: <code>SK-001/UMKM-BNI/XII/2026</code>).</p>' +
        '  <div style="display:flex;gap:10px">' +
        '    <input id="iqr-in" class="input" placeholder="Tempel payload QR atau nomor surat...">' +
        '    <button class="btn btn-primary" id="iqr-btn">Cek Keaslian</button>' +
        '  </div>' +
        '  <div id="iqr-out" style="margin-top:16px"></div>' +
        '</div>';
      ctx.on('click', '#iqr-btn', function () {
        var val = document.getElementById('iqr-in').value;
        window.API.panggil('verifyQR', { qr_data: val }).then(function (r) {
          document.getElementById('iqr-out').innerHTML = r.valid
            ? '<div class="badge badge-ok" style="padding:14px;border-radius:12px;display:block"><strong>VALID:</strong> ' + esc(r.nomor) + ' — ' + esc(r.perihal) + ' (' + esc(r.status) + ')</div>'
            : '<div class="badge badge-err" style="padding:14px;border-radius:12px;display:block"><strong>TIDAK VALID:</strong> ' + esc(r.message) + '</div>';
        });
      });
    }
  });

  // 14. TAGIHAN & PEMBAYARAN (gas-tagihan-pembayaran)
  R.daftar('tagihan', {
    judul: 'Tagihan & Pembayaran (GrupBayar & Kwitansi)',
    muat: function () { return [['billing.list', {}], ['billing.pending', {}]]; },
    render: function (ctx) {
      return Promise.all([window.Q('billing.list', {}), window.Q('billing.pending', {})]).then(function (res) {
        if (ctx.basi()) return;
        var list = res[0], pending = res[1];
        ctx.el.innerHTML =
          '<div class="glass-card" style="margin-bottom:16px">' +
          '  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px">' +
          '    <h2 style="margin:0;font-size:1rem">Daftar Tagihan Mitra / Pelanggan</h2>' +
          '    <div style="display:flex;gap:8px">' +
          '      <button class="btn btn-secondary btn-sm" id="tgh-bayar">Bayar Terpilih (1 Bukti Banyak Tagihan)</button>' +
          '      <button class="btn btn-primary btn-sm" id="tgh-add">+ Terbitkan Tagihan</button>' +
          '    </div>' +
          '  </div>' +
          '  <div class="tbl-wrap"><table><thead><tr><th style="width:36px"><input type="checkbox" id="tgh-chk-all" title="Pilih Semua"></th><th>ID</th><th>Pelanggan</th><th>Tagihan</th><th>Nominal</th><th>Status</th></tr></thead><tbody>' +
          list.map(function (t) {
            var belum = String(t.Status || '').trim().toLowerCase() === 'belum bayar';
            return '<tr><td>' + (belum ? '<input type="checkbox" class="tgh-chk" value="' + esc(t.TagihanID) + '">' : '') + '</td>' +
              '<td><strong>' + esc(t.TagihanID) + '</strong></td><td>' + esc(t.SubjekNama) + '</td><td>' + esc(t.NamaTagihan) + (t.file_path ? ' <a href="' + esc(t.file_path) + '" target="_blank" style="color:var(--accent);font-size:12px;text-decoration:underline">[Berkas]</a>' : '') + '</td><td><strong>' + rp(t.Jumlah) + '</strong></td><td><span class="badge ' + (t.Status === 'Lunas' ? 'badge-ok' : 'badge-warn') + '">' + esc(t.Status) + '</span></td></tr>';
          }).join('') +
          '  </tbody></table></div>' +
          '</div>' +
          '<div class="glass-card">' +
          '  <h3 style="margin:0 0 12px;font-size:1rem">Antrean Verifikasi Pembayaran (Per GrupBayar)</h3>' +
          '  <div class="tbl-wrap"><table><thead><tr><th>GrupBayar</th><th>Tagihan</th><th>Jumlah</th><th>Metode</th><th>Aksi 1-Klik</th></tr></thead><tbody>' +
          (pending.map(function (p) {
            return '<tr><td><strong>' + esc(p.GrupBayar) + '</strong></td><td>' + esc(p.TagihanID) + '</td><td>' + rp(p.Jumlah) + '</td><td>' + esc(p.Metode) + '</td>' +
              '<td><button class="btn btn-primary btn-sm" data-ver-pay="' + esc(p.GrupBayar) + '">Verifikasi & Terbit Kwitansi</button></td></tr>';
          }).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--text-muted)">Tidak ada antrean verifikasi.</td></tr>') +
          '  </tbody></table></div>' +
          '</div>';

        ctx.on('click', '#tgh-add', function () {
          var savedAdminWa = '';
          try { savedAdminWa = localStorage.getItem('esurat_wa_admin') || ''; } catch (e) {}
          window.showModal('Terbitkan Tagihan',
            '<div class="form-grid">' +
            '  <div class="field"><label>Nama Pelanggan / Mitra</label><input id="tg-nm" class="input" placeholder="CV Maju Jaya"></div>' +
            '  <div class="field"><label>No. WA Pelanggan (08...)</label><input id="tg-hp" class="input" placeholder="081234567890"></div>' +
            '  <div class="field"><label>No. WA Admin (08...)</label><input id="tg-admin-hp" class="input" value="' + esc(savedAdminWa) + '" placeholder="0812xxxxxxxx"></div>' +
            '  <div class="field"><label>Nama Tagihan</label><input id="tg-ket" class="input" value="Biaya Layanan Arsip"></div>' +
            '  <div class="field"><label>Nominal (Rp)</label><input id="tg-nom" type="number" class="input" value="500000"></div>' +
            '  <div class="field"><label>Keterangan (Nomor Rekening)</label><input id="tg-rek" class="input" placeholder="Contoh: BNI 1234567890 a.n. PT UMKM"></div>' +
            '  <div class="field form-full"><label>Catatan / Note</label><textarea id="tg-note" class="input" rows="2" placeholder="Catatan tambahan yang diperlukan..."></textarea></div>' +
            '  <div class="field form-full"><label>Upload Berkas Tagihan / Invoice (PDF / Gambar, Otomatis Terkirim ke WA Pelanggan)</label><input id="tg-file" type="file" accept=".pdf,image/*,.doc,.docx,.xls,.xlsx" class="input"></div>' +
            '</div>' +
            '<div style="display:flex;justify-content:flex-end;margin-top:16px"><button class="btn btn-primary" id="tg-go">Terbitkan</button></div>'
          );
          document.getElementById('tg-go').onclick = async function () {
            try {
              var adminHp = document.getElementById('tg-admin-hp').value.trim();
              try { localStorage.setItem('esurat_wa_admin', adminHp); } catch (e) {}
              var fileEl = document.getElementById('tg-file').files[0];
              var fileUrl = '';
              if (fileEl) fileUrl = await window.uploadFileChunked(fileEl, 'FOLDER_BUKTI_BAYAR');
              await window.T('billing.genBatch', {
                SubjekNama: document.getElementById('tg-nm').value,
                SubjekHP: document.getElementById('tg-hp').value,
                AdminHP: adminHp,
                NamaTagihan: document.getElementById('tg-ket').value,
                JumlahAsal: document.getElementById('tg-nom').value,
                Keterangan: document.getElementById('tg-rek').value,
                Catatan: document.getElementById('tg-note').value,
                file_path: fileUrl
              });
              window.closeModal();
              window.toast('Tagihan terbit & notifikasi WA (+ berkas) dikirim ke pelanggan & admin!', 'ok');
              R.muatUlang(true);
            } catch (err) {
              window.toast('Gagal menerbitkan tagihan: ' + (err.message || err), 'err');
            }
          };
        });

        ctx.on('change', '#tgh-chk-all', function (e, el) {
          ctx.el.querySelectorAll('.tgh-chk').forEach(function (c) { c.checked = el.checked; });
        });

        ctx.on('click', '#tgh-bayar', function () {
          var ids = [];
          document.querySelectorAll('.tgh-chk:checked').forEach(function (c) { ids.push(c.value); });
          if (!ids.length) return window.toast('Centang minimal 1 tagihan Belum Bayar.', 'err');
          window.showModal('Pilih Opsi Pembayaran (' + ids.length + ' Tagihan)',
            '<div class="form-grid">' +
            '  <div class="field"><label>Metode Pembayaran</label><select id="pby-metode" class="input">' +
            '    <option>Transfer Bank BNI</option><option>Transfer Bank BRI</option><option>Transfer Bank Mandiri</option><option>Transfer Bank BCA</option><option>QRIS</option><option>Tunai / Cash</option>' +
            '  </select></div>' +
            '  <div class="field"><label>No. Referensi / Berita Transfer</label><input id="pby-ref" class="input" placeholder="Opsional"></div>' +
            '  <div class="field form-full"><label>Upload Bukti Pembayaran (Opsional)</label><input id="pby-file" type="file" accept=".pdf,image/*" class="input"></div>' +
            '</div><div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px"><button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-primary" id="pby-go">Ajukan Pembayaran</button></div>'
          );
          document.getElementById('pby-go').onclick = async function () {
            try {
              var f = document.getElementById('pby-file').files[0];
              var fUrl = f ? await window.uploadFileChunked(f, 'FOLDER_BUKTI_BAYAR') : '';
              await window.T('billing.submitProof', {
                tagihanIds: ids,
                Metode: document.getElementById('pby-metode').value,
                NoReferensi: document.getElementById('pby-ref').value || '-',
                BuktiID: fUrl
              });
              window.closeModal();
              window.toast('Bukti pembayaran diajukan ke antrean verifikasi!', 'ok');
              R.muatUlang(true);
            } catch (err) { window.toast('Gagal mengajukan pembayaran: ' + (err.message || err), 'err'); }
          };
        });

        ctx.on('click', '[data-ver-pay]', function (e, el) {
          window.T('billing.verifyPayment', { grupBayar: el.getAttribute('data-ver-pay'), terima: true }).then(function (r) {
            window.toast('Lunas! Kwitansi: ' + r.noKwitansi, 'ok'); R.muatUlang(true);
          });
        });
      });
    }
  });

  // 15. CRM & NOTIFIKASI WA (gas-notifikasi-wa-crm)
  R.daftar('crm-notif', {
    judul: 'CRM Kontak & Notifikasi WA (Fonnte)',
    muat: function () { return [['crm.list', {}], ['notif.antrian', {}]]; },
    render: function (ctx) {
      return Promise.all([window.Q('crm.list', {}), window.Q('notif.antrian', {})]).then(function (res) {
        if (ctx.basi()) return;
        var contacts = res[0], queue = res[1];
        ctx.el.innerHTML =
          '<div class="glass-card" style="margin-bottom:16px">' +
          '  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px">' +
          '    <h2 style="margin:0;font-size:1rem">CRM Kontak Terpadu</h2>' +
          '    <div style="display:flex;gap:8px">' +
          '      <button class="btn btn-secondary btn-sm" id="crm-blast">Blast WA Massal</button>' +
          '      <button class="btn btn-primary btn-sm" id="crm-add">+ Tambah Kontak</button>' +
          '    </div>' +
          '  </div>' +
          '  <div class="tbl-wrap"><table><thead><tr><th>Nama</th><th>No. WA</th><th>Segmen</th><th>Status WA</th><th>Opt-Out</th></tr></thead><tbody>' +
          contacts.map(function (c) {
            return '<tr><td><strong>' + esc(c.Nama) + '</strong></td><td style="font-family:monospace">' + esc(c.NoWA) + '</td><td>' + esc(c.Segmen) + '</td><td><span class="badge badge-ok">' + esc(c.StatusWA) + '</span></td><td>' + esc(c.OptOut) + '</td></tr>';
          }).join('') +
          '  </tbody></table></div>' +
          '</div>' +
          '<div class="glass-card">' +
          '  <h3 style="margin:0 0 12px;font-size:1rem">Antrean Notifikasi Non-Blocking (AntrianNotif)</h3>' +
          '  <div class="tbl-wrap"><table><thead><tr><th>Kanal</th><th>Penerima</th><th>Event</th><th>Status</th></tr></thead><tbody>' +
          queue.map(function (q) {
            return '<tr><td><span class="badge badge-info">' + esc(q.Kanal) + '</span></td><td>' + esc(q.NamaPenerima) + '</td><td>' + esc(q.Event) + '</td><td><span class="badge ' + (q.Status === 'Terkirim' ? 'badge-ok' : 'badge-warn') + '">' + esc(q.Status) + '</span></td></tr>';
          }).join('') +
          '  </tbody></table></div>' +
          '</div>';

        ctx.on('click', '#crm-add', function () {
          window.showModal('Tambah Kontak CRM',
            '<div class="form-grid">' +
            '  <div class="field"><label>Nama</label><input id="c-nm" class="input"></div>' +
            '  <div class="field"><label>No. WhatsApp (08...)</label><input id="c-wa" class="input"></div>' +
            '  <div class="field form-full"><label>Segmen</label><input id="c-seg" class="input" value="Mitra UMKM"></div>' +
            '</div><div style="display:flex;justify-content:flex-end;margin-top:16px"><button class="btn btn-primary" id="c-save">Simpan</button></div>'
          );
          document.getElementById('c-save').onclick = function () {
            window.T('crm.save', { Nama: document.getElementById('c-nm').value, NoWA: document.getElementById('c-wa').value, Segmen: document.getElementById('c-seg').value }).then(function () {
              window.closeModal(); window.toast('Kontak disimpan!', 'ok'); R.muatUlang(true);
            });
          };
        });

        ctx.on('click', '#crm-blast', function () {
          window.showModal('Blast WhatsApp Ber-Batch',
            '<div class="form-grid">' +
            '  <div class="field form-full"><label>Judul Kampanye</label><input id="bl-jd" class="input" value="Info Layanan e-SURAT BNI"></div>' +
            '  <div class="field form-full"><label>Pesan (Gunakan {nama} untuk personalisasi)</label><textarea id="bl-ps" class="input" rows="3">Halo {nama}, mohon periksa pembaruan dokumen pengadaan Anda.</textarea></div>' +
            '</div><div style="display:flex;justify-content:flex-end;margin-top:16px"><button class="btn btn-primary" id="bl-go">Masukkan ke Antrean Blast</button></div>'
          );
          document.getElementById('bl-go').onclick = function () {
            window.T('notif.blast', { Judul: document.getElementById('bl-jd').value, Pesan: document.getElementById('bl-ps').value }).then(function (r) {
              window.closeModal(); window.toast(r.queued + ' pesan masuk antrean background!', 'ok'); R.muatUlang(true);
            });
          };
        });
      });
    }
  });

  // 16. HISTORY LOG
  R.daftar('history-log', {
    judul: 'History Log (Audit Trail)',
    muat: function () { return [['history.list', {}]]; },
    render: function (ctx) {
      return window.Q('history.list', {}).then(function (rows) {
        if (ctx.basi()) return;
        ctx.el.innerHTML =
          '<div class="glass-card"><div class="tbl-wrap"><table><thead><tr><th>Waktu</th><th>Aksi</th><th>Tabel</th><th>Perubahan</th><th>User</th></tr></thead><tbody>' +
          rows.map(function (r) {
            return '<tr><td style="font-size:12px">' + esc(window.fmtTgl(r.timestamp)) + '</td><td><span class="badge badge-info">' + esc(r.action) + '</span></td><td>' + esc(r.sheet_affected) + '</td><td>' + esc(r.field_changed) + ': ' + esc(r.new_value) + '</td><td>' + esc(r.user_email) + '</td></tr>';
          }).join('') +
          '</tbody></table></div></div>';
      });
    }
  });

  // 17. USER MANAGEMENT
  R.daftar('user-management', {
    judul: 'User Management & RBAC',
    muat: function () { return [['users.list', {}]]; },
    render: function (ctx) {
      return window.Q('users.list', {}).then(function (rows) {
        if (ctx.basi()) return;
        ctx.el.innerHTML =
          '<div class="glass-card">' +
          '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">' +
          '    <h2 style="margin:0;font-size:1rem">Daftar Pengguna Terdaftar</h2>' +
          '    <button class="btn btn-primary" id="usr-add">' + window.svgIcon('plus') + ' Tambah Pengguna</button>' +
          '  </div>' +
          '  <div class="tbl-wrap"><table><thead><tr><th>Nama</th><th>Username (User)</th><th>Email</th><th>Role RBAC</th><th>Unit</th><th>Aktif</th><th>Aksi</th></tr></thead><tbody>' +
          rows.map(function (u) {
            return '<tr><td><strong>' + esc(u.nama) + '</strong></td><td style="font-family:monospace">' + esc(u.username || (u.email ? String(u.email).split('@')[0] : '-')) + '</td><td>' + esc(u.email || '-') + '</td><td><span class="badge badge-info">' + esc(u.role) + '</span></td><td>' + esc(u.unit) + '</td><td>' + esc(u.aktif) + '</td>' +
              '<td><div style="display:flex;gap:6px"><button class="btn btn-ghost btn-sm" data-eu="' + esc(u.id) + '" title="Edit">' + window.svgIcon('edit') + '</button><button class="btn btn-danger btn-sm" data-du="' + esc(u.id) + '" title="Hapus">' + window.svgIcon('trash') + '</button></div></td></tr>';
          }).join('') +
          '  </tbody></table></div>' +
          '</div>';

        function openU(u) {
          window.showModal(u.id ? 'Edit Pengguna' : 'Tambah Pengguna',
            '<div class="form-grid">' +
            '  <div class="field"><label>Nama Lengkap</label><input id="u-nm" class="input" value="' + esc(u.nama || '') + '"></div>' +
            '  <div class="field"><label>Username (User Login)</label><input id="u-unm" class="input" value="' + esc(u.username || '') + '" placeholder="contoh: admin_bni"></div>' +
            '  <div class="field"><label>Email Google (Opsional)</label><input id="u-em" class="input" value="' + esc(u.email || '') + '" placeholder="Opsional"></div>' +
            '  <div class="field"><label>Password ' + (u.id ? '(kosongkan jika tidak diubah)' : '') + '</label><input id="u-pwd" type="password" class="input" placeholder="••••••••"></div>' +
            '  <div class="field"><label>Role RBAC</label><select id="u-rl" class="input">' +
            ['Super Admin', 'Admin', 'Staf Administrasi', 'Staf Gudang'].map(function (rl) { return '<option ' + (u.role === rl ? 'selected' : '') + '>' + rl + '</option>'; }).join('') +
            '  </select></div>' +
            '  <div class="field"><label>Unit</label><input id="u-un" class="input" value="' + esc(u.unit || 'Pusat') + '"></div>' +
            '</div><div style="display:flex;justify-content:flex-end;margin-top:16px"><button class="btn btn-primary" id="u-save">Simpan</button></div>'
          );
          document.getElementById('u-save').onclick = function () {
            window.T('users.save', {
              id: u.id || '', nama: document.getElementById('u-nm').value,
              username: document.getElementById('u-unm').value,
              email: document.getElementById('u-em').value,
              password: document.getElementById('u-pwd').value,
              role: document.getElementById('u-rl').value, unit: document.getElementById('u-un').value, aktif: 'YA'
            }).then(function () { window.closeModal(); window.toast('User tersimpan!', 'ok'); R.muatUlang(true); });
          };
        }
        ctx.on('click', '#usr-add', function () { openU({}); });
        ctx.on('click', '[data-eu]', function (e, el) {
          var u = rows.find(function (x) { return x.id === el.getAttribute('data-eu'); });
          if (u) openU(u);
        });
        ctx.on('click', '[data-du]', function (e, el) {
          var id = el.getAttribute('data-du');
          window.T('users.delete', { id: id }).then(function () { window.toast('User dihapus & sesi dicabut', 'ok'); R.muatUlang(true); });
        });
      });
    }
  });

  // 18. SETTINGS + SCRIPT PROPERTIES RAHASIA + MIGRASI DATABASE
  R.daftar('settings', {
    judul: 'Settings, Rahasia & Migrasi Database',
    muat: function () { return [['settings.get', {}], ['rahasia.get', {}], ['de.pejabat.list', {}]]; },
    render: function (ctx) {
      return Promise.all([window.Q('settings.get', {}), window.Q('rahasia.get', {}), window.Q('de.pejabat.list', {})]).then(function (res) {
        if (ctx.basi()) return;
        var s = res[0], rah = res[1], pejabats = res[2] || [];
        ctx.el.innerHTML =
          '<div style="display:grid;gap:18px">' +
          '  <div class="glass-card">' +
          '    <h2 style="margin:0 0 14px;font-size:1.05rem">Profil Organisasi &amp; Kop Surat</h2>' +
          '    <div class="form-grid">' +
          '      <div class="field"><label>Nama Organisasi / Perusahaan</label><input id="st-org" class="input" value="' + esc(s.org_name || '') + '"></div>' +
          '      <div class="field"><label>Kode Surat (Contoh: UMKM-BNI)</label><input id="st-kd" class="input" value="' + esc(s.org_code || '') + '"></div>' +
          '      <div class="field form-full"><label>Alamat Lengkap</label><input id="st-alm" class="input" value="' + esc(s.org_address || '') + '"></div>' +
          '      <div class="field form-full"><label>No. Telepon Perusahaan</label><input id="st-phone" class="input" value="' + esc(s.org_phone || '') + '" placeholder="(021) 5728888"></div>' +
          '      <div class="field form-full"><label>Logo Perusahaan (Otomatis Tampil di Semua Berkas Cetak / Kop Surat)</label>' +
          '        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">' +
          (s.org_logo ? '<img src="' + esc(s.org_logo) + '" alt="Logo Perusahaan" style="height:56px;max-width:120px;object-fit:contain;background:#fff;padding:4px;border-radius:8px;border:1px solid var(--border)">' : '') +
          '          <input id="st-logo-file" type="file" accept="image/*" class="input" style="flex:1;min-width:220px">' +
          '        </div>' +
          '      </div>' +
          '    </div>' +
          '    <div style="margin-top:14px;display:flex;gap:8px">' +
          '      <button class="btn btn-primary" id="st-save">Simpan Pengaturan</button>' +
          '      <button class="btn btn-ghost" id="st-clear-cache">Bersihkan Cache Server</button>' +
          '    </div>' +
          '  </div>' +
          '  <div class="glass-card">' +
          '    <h2 style="margin:0 0 6px;font-size:1.05rem">Penyimpanan Email &amp; Google Drive</h2>' +
          '    <p style="margin:0 0 14px;font-size:13px;color:var(--text-muted)">Atur akun email notifikasi &amp; ID folder Google Drive tempat menyimpan seluruh berkas upload dan ekspor.</p>' +
          '    <div class="form-grid">' +
          '      <div class="field form-full"><label>Email Penyimpanan / Notifikasi</label><input id="st-notif-email" type="email" class="input" value="' + esc(s.notif_email_account || '') + '" placeholder="admin@perusahaan.com"></div>' +
          '      <div class="field form-full"><label>ID Folder Root Google Drive</label><input id="st-drive-id" class="input" value="' + esc(s.root_folder_id || '') + '" placeholder="Tempel ID atau URL folder Root Google Drive"></div>' +
          '      <div class="field"><label>ID Folder Uploads</label><input id="st-uploads-id" class="input" value="' + esc(s.uploads_folder_id || '') + '" placeholder="ID folder Uploads"></div>' +
          '      <div class="field"><label>ID Folder Exports</label><input id="st-exports-id" class="input" value="' + esc(s.exports_folder_id || '') + '" placeholder="ID folder Exports"></div>' +
          '    </div>' +
          '    <p style="margin:12px 0 14px;font-size:12.5px;color:var(--text-muted)">Database Sheets ID: <span style="font-family:monospace;color:var(--text)">' + esc(s.spreadsheet_id || '-') + '</span></p>' +
          '    <button class="btn btn-primary" id="st-save-storage">Simpan Pengaturan Penyimpanan</button>' +
          '  </div>' +
          '  <div class="glass-card">' +
          '    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px">' +
          '      <div><h2 style="margin:0;font-size:1.05rem">Pejabat Penanda Tangan</h2><p style="margin:2px 0 0;font-size:12.5px;color:var(--text-muted)">Daftar pejabat berwenang untuk otorisasi tanda tangan &amp; PIN 6 digit Doc Engine.</p></div>' +
          '      <button class="btn btn-primary btn-sm" id="pjb-add">' + window.svgIcon('plus') + ' Tambah Pejabat</button>' +
          '    </div>' +
          '    <div class="tbl-wrap"><table><thead><tr><th>Nama &amp; Gelar</th><th>NIP</th><th>Jabatan</th><th>Email</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
          (pejabats.map(function (p) {
            return '<tr><td><strong>' + esc(p.nama) + '</strong> ' + esc(p.gelar || '') + '</td><td style="font-family:monospace">' + esc(p.nip || '-') + '</td><td>' + esc(p.jabatan) + '</td><td>' + esc(p.email) + '</td><td><span class="badge badge-ok">' + esc(p.aktif || 'YA') + '</span></td>' +
              '<td><div style="display:flex;gap:6px">' +
              '<button class="btn btn-secondary btn-sm" data-vpj="' + esc(p.id) + '" title="Lihat Detail">' + window.svgIcon('eye') + '</button>' +
              '<button class="btn btn-ghost btn-sm" data-epj="' + esc(p.id) + '" title="Edit">' + window.svgIcon('edit') + '</button>' +
              '<button class="btn btn-danger btn-sm" data-dpj="' + esc(p.id) + '" title="Hapus">' + window.svgIcon('trash') + '</button>' +
              '</div></td></tr>';
          }).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">Belum ada pejabat terdaftar.</td></tr>') +
          '    </tbody></table></div>' +
          '  </div>' +
          '  <div class="glass-card">' +
          '    <h2 style="margin:0 0 8px;font-size:1.05rem">Rahasia Script Properties (Masking Aman)</h2>' +
          '    <p style="margin:0 0 14px;font-size:13px;color:var(--text-muted)">Token disimpan terenkripsi di Google Script Properties, tidak pernah dikirim utuh ke browser.</p>' +
          '    <div class="form-grid">' +
          '      <div class="field"><label>FONNTE_TOKEN (' + (rah.FONNTE_TOKEN && rah.FONNTE_TOKEN.ada ? esc(rah.FONNTE_TOKEN.samar) : 'Belum diatur') + ')</label><input id="rh-fonnte" type="password" class="input" placeholder="Masukkan token baru..."></div>' +
          '      <div class="field"><label>GOOGLE_CLIENT_ID (' + (rah.GOOGLE_CLIENT_ID && rah.GOOGLE_CLIENT_ID.ada ? esc(rah.GOOGLE_CLIENT_ID.samar) : 'Belum diatur') + ')</label><input id="rh-gci" class="input" placeholder="xxx.apps.googleusercontent.com"></div>' +
          '    </div>' +
          '    <button class="btn btn-secondary" id="rh-save" style="margin-top:12px">Simpan Rahasia ke Script Properties</button>' +
          '  </div>' +
          '  <div class="glass-card">' +
          '    <h2 style="margin:0 0 8px;font-size:1.05rem">Migrasi Database Antar-Spreadsheet (gas-migrasi-database)</h2>' +
          '    <p style="margin:0 0 14px;font-size:13px;color:var(--text-muted)">Spreadsheet sumber hanya dibaca (Read-Only), pencocokan berbasis header & upsert idempoten.</p>' +
          '    <div class="form-grid">' +
          '      <div class="field"><label>ID / URL Spreadsheet Lama</label><input id="mg-id" class="input" placeholder="https://docs.google.com/spreadsheets/d/..."></div>' +
          '      <div class="field"><label>Nama Sheet</label><select id="mg-sh" class="input"><option>SuratMasuk</option><option>SuratKeluar</option><option>Users</option><option>KontrakMasuk</option></select></div>' +
          '    </div>' +
          '    <div style="display:flex;gap:8px;margin-top:12px">' +
          '      <button class="btn btn-ghost" id="mg-dry">1. Dry-Run (Pindai Simulasi)</button>' +
          '      <button class="btn btn-primary" id="mg-run">2. Jalankan Migrasi Nyata</button>' +
          '    </div>' +
          '    <div id="mg-out" style="margin-top:10px;font-size:13px"></div>' +
          '  </div>' +
          '  <div class="glass-card" style="border-color:rgba(239,68,68,0.4)">' +
          '    <h2 style="margin:0 0 8px;font-size:1.05rem;color:var(--error-strong)">Reset Aplikasi &amp; Hapus Data Per Modul (Khusus Super Admin)</h2>' +
          '    <p style="margin:0 0 14px;font-size:13px;color:var(--text-muted)">Gunakan untuk membersihkan data per modul sesuai menu sidebar, atau mereset seluruh data aplikasi (semua terhapus kecuali Settings dan User Management).</p>' +
          '    <div class="form-grid">' +
          '      <div class="field"><label>Pilih Modul yang Akan Dihapus Datanya</label><select id="rst-mod" class="input">' +
          ['Surat Masuk', 'Surat Keluar', 'Surat Jalan', 'Tracking Barang', 'Kontrak Keluar', 'Kontrak Masuk', 'E-Faktur', 'Arsip Penting', 'Archive Search', 'Verifikasi QR', 'Tagihan & Pembayaran', 'CRM & Notifikasi WA', 'History Log'].map(function (m) {
            return '<option>' + m + '</option>';
          }).join('') +
          '      </select></div>' +
          '      <div class="field" style="display:flex;align-items:flex-end"><button class="btn btn-danger" id="rst-mod-btn" style="width:100%">Hapus Data Modul Terpilih</button></div>' +
          '    </div>' +
          '    <hr style="border:0;border-top:1px solid var(--border);margin:16px 0">' +
          '    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px">' +
          '      <span style="font-size:13px;color:var(--text-muted)">Hapus seluruh data kecuali Settings dan User Management:</span>' +
          '      <button class="btn btn-danger" id="rst-all-btn">Reset Aplikasi</button>' +
          '    </div>' +
          '  </div>' +
          '</div>';

        ctx.on('click', '#st-save', async function () {
          try {
            var logoFile = document.getElementById('st-logo-file').files[0];
            var logoUrl = s.org_logo || '';
            if (logoFile) logoUrl = await window.uploadFileChunked(logoFile, 'FOLDER_ARSIP_PENTING', true);
            var saved = await window.T('settings.save', {
              org_name: document.getElementById('st-org').value, org_code: document.getElementById('st-kd').value,
              org_address: document.getElementById('st-alm').value, org_phone: document.getElementById('st-phone').value,
              org_logo: logoUrl
            });
            if (window.Sesi.boot && window.Sesi.boot.branding) {
              Object.assign(window.Sesi.boot.branding, {
                orgName: saved.org_name, orgCode: saved.org_code, orgAddress: saved.org_address,
                orgPhone: saved.org_phone, orgLogo: saved.org_logo || logoUrl
              });
              window.Sesi.simpanBoot(window.Sesi.boot);
            }
            window.toast('Pengaturan & logo perusahaan disimpan!', 'ok'); R.muatUlang(true);
          } catch (err) { window.toast('Gagal menyimpan: ' + (err.message || err), 'err'); }
        });
        ctx.on('click', '#st-save-storage', async function () {
          try {
            var saved = await window.T('settings.save', {
              notif_email_account: document.getElementById('st-notif-email').value,
              root_folder_id: document.getElementById('st-drive-id').value,
              uploads_folder_id: document.getElementById('st-uploads-id').value,
              exports_folder_id: document.getElementById('st-exports-id').value
            });
            if (window.Sesi.boot && window.Sesi.boot.branding) {
              window.Sesi.boot.branding.orgEmail = saved.notif_email_account;
              window.Sesi.simpanBoot(window.Sesi.boot);
            }
            window.toast('Pengaturan penyimpanan Email & Google Drive disimpan!', 'ok'); R.muatUlang(true);
          } catch (err) { window.toast('Gagal menyimpan penyimpanan: ' + (err.message || err), 'err'); }
        });
        function openPejabatForm(p) {
          p = p || {};
          window.showModal(p.id ? 'Edit Pejabat Penanda Tangan' : 'Tambah Pejabat Penanda Tangan',
            '<div class="form-grid">' +
            '  <div class="field"><label>Nama Pejabat</label><input id="pj-nm" type="text" autocomplete="off" data-lpignore="true" class="input" value="' + esc(p.nama || '') + '" placeholder="Hendra Kusuma"></div>' +
            '  <div class="field"><label>Gelar</label><input id="pj-gl" type="text" autocomplete="off" class="input" value="' + esc(p.gelar || '') + '" placeholder="S.E., M.M."></div>' +
            '  <div class="field"><label>NIP / NIK</label><input id="pj-nip" type="text" autocomplete="off" class="input" value="' + esc(p.nip || '') + '" placeholder="198204152010011001"></div>' +
            '  <div class="field"><label>Jabatan</label><input id="pj-jb" type="text" autocomplete="off" class="input" value="' + esc(p.jabatan || '') + '" placeholder="Direktur Operasional"></div>' +
            '  <div class="field"><label>Email Google (Opsional)</label><input id="pj-em" type="email" autocomplete="off" data-lpignore="true" class="input" value="' + esc(p.email || '') + '" placeholder="pejabat@umkm-bni.id"></div>' +
            '  <div class="field"><label>PIN Otorisasi ' + (p.id ? '(kosongkan jika tetap)' : '(6 Digit)') + '</label><input id="pj-pin" type="password" autocomplete="new-password" data-lpignore="true" maxlength="6" class="input" placeholder="123456"></div>' +
            '  <div class="field"><label>Upload Tanda Tangan Digital (PNG/JPG)</label><input id="pj-ttd-file" type="file" accept="image/*" class="input"></div>' +
            '  <div class="field"><label>Upload Barcode Tanda Tangan (PNG/JPG)</label><input id="pj-bar-file" type="file" accept="image/*" class="input"></div>' +
            '</div><div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px"><button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-primary" id="pj-save">Simpan Pejabat</button></div>'
          );
          setTimeout(function () { var nmEl = document.getElementById('pj-nm'); if (nmEl) nmEl.focus(); }, 30);
          document.getElementById('pj-save').onclick = async function () {
            try {
              var ttdF = document.getElementById('pj-ttd-file').files[0];
              var barF = document.getElementById('pj-bar-file').files[0];
              var ttdUrl = p.ttd_url || '';
              var barUrl = p.barcode_url || '';
              if (ttdF) ttdUrl = await window.uploadFileChunked(ttdF, 'FOLDER_ARSIP_PENTING');
              if (barF) barUrl = await window.uploadFileChunked(barF, 'FOLDER_ARSIP_PENTING');
              await window.T('de.pejabat.save', {
                id: p.id || '', nama: document.getElementById('pj-nm').value, gelar: document.getElementById('pj-gl').value,
                nip: document.getElementById('pj-nip').value, jabatan: document.getElementById('pj-jb').value,
                email: document.getElementById('pj-em').value, pin: document.getElementById('pj-pin').value,
                ttd_url: ttdUrl, barcode_url: barUrl
              });
              window.closeModal(); window.toast('Pejabat penanda tangan tersimpan!', 'ok'); R.muatUlang(true);
            } catch (err) {
              window.toast('Gagal menyimpan: ' + (err.message || err), 'err');
            }
          };
        }
        ctx.on('click', '#pjb-add', function () { openPejabatForm({}); });
        ctx.on('click', '[data-epj]', function (e, el) {
          var p = pejabats.find(function (x) { return x.id === el.getAttribute('data-epj'); });
          if (p) openPejabatForm(p);
        });
        ctx.on('click', '[data-vpj]', function (e, el) {
          var p = pejabats.find(function (x) { return x.id === el.getAttribute('data-vpj'); });
          if (!p) return;
          window.showModal('Detail Pejabat: ' + p.nama,
            '<div style="display:grid;gap:10px;font-size:13.5px">' +
            '  <div><span style="color:var(--text-muted)">Nama &amp; Gelar:</span><br><strong>' + esc(p.nama) + ' ' + esc(p.gelar || '') + '</strong></div>' +
            '  <div><span style="color:var(--text-muted)">NIP &amp; Jabatan:</span><br>' + esc(p.nip || '-') + ' · <strong>' + esc(p.jabatan) + '</strong></div>' +
            '  <div><span style="color:var(--text-muted)">Email Google:</span><br>' + esc(p.email) + '</div>' +
            (p.ttd_url ? '  <div><span style="color:var(--text-muted)">Tanda Tangan Digital:</span><br><a class="btn btn-ghost btn-sm" href="' + esc(p.ttd_url) + '" target="_blank" rel="noopener">Lihat Berkas TTD &rarr;</a></div>' : '') +
            (p.barcode_url ? '  <div><span style="color:var(--text-muted)">Barcode Tanda Tangan:</span><br><a class="btn btn-ghost btn-sm" href="' + esc(p.barcode_url) + '" target="_blank" rel="noopener">Lihat Berkas Barcode &rarr;</a></div>' : '') +
            '</div>'
          );
        });
        ctx.on('click', '[data-dpj]', function (e, el) {
          var id = el.getAttribute('data-dpj');
          window.showModal('Konfirmasi Hapus Pejabat',
            '<p style="margin:0 0 18px;color:var(--text-muted)">Apakah Anda yakin ingin menghapus pejabat <strong>' + esc(id) + '</strong>?</p>' +
            '<div style="display:flex;justify-content:flex-end;gap:10px"><button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-danger" id="cf-dpj">Ya, Hapus</button></div>'
          );
          document.getElementById('cf-dpj').onclick = function () {
            window.closeModal();
            window.T('de.pejabat.delete', { id: id }).then(function () { window.toast('Pejabat dihapus!', 'ok'); R.muatUlang(true); });
          };
        });
        ctx.on('click', '#st-clear-cache', function () {
          window.T('cache.clear', {}).then(function () { window.toast('Cache server dibersihkan!', 'ok'); });
        });
        ctx.on('click', '#rh-save', function () {
          var ft = document.getElementById('rh-fonnte').value;
          var gc = document.getElementById('rh-gci').value;
          var ps = [];
          if (ft) ps.push(window.T('rahasia.simpan', { kunci: 'FONNTE_TOKEN', nilai: ft }));
          if (gc) ps.push(window.T('rahasia.simpan', { kunci: 'GOOGLE_CLIENT_ID', nilai: gc }));
          Promise.all(ps).then(function () { window.toast('Rahasia aman tersimpan di Script Properties!', 'ok'); R.muatUlang(true); });
        });
        function runMig(dry) {
          window.T('migrasi.jalankan', {
            sourceId: document.getElementById('mg-id').value,
            sheetName: document.getElementById('mg-sh').value, dryRun: dry
          }).then(function (r) {
            document.getElementById('mg-out').innerHTML = '<div class="badge badge-ok">' + (dry ? '[SIMULASI DRY-RUN]' : '[MIGRASI SELESAI]') + ' Sumber: ' + r.totalSumber + ' | Masuk: ' + r.inserted + ' | Dilewati: ' + r.skipped + '</div>';
          });
        }
        ctx.on('click', '#mg-dry', function () { runMig(true); });
        ctx.on('click', '#mg-run', function () { runMig(false); });
        ctx.on('click', '#rst-mod-btn', function () {
          var mod = document.getElementById('rst-mod').value;
          window.showModal('Konfirmasi Hapus Data Modul',
            '<p style="margin:0 0 18px;color:var(--text-muted)">Seluruh data pada modul <strong>' + esc(mod) + '</strong> akan dikosongkan permanen. Lanjutkan?</p>' +
            '<div style="display:flex;justify-content:flex-end;gap:10px"><button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-danger" id="cf-rst-mod">Ya, Hapus Data</button></div>'
          );
          document.getElementById('cf-rst-mod').onclick = function () {
            window.closeModal();
            window.T('system.clearModule', { moduleName: mod }).then(function () {
              window.Data.hapusSemua();
              window.toast('Data modul ' + mod + ' berhasil dikosongkan!', 'ok');
              R.muatUlang(true);
            }).catch(function (err) { window.toast(err.message, 'err'); });
          };
        });
        ctx.on('click', '#rst-all-btn', function () {
          window.showModal('Konfirmasi Reset Aplikasi',
            '<p style="margin:0 0 18px;color:var(--text-muted)"><strong>PERHATIAN:</strong> Seluruh data aplikasi akan dihapus dan counter nomor kembali ke 0, kecuali <strong>Settings</strong> dan <strong>User Management</strong>.</p>' +
            '<div style="display:flex;justify-content:flex-end;gap:10px"><button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-danger" id="cf-rst-all">Ya, Reset Aplikasi</button></div>'
          );
          document.getElementById('cf-rst-all').onclick = function () {
            window.closeModal();
            window.T('system.resetAll', {}).then(function () {
              window.Data.hapusSemua();
              window.toast('Aplikasi berhasil direset!', 'ok');
              R.buka('dashboard');
            }).catch(function (err) { window.toast(err.message, 'err'); });
          };
        });
      });
    }
  });

  // 19. HAK AKSES ROLE (gas-hak-akses-role)
  R.daftar('hak-akses', {
    judul: 'Manajemen Hak Akses Role',
    muat: function () { return [['akses.get', {}]]; },
    render: function (ctx) {
      return window.Q('akses.get', {}).then(function (data) {
        if (ctx.basi()) return;
        var fitur = data.fitur || [];
        var subjek = data.subjek || [];
        var atur = JSON.parse(JSON.stringify(data.atur || {}));
        var selId = ctx.state.subId || (subjek[0] && subjek[0].id) || 'Admin';

        function drawAkses() {
          var sub = subjek.find(function (s) { return s.id === selId; }) || subjek[0];
          if (!sub) return;
          var customOn = !!atur[sub.id];
          var curMap = atur[sub.id] || sub.bawaan || {};

          ctx.el.innerHTML =
            '<div style="display:grid;gap:18px">' +
            '  <div class="glass-card">' +
            '    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px">' +
            '      <div><h2 style="margin:0;font-size:1.05rem">Pengaturan Hak Akses per Role</h2><p style="margin:3px 0 0;font-size:12.5px;color:var(--text-muted)">Centang Lihat / Ubah per fitur untuk setiap role. Super Admin bersifat kebal dan selalu memiliki akses penuh.</p></div>' +
            '      <div style="display:flex;gap:8px;flex-wrap:wrap">' +
            subjek.map(function (s) {
              return '<button class="btn btn-sm ' + (s.id === sub.id ? 'btn-primary' : 'btn-ghost') + '" data-ak-sub="' + esc(s.id) + '">' + esc(s.nama) + ' (' + s.anggota + ')' + (atur[s.id] ? ' *' : '') + '</button>';
            }).join('') +
            '      </div>' +
            '    </div>' +
            '    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;padding:12px 14px;border-radius:10px;border:1px solid var(--border);background:var(--surface-low);margin-bottom:14px">' +
            '      <label style="display:flex;align-items:center;gap:8px;cursor:pointer;margin:0"><input type="checkbox" id="ak-custom" ' + (customOn ? 'checked' : '') + '> <span><strong>Diatur khusus</strong> untuk role <strong>' + esc(sub.nama) + '</strong> (jika mati, memakai hak bawaan peran)</span></label>' +
            '      <div style="display:flex;gap:6px;flex-wrap:wrap">' +
            '        <button class="btn btn-ghost btn-sm" data-ak-pre="baca" ' + (!customOn ? 'disabled' : '') + '>Semua Lihat Saja</button>' +
            '        <button class="btn btn-ghost btn-sm" data-ak-pre="crud" ' + (!customOn ? 'disabled' : '') + '>Semua Lihat &amp; Ubah</button>' +
            '        <button class="btn btn-ghost btn-sm" data-ak-pre="tidak" ' + (!customOn ? 'disabled' : '') + '>Kosongkan</button>' +
            '        <button class="btn btn-ghost btn-sm" data-ak-pre="bawaan" ' + (!customOn ? 'disabled' : '') + '>Isi Bawaan</button>' +
            '      </div>' +
            '    </div>' +
            '    <div class="tbl-wrap"><table><thead><tr><th>Fitur / Menu</th><th style="text-align:center;width:90px">Lihat</th><th style="text-align:center;width:90px">Ubah</th><th style="width:140px">Hasil</th></tr></thead><tbody>' +
            fitur.map(function (f) {
              var lv = curMap[f.id] || 'tidak';
              var canView = lv === 'baca' || lv === 'crud';
              var canEdit = lv === 'crud';
              var resBadge = lv === 'crud' ? '<span class="badge badge-ok">Lihat &amp; Ubah</span>' : lv === 'baca' ? '<span class="badge badge-info">Lihat Saja</span>' : '<span class="badge badge-err">Tidak Ada</span>';
              return '<tr><td><strong>' + esc(f.label) + '</strong><div style="font-size:11px;color:var(--text-muted)">Bawaan: ' + esc(sub.bawaan[f.id] || 'tidak') + '</div></td>' +
                '<td style="text-align:center"><input type="checkbox" class="ak-v" data-fid="' + esc(f.id) + '" ' + (canView ? 'checked' : '') + ' ' + (!customOn ? 'disabled' : '') + '></td>' +
                '<td style="text-align:center">' + (f.ubah ? '<input type="checkbox" class="ak-e" data-fid="' + esc(f.id) + '" ' + (canEdit ? 'checked' : '') + ' ' + (!customOn ? 'disabled' : '') + '>' : '&mdash;') + '</td>' +
                '<td>' + resBadge + '</td></tr>';
            }).join('') +
            '    </tbody></table></div>' +
            '    <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px">' +
            '      <button class="btn btn-primary" id="ak-save">Simpan Hak Akses</button>' +
            '    </div>' +
            '  </div>' +
            '  <div class="glass-card">' +
            '    <h3 style="margin:0 0 12px;font-size:1rem">Ringkasan Semua Role</h3>' +
            '    <div class="tbl-wrap"><table><thead><tr><th>Fitur</th>' + subjek.map(function (s) { return '<th style="text-align:center">' + esc(s.nama) + '</th>'; }).join('') + '</tr></thead><tbody>' +
            fitur.map(function (f) {
              return '<tr><td>' + esc(f.label) + '</td>' + subjek.map(function (s) {
                var m = atur[s.id] || s.bawaan || {};
                var lv = m[f.id] || 'tidak';
                var ico = lv === 'crud' ? 'Lihat &amp; Ubah' : lv === 'baca' ? 'Lihat' : '-';
                return '<td style="text-align:center;font-size:12px">' + ico + '</td>';
              }).join('') + '</tr>';
            }).join('') +
            '    </tbody></table></div>' +
            '  </div>' +
            '</div>';
        }
        drawAkses();

        ctx.on('click', '[data-ak-sub]', function (e, el) {
          selId = el.getAttribute('data-ak-sub');
          ctx.state.subId = selId;
          drawAkses();
        });
        ctx.on('change', '#ak-custom', function (e, el) {
          var sub = subjek.find(function (s) { return s.id === selId; });
          if (!sub) return;
          if (el.checked) atur[sub.id] = Object.assign({}, sub.bawaan || {});
          else atur[sub.id] = null;
          drawAkses();
        });
        ctx.on('click', '[data-ak-pre]', function (e, el) {
          var pre = el.getAttribute('data-ak-pre');
          var sub = subjek.find(function (s) { return s.id === selId; });
          if (!sub || !atur[sub.id]) return;
          fitur.forEach(function (f) {
            if (pre === 'bawaan') atur[sub.id][f.id] = sub.bawaan[f.id] || 'tidak';
            else if (pre === 'crud') atur[sub.id][f.id] = f.ubah ? 'crud' : 'baca';
            else atur[sub.id][f.id] = pre;
          });
          drawAkses();
        });
        ctx.on('change', '.ak-v', function (e, el) {
          var fid = el.getAttribute('data-fid');
          if (!atur[selId]) return;
          atur[selId][fid] = el.checked ? 'baca' : 'tidak';
          drawAkses();
        });
        ctx.on('change', '.ak-e', function (e, el) {
          var fid = el.getAttribute('data-fid');
          if (!atur[selId]) return;
          atur[selId][fid] = el.checked ? 'crud' : 'baca';
          drawAkses();
        });
        ctx.on('click', '#ak-save', function () {
          window.T('akses.simpan', { atur: atur }).then(function () {
            window.toast('Hak akses role berhasil disimpan!', 'ok');
            R.muatUlang(true);
          }).catch(function (err) { window.toast(err.message || err, 'err'); });
        });
      });
    }
  });
})();
