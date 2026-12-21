/**
 * studio.js — Halaman Studio Dokumen Massal (gas-studio-dokumen)
 * Editor kanvas (seret & ubah ukuran), upload PNG Canva/Corel, & Panel Rentang + Lanjutkan.
 */
(function () {
  var R = window.Router;
  var esc = window.esc;

  var JENIS_LIST = [
    ['SURAT_KELUAR', 'Surat Keluar & Nota'],
    ['SURAT_JALAN', 'Surat Jalan'],
    ['TAGIHAN', 'Tagihan'],
    ['LABEL', 'Label Alamat (3x8 A4)']
  ];

  R.daftar('studio-dokumen', {
    judul: 'Studio Dokumen Massal',
    muat: function () { return [['doc.studioData', { jenis: 'SURAT_KELUAR' }]]; },
    render: function (ctx) {
      var jenis = ctx.state.jenis || 'SURAT_KELUAR';
      return window.Q('doc.studioData', { jenis: jenis }).then(async function (res) {
        if (ctx.basi()) return;
        var rows = (res && res.rows) || [];
        var templates = (res && res.templates) || [];
        var orgVars = { orgName: (res && res.orgName) || 'PT UMKM BNI SEJAHTERA', orgAddress: (res && res.orgAddress) || '' };
        var selTplRec = templates.find(function (t) { return t.TemplateID === ctx.state.tplId; }) || (res && res.templateAktif) || null;
        var tpl = await window.DocGen.siapkan(jenis, selTplRec);
        if (ctx.basi()) return;

        var sampleIdx = Math.min(Number(ctx.state.sampleIdx || 0), Math.max(0, rows.length - 1));
        var selectedIdx = ctx.state.selectedField != null ? ctx.state.selectedField : 0;
        var batchDef = jenis === 'LABEL' ? 24 : 50;
        var progKey = 'genr:' + jenis;
        function bacaProg() {
          try { return JSON.parse(localStorage.getItem(progKey) || 'null'); } catch (e) { return null; }
        }
        function simpanProg(p) {
          try { localStorage.setItem(progKey, JSON.stringify(p)); } catch (e) {}
        }

        ctx.el.innerHTML =
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px">' +
          '  <div><h1 style="margin:0;font-size:24px;font-weight:700">Studio Dokumen Massal</h1><p style="margin:3px 0 0;font-size:13px;color:var(--text-muted)">Desain PNG Canva/Corel + data otomatis jadi PDF massal di browser, generate per rentang.</p></div>' +
          '  <div style="display:flex;flex-wrap:wrap;gap:8px">' +
          JENIS_LIST.map(function (j) {
            return '<button class="btn btn-sm ' + (j[0] === jenis ? 'btn-primary' : 'btn-ghost') + '" data-st-j="' + j[0] + '">' + esc(j[1]) + '</button>';
          }).join('') +
          '  </div>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:250px 1fr 260px;gap:14px;align-items:start">' +
          '  <div class="glass-card" style="padding:14px;display:grid;gap:12px">' +
          '    <div style="display:flex;justify-content:space-between;align-items:center"><strong style="font-size:13.5px">Template (' + esc(jenis) + ')</strong><label class="btn btn-primary btn-sm" style="cursor:pointer;margin:0">+ PNG Baru<input id="st-png-in" type="file" accept="image/png,image/jpeg" style="display:none"></label></div>' +
          '    <div style="display:grid;gap:6px" id="st-tpl-list">' +
          '      <button class="btn btn-sm ' + (!selTplRec ? 'btn-secondary' : 'btn-ghost') + '" data-st-tpl="">Desain Bawaan</button>' +
          templates.map(function (t) {
            var on = selTplRec && selTplRec.TemplateID === t.TemplateID;
            return '<div style="display:flex;gap:4px;align-items:center"><button class="btn btn-sm ' + (on ? 'btn-secondary' : 'btn-ghost') + '" style="flex:1;justify-content:flex-start" data-st-tpl="' + esc(t.TemplateID) + '">' + esc(t.Nama) + (t.Aktif === 'YA' ? ' ★' : '') + '</button><button class="btn btn-danger btn-sm" data-st-del-tpl="' + esc(t.TemplateID) + '" title="Hapus">&times;</button></div>';
          }).join('') +
          '    </div>' +
          '    <hr style="border:0;border-top:1px solid var(--border);margin:2px 0">' +
          '    <div style="font-size:12px;font-weight:700;color:var(--text-muted)">Tambah Kolom Data</div>' +
          '    <div style="display:flex;flex-wrap:wrap;gap:6px">' +
          (window.DocGen.KUNCI[jenis] || []).map(function (k) {
            return '<button class="btn btn-ghost btn-sm" data-st-addk="' + esc(k[0]) + '" style="font-size:11.5px;padding:4px 8px;min-height:28px">+ ' + esc(k[1]) + '</button>';
          }).join('') +
          '      <button class="btn btn-ghost btn-sm" data-st-addk="static" style="font-size:11.5px;padding:4px 8px;min-height:28px">+ Teks Bebas</button>' +
          '    </div>' +
          '  </div>' +
          '  <div class="glass-card" style="padding:14px;display:grid;gap:12px">' +
          '    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">' +
          '      <div style="display:flex;align-items:center;gap:6px"><button class="btn btn-ghost btn-sm" id="st-prev">&lsaquo;</button><span id="st-samp-lbl" style="font-size:12.5px;font-weight:600">Data 1 / ' + rows.length + '</span><button class="btn btn-ghost btn-sm" id="st-next">&rsaquo;</button></div>' +
          '      <div style="display:flex;gap:6px;flex-wrap:wrap">' +
          '        <button class="btn btn-ghost btn-sm" id="st-reset-lay">Tata Letak Bawaan</button>' +
          (selTplRec ? '<button class="btn btn-secondary btn-sm" id="st-set-akt">Jadikan Aktif</button>' : '') +
          '        <button class="btn btn-primary btn-sm" id="st-save-tpl">Simpan Template</button>' +
          '      </div>' +
          '    </div>' +
          '    <div style="position:relative;width:100%;max-width:540px;margin:0 auto;user-select:none" id="st-cv-wrap">' +
          '      <canvas id="st-cv" style="width:100%;height:auto;display:block;border-radius:6px;box-shadow:0 8px 24px rgba(0,0,0,0.35)"></canvas>' +
          '      <div id="st-overlay" style="position:absolute;inset:0"></div>' +
          '    </div>' +
          '  </div>' +
          '  <div class="glass-card" style="padding:14px;display:grid;gap:10px" id="st-props">' +
          '    <strong style="font-size:13.5px">Properti Kolom</strong>' +
          '    <div id="st-prop-body" style="display:grid;gap:8px;font-size:12.5px"></div>' +
          '  </div>' +
          '</div>' +
          '<div class="glass-card" style="margin-top:16px;padding:16px">' +
          '  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">' +
          '    <strong style="font-size:15px">Generate PDF Massal per Rentang</strong>' +
          '    <span style="font-size:12px;color:var(--text-muted)">' + rows.length + ' data tersedia' + (jenis === 'LABEL' ? ' &bull; 24 per lembar A4' : '') + '</span>' +
          '  </div>' +
          '  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;align-items:end;margin-bottom:12px">' +
          '    <div class="field"><label>Dari No.</label><input id="rg-dari" type="number" min="1" class="input" value="1"></div>' +
          '    <div class="field"><label>Sampai No.</label><input id="rg-sampai" type="number" min="1" class="input" value="' + Math.min(rows.length || 1, batchDef) + '"></div>' +
          '    <div class="field"><label>Per Batch</label><input id="rg-batch" type="number" min="1" class="input" value="' + batchDef + '"></div>' +
          (jenis === 'LABEL' ? '<div class="field"><label>Geser X / Y (mm)</label><div style="display:flex;gap:6px"><input id="rg-ox" type="number" class="input" value="0" placeholder="X"><input id="rg-oy" type="number" class="input" value="0" placeholder="Y"></div></div>' : '') +
          '  </div>' +
          '  <div id="rg-info" style="font-size:12.5px;color:var(--text-muted);margin-bottom:10px"></div>' +
          '  <div style="height:8px;background:var(--surface-high);border-radius:9999px;overflow:hidden;margin-bottom:12px"><div id="rg-bar" style="height:100%;width:0%;background:var(--accent);transition:width 0.2s"></div></div>' +
          '  <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">' +
          '    <button class="btn btn-primary" id="rg-go">Generate PDF</button>' +
          '    <button class="btn btn-secondary" id="rg-all">Semua (1&ndash;' + rows.length + ')</button>' +
          '    <button class="btn btn-ghost" id="rg-reset">Ulang dari Awal</button>' +
          (jenis === 'LABEL' ? '<button class="btn btn-ghost" id="rg-uji">Halaman Uji Cetak</button>' : '') +
          '    <span id="rg-prog-txt" style="font-size:12px;color:var(--accent);font-weight:600"></span>' +
          '  </div>' +
          '</div>';

        function sampleData(idx) {
          var r = rows[idx] || { nomor: '001/NT/TSE/XII/2026', jenis: 'Nota', tanggal: '2026-12-21', tujuan: 'PT Contoh Mitra', penerima: 'PT Contoh Mitra', alamat: 'Jl. Merdeka No. 1', perihal: 'Contoh Dokumen Massal', nama: 'CV Maju Jaya', tagihan: 'Iuran Layanan', nominal: 'Rp 500.000', status: 'Aktif', qr: 'DEMO-QR' };
          return Object.assign({}, orgVars, r);
        }

        function drawPreview() {
          var cv = document.getElementById('st-cv');
          if (!cv || !cv.isConnected) return;
          var d = sampleData(sampleIdx);
          window.DocGen.gambar(tpl, d, { pxPerMm: 3, canvas: cv });
          document.getElementById('st-samp-lbl').textContent = 'Data ' + (rows.length ? (sampleIdx + 1) : 0) + ' / ' + rows.length;
          var ov = document.getElementById('st-overlay');
          ov.innerHTML = '';
          tpl.fields.forEach(function (fld, idx) {
            var box = document.createElement('div');
            var sel = idx === selectedIdx;
            box.style.cssText = 'position:absolute;left:' + fld.x + '%;top:' + fld.y + '%;width:' + fld.w + '%;height:' + fld.h + '%;border:' + (sel ? '2px solid #06b6d4' : '1px dashed rgba(244,63,94,0.75)') + ';background:' + (sel ? 'rgba(6,182,212,0.12)' : 'transparent') + ';cursor:move;box-sizing:border-box';
            var hnd = document.createElement('div');
            hnd.style.cssText = 'position:absolute;right:-4px;bottom:-4px;width:10px;height:10px;background:#06b6d4;border-radius:2px;cursor:nwse-resize';
            box.appendChild(hnd);
            box.onpointerdown = function (ev) {
              ev.stopPropagation();
              selectedIdx = idx;
              ctx.state.selectedField = idx;
              var isRes = ev.target === hnd;
              var rect = ov.getBoundingClientRect();
              var sx = ev.clientX, sy = ev.clientY;
              var ox = fld.x, oy = fld.y, ow = fld.w, oh = fld.h;
              function onMove(mv) {
                var dx = ((mv.clientX - sx) / rect.width) * 100;
                var dy = ((mv.clientY - sy) / rect.height) * 100;
                if (isRes) {
                  fld.w = Math.max(4, Math.min(100 - fld.x, +(ow + dx).toFixed(1)));
                  fld.h = Math.max(3, Math.min(100 - fld.y, +(oh + dy).toFixed(1)));
                } else {
                  fld.x = Math.max(0, Math.min(100 - fld.w, +(ox + dx).toFixed(1)));
                  fld.y = Math.max(0, Math.min(100 - fld.h, +(oy + dy).toFixed(1)));
                }
                drawPreview();
              }
              function onUp() {
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
                drawProps();
              }
              window.addEventListener('pointermove', onMove);
              window.addEventListener('pointerup', onUp);
            };
            ov.appendChild(box);
          });
        }

        function drawProps() {
          var pb = document.getElementById('st-prop-body');
          var fld = tpl.fields[selectedIdx];
          if (!fld) { pb.innerHTML = '<span style="color:var(--text-muted)">Klik kotak di kanvas untuk mengubah properti.</span>'; return; }
          pb.innerHTML =
            '<div><strong>Kolom:</strong> ' + esc(fld.key) + '</div>' +
            (fld.key === 'static' ? '<div class="field"><label>Teks Bebas</label><input id="pr-txt" class="input" style="min-height:34px" value="' + esc(fld.text || '') + '"></div>' : '') +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
            '  <div class="field"><label>Ukuran (%)</label><input id="pr-sz" type="number" step="0.2" class="input" style="min-height:34px" value="' + esc(fld.size) + '"></div>' +
            '  <div class="field"><label>Warna</label><input id="pr-col" type="color" class="input" style="min-height:34px;padding:2px" value="' + esc(fld.color || '#0f172a') + '"></div>' +
            '  <div class="field"><label>Rata</label><select id="pr-al" class="input" style="min-height:34px"><option value="left">Kiri</option><option value="center">Tengah</option><option value="right">Kanan</option></select></div>' +
            '  <div class="field"><label>Tebal</label><select id="pr-bd" class="input" style="min-height:34px"><option value="0">Normal</option><option value="1">Tebal</option></select></div>' +
            '</div>' +
            '<button class="btn btn-danger btn-sm" id="pr-del" style="margin-top:4px">Hapus Kolom Ini</button>';
          document.getElementById('pr-al').value = fld.align || 'left';
          document.getElementById('pr-bd').value = fld.bold ? '1' : '0';
          if (document.getElementById('pr-txt')) document.getElementById('pr-txt').oninput = function (e) { fld.text = e.target.value; drawPreview(); };
          document.getElementById('pr-sz').oninput = function (e) { fld.size = Number(e.target.value || 2); drawPreview(); };
          document.getElementById('pr-col').oninput = function (e) { fld.color = e.target.value; drawPreview(); };
          document.getElementById('pr-al').onchange = function (e) { fld.align = e.target.value; drawPreview(); };
          document.getElementById('pr-bd').onchange = function (e) { fld.bold = e.target.value === '1'; drawPreview(); };
          document.getElementById('pr-del').onclick = function () { tpl.fields.splice(selectedIdx, 1); selectedIdx = 0; drawPreview(); drawProps(); };
        }

        function refreshRangeUI() {
          var tot = rows.length;
          var prog = bacaProg();
          var dariEl = document.getElementById('rg-dari');
          var sampEl = document.getElementById('rg-sampai');
          var batEl = document.getElementById('rg-batch');
          var dari = Math.max(1, Number(dariEl.value || 1));
          var samp = Math.min(tot || 1, Number(sampEl.value || tot || 1));
          var pct = tot && prog ? Math.min(100, Math.round((prog.selesai / tot) * 100)) : 0;
          document.getElementById('rg-bar').style.width = pct + '%';
          var dRow = rows[dari - 1], sRow = rows[samp - 1];
          var lblNames = tot ? ('No. ' + dari + ' = ' + esc(dRow ? (dRow.nama || dRow.penerima || dRow.tujuan || dRow.nomor) : '-') + ' &middot; No. ' + samp + ' = ' + esc(sRow ? (sRow.nama || sRow.penerima || sRow.tujuan || sRow.nomor) : '-')) : 'Belum ada data.';
          var histTxt = prog ? (' | Terakhir dibuat: 1&ndash;' + prog.selesai + ' dari ' + tot) : '';
          document.getElementById('rg-info').innerHTML = lblNames + histTxt;
          var btnGo = document.getElementById('rg-go');
          if (prog && prog.selesai > 0 && prog.selesai < tot && dari === prog.selesai + 1) {
            btnGo.textContent = 'Lanjutkan · Generate PDF no. ' + dari + '–' + samp;
          } else {
            btnGo.textContent = 'Generate PDF no. ' + dari + '–' + samp;
          }
          if (jenis === 'LABEL') {
            var bSz = Number(batEl.value || 24);
            if (bSz % 24 !== 0) document.getElementById('rg-info').innerHTML += ' <span style="color:var(--warning)">(Saran: pakai kelipatan 24 agar lembar A4 penuh)</span>';
          }
        }

        var initProg = bacaProg();
        if (initProg && initProg.selesai < rows.length) {
          document.getElementById('rg-dari').value = initProg.selesai + 1;
          document.getElementById('rg-sampai').value = Math.min(rows.length, initProg.selesai + batchDef);
        }
        drawPreview();
        drawProps();
        refreshRangeUI();

        ctx.on('click', '[data-st-j]', function (e, el) {
          ctx.state.jenis = el.getAttribute('data-st-j');
          ctx.state.tplId = '';
          ctx.state.sampleIdx = 0;
          ctx.state.selectedField = 0;
          R.tampilkan(true);
        });
        ctx.on('click', '[data-st-tpl]', function (e, el) {
          ctx.state.tplId = el.getAttribute('data-st-tpl');
          R.tampilkan(true);
        });
        ctx.on('click', '[data-st-del-tpl]', function (e, el) {
          var id = el.getAttribute('data-st-del-tpl');
          window.T('tpl.delete', { TemplateID: id }).then(function () { window.toast('Template dihapus', 'ok'); ctx.state.tplId = ''; R.muatUlang(true); });
        });
        ctx.on('click', '[data-st-addk]', function (e, el) {
          var k = el.getAttribute('data-st-addk');
          tpl.fields.push({ key: k, x: 10, y: 10, w: k === 'qr' ? 18 : 45, h: k === 'qr' ? 18 : 7, size: 2.5, color: '#0f172a', bold: false, align: 'left', shape: k === 'qr' ? 'qr' : '', text: k === 'static' ? 'Teks Baru' : '' });
          selectedIdx = tpl.fields.length - 1;
          drawPreview(); drawProps();
        });
        ctx.on('click', '#st-prev', function () { if (rows.length) { sampleIdx = (sampleIdx - 1 + rows.length) % rows.length; ctx.state.sampleIdx = sampleIdx; drawPreview(); } });
        ctx.on('click', '#st-next', function () { if (rows.length) { sampleIdx = (sampleIdx + 1) % rows.length; ctx.state.sampleIdx = sampleIdx; drawPreview(); } });
        ctx.on('click', '#st-reset-lay', function () {
          tpl.fields = (window.DocGen.BAWAAN[jenis] || []).map(function (x) { return Object.assign({}, x); });
          selectedIdx = 0; drawPreview(); drawProps(); window.toast('Tata letak dikembalikan ke bawaan.', 'ok');
        });
        ctx.on('click', '#st-save-tpl', function () {
          window.T('tpl.save', {
            TemplateID: selTplRec ? selTplRec.TemplateID : '',
            Jenis: jenis, Nama: (selTplRec && selTplRec.Nama) || ('Template ' + jenis),
            LebarMM: tpl.LebarMM, TinggiMM: tpl.TinggiMM, FilePNG: tpl.FilePNG || '',
            LayoutJSON: JSON.stringify({ fields: tpl.fields })
          }).then(function (saved) {
            ctx.state.tplId = saved.TemplateID;
            window.toast('Template disimpan!', 'ok'); R.muatUlang(true);
          });
        });
        ctx.on('click', '#st-set-akt', function () {
          if (!selTplRec) return;
          window.T('tpl.setAktif', { TemplateID: selTplRec.TemplateID }).then(function () { window.toast('Template diaktifkan!', 'ok'); R.muatUlang(true); });
        });
        ctx.on('change', '#st-png-in', async function (e, el) {
          var f = el.files[0];
          if (!f) return;
          try {
            window.toast('Mengunggah desain PNG...', '');
            var url = await window.uploadFileChunked(f, 'FOLDER_ARSIP_PENTING');
            var saved = await window.T('tpl.save', {
              Jenis: jenis, Nama: f.name.replace(/\.[^.]+$/, ''),
              LebarMM: tpl.LebarMM, TinggiMM: tpl.TinggiMM, FilePNG: url,
              LayoutJSON: JSON.stringify({ fields: tpl.fields })
            });
            ctx.state.tplId = saved.TemplateID;
            window.toast('PNG desain diunggah & template dibuat!', 'ok');
            R.muatUlang(true);
          } catch (err) { window.toast('Gagal unggah PNG: ' + (err.message || err), 'err'); }
        });

        ['#rg-dari', '#rg-sampai', '#rg-batch'].forEach(function (sel) {
          ctx.on('input', sel, function () {
            if (sel === '#rg-batch') {
              var d = Math.max(1, Number(document.getElementById('rg-dari').value || 1));
              var b = Math.max(1, Number(document.getElementById('rg-batch').value || batchDef));
              document.getElementById('rg-sampai').value = Math.min(rows.length || 1, d + b - 1);
            }
            refreshRangeUI();
          });
        });

        async function runBatchPdf(dari, sampai) {
          if (!rows.length) return window.toast('Belum ada data untuk dicetak.', 'err');
          var slice = rows.slice(dari - 1, sampai).map(function (r) { return Object.assign({}, orgVars, r); });
          var progEl = document.getElementById('rg-prog-txt');
          var opt = jenis === 'LABEL' ? { kolom: 3, baris: 8, offsetX: Number((document.getElementById('rg-ox') || {}).value || 0), offsetY: Number((document.getElementById('rg-oy') || {}).value || 0) } : {};
          try {
            var doc = await window.DocGen.pdf(tpl, slice, opt, function (cur, tot) {
              if (progEl) progEl.textContent = 'Membuat ' + (dari + cur - 1) + ' (' + cur + '/' + tot + ')...';
            });
            var pad = String(rows.length).length;
            var fnRange = (dari === 1 && sampai === rows.length) ? '' : (' (' + ('0000' + dari).slice(-pad) + '-' + ('0000' + sampai).slice(-pad) + ')');
            doc.save('Studio_' + jenis + fnRange + '.pdf');
            simpanProg({ dari: dari, sampai: sampai, selesai: sampai });
            var bat = Math.max(1, Number(document.getElementById('rg-batch').value || batchDef));
            if (sampai < rows.length) {
              document.getElementById('rg-dari').value = sampai + 1;
              document.getElementById('rg-sampai').value = Math.min(rows.length, sampai + bat);
            }
            if (progEl) progEl.textContent = 'Selesai!';
            refreshRangeUI();
            window.toast('PDF berhasil dibuat (' + slice.length + ' dokumen)!', 'ok');
          } catch (err) {
            if (progEl) progEl.textContent = '';
            window.toast('Gagal generate PDF: ' + (err.message || err), 'err');
          }
        }

        ctx.on('click', '#rg-go', function () {
          var d = Math.max(1, Number(document.getElementById('rg-dari').value || 1));
          var s = Math.min(rows.length, Number(document.getElementById('rg-sampai').value || rows.length));
          if (d > s) return window.toast('Rentang "Dari" tidak boleh lebih besar dari "Sampai".', 'err');
          runBatchPdf(d, s);
        });
        ctx.on('click', '#rg-all', function () { runBatchPdf(1, rows.length); });
        ctx.on('click', '#rg-reset', function () {
          try { localStorage.removeItem(progKey); } catch (e) {}
          document.getElementById('rg-dari').value = 1;
          document.getElementById('rg-sampai').value = Math.min(rows.length || 1, Number(document.getElementById('rg-batch').value || batchDef));
          refreshRangeUI();
          window.toast('Progres rentang direset.', 'ok');
        });
        ctx.on('click', '#rg-uji', function () {
          window.DocGen.ujiCetak(tpl, { offsetX: Number((document.getElementById('rg-ox') || {}).value || 0), offsetY: Number((document.getElementById('rg-oy') || {}).value || 0) });
        });
      });
    }
  });
})();
