/**
 * docgen.js — Mesin Studio Dokumen Massal (gas-studio-dokumen)
 * Canvas -> PDF beresolusi cetak (tanpa menyentuh kuota server GAS)
 */
(function () {
  function f(key, x, y, w, h, size, opt) {
    return Object.assign({ key: key, x: x, y: y, w: w, h: h, size: size, color: '#0f172a', bold: false, align: 'left', font: 'sans' }, opt || {});
  }

  var UK = {
    SURAT_KELUAR: [210, 297],
    SURAT_JALAN: [210, 297],
    TAGIHAN: [210, 148],
    LABEL: [70, 35]
  };

  var KUNCI = {
    SURAT_KELUAR: [
      ['nomor', 'Nomor Surat'], ['jenis', 'Jenis Surat'], ['tanggal', 'Tanggal Terbit'],
      ['tujuan', 'Kepada / Tujuan'], ['perihal', 'Perihal'], ['penerbit', 'Penandatangan'], ['qr', 'QR Verifikasi']
    ],
    SURAT_JALAN: [
      ['nomor', 'Nomor SJ'], ['tanggal', 'Tanggal'], ['penerima', 'Penerima'],
      ['alamat', 'Alamat Tujuan'], ['kendaraan', 'No. Kendaraan'], ['supir', 'Driver'], ['perihal', 'Perihal'], ['qr', 'QR SJ']
    ],
    TAGIHAN: [
      ['nomor', 'ID Tagihan'], ['nama', 'Pelanggan'], ['tagihan', 'Nama Tagihan'],
      ['nominal', 'Nominal (Rp)'], ['status', 'Status'], ['keterangan', 'Rekening / Ket.'], ['tanggal', 'Tgl Terbit'], ['qr', 'QR Tagihan']
    ],
    LABEL: [
      ['penerima', 'Nama Penerima'], ['alamat', 'Alamat'], ['nomor', 'Nomor SJ'], ['kendaraan', 'Kendaraan'], ['qr', 'QR']
    ]
  };

  var BAWAAN = {
    SURAT_KELUAR: [
      f('static', 8, 5, 84, 5, 2.8, { text: '{{orgName}}', bold: true, align: 'center', color: '#064e3b' }),
      f('jenis', 8, 12, 84, 4, 2.2, { bold: true, align: 'center' }),
      f('nomor', 8, 17, 84, 4, 1.8, { align: 'center', color: '#334155' }),
      f('tanggal', 10, 25, 40, 4, 1.7),
      f('tujuan', 10, 31, 80, 5, 1.9, { bold: true }),
      f('perihal', 10, 38, 80, 12, 1.8),
      f('penerbit', 55, 78, 35, 5, 1.8, { bold: true, align: 'center' }),
      f('qr', 10, 74, 16, 12, 0, { shape: 'qr' })
    ],
    SURAT_JALAN: [
      f('static', 8, 5, 84, 5, 2.8, { text: 'SURAT JALAN — {{orgName}}', bold: true, align: 'center', color: '#064e3b' }),
      f('nomor', 8, 12, 84, 4, 2.0, { bold: true, align: 'center' }),
      f('penerima', 10, 22, 50, 5, 2.0, { bold: true }),
      f('alamat', 10, 28, 50, 8, 1.7),
      f('tanggal', 64, 22, 28, 4, 1.7),
      f('kendaraan', 64, 27, 28, 4, 1.7),
      f('supir', 64, 32, 28, 4, 1.7),
      f('perihal', 10, 40, 80, 14, 1.8),
      f('qr', 10, 76, 16, 12, 0, { shape: 'qr' })
    ],
    TAGIHAN: [
      f('static', 6, 6, 88, 7, 4.2, { text: 'TAGIHAN — {{orgName}}', bold: true, align: 'center', color: '#064e3b' }),
      f('nomor', 6, 16, 44, 6, 3.2, { bold: true }),
      f('status', 54, 16, 40, 6, 3.2, { bold: true, align: 'right', color: '#047857' }),
      f('nama', 6, 28, 60, 7, 3.6, { bold: true }),
      f('tagihan', 6, 38, 62, 10, 3.2),
      f('nominal', 6, 52, 60, 9, 4.4, { bold: true, color: '#065f46' }),
      f('keterangan', 6, 65, 62, 12, 2.8),
      f('qr', 72, 46, 20, 30, 0, { shape: 'qr' })
    ],
    LABEL: [
      f('penerima', 5, 12, 64, 22, 13, { bold: true }),
      f('alamat', 5, 36, 64, 34, 10),
      f('nomor', 5, 74, 64, 16, 9, { color: '#334155' }),
      f('qr', 71, 20, 24, 56, 0, { shape: 'qr' })
    ]
  };

  function latarBawaan(g, jenis, w, h) {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#7ACDA9';
    g.lineWidth = Math.max(2, w * 0.006);
    g.strokeRect(w * 0.02, h * 0.02, w * 0.96, h * 0.96);
    g.fillStyle = 'rgba(122, 205, 169, 0.14)';
    g.fillRect(w * 0.02, h * 0.02, w * 0.96, jenis === 'LABEL' ? h * 0.08 : h * 0.11);
  }

  function resolveText(fld, data) {
    if (fld.key === 'static') {
      return String(fld.text || '').replace(/\{\{(\w+)\}\}/g, function (_, k) {
        return data[k] !== undefined ? data[k] : '';
      });
    }
    var val = data[fld.key];
    if (fld.key === 'tanggal' && typeof window.fmtTgl === 'function') return window.fmtTgl(val);
    return val !== undefined && val !== null ? String(val) : '';
  }

  function drawWrappedText(g, text, x, y, w, h, pxSize, fld) {
    var sz = Math.max(8, pxSize);
    var fontFam = fld.font === 'serif' ? 'Georgia, serif' : 'Inter, Arial, sans-serif';
    var lines = [];
    for (var attempt = 0; attempt < 12; attempt++) {
      g.font = (fld.bold ? '700 ' : '400 ') + sz + 'px ' + fontFam;
      lines = [];
      String(text || '').split(/\r?\n/).forEach(function (para) {
        var words = para.split(/\s+/);
        var cur = '';
        words.forEach(function (wd) {
          var test = cur ? (cur + ' ' + wd) : wd;
          if (g.measureText(test).width > w && cur) {
            lines.push(cur);
            cur = wd;
          } else {
            cur = test;
          }
        });
        if (cur) lines.push(cur);
      });
      if (lines.length * sz * 1.25 <= h || sz <= 8) break;
      sz = Math.max(8, sz * 0.88);
    }
    g.fillStyle = fld.color || '#0f172a';
    g.textBaseline = 'top';
    var align = fld.align || 'left';
    g.textAlign = align;
    var tx = align === 'center' ? (x + w / 2) : align === 'right' ? (x + w) : x;
    lines.forEach(function (ln, idx) {
      var ly = y + idx * sz * 1.25;
      if (ly + sz <= y + h + 2) g.fillText(ln, tx, ly);
    });
    g.textAlign = 'left';
  }

  function drawQrOnCanvas(g, text, x, y, w, h) {
    var side = Math.min(w, h);
    var ox = x + (w - side) / 2;
    var oy = y + (h - side) / 2;
    g.fillStyle = '#ffffff';
    g.fillRect(ox, oy, side, side);
    if (typeof window.qrcode !== 'function' || !text) {
      g.strokeStyle = '#94a3b8';
      g.strokeRect(ox, oy, side, side);
      return;
    }
    var qr = window.qrcode(0, 'M');
    qr.addData(String(text));
    qr.make();
    var cnt = qr.getModuleCount();
    var pad = side * 0.06;
    var cell = (side - pad * 2) / cnt;
    g.fillStyle = '#0f172a';
    for (var r = 0; r < cnt; r++) {
      for (var c = 0; c < cnt; c++) {
        if (qr.isDark(r, c)) g.fillRect(ox + pad + c * cell, oy + pad + r * cell, Math.ceil(cell), Math.ceil(cell));
      }
    }
  }

  function loadImg(src) {
    return new Promise(function (resolve) {
      if (!src) return resolve(null);
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  function siapkan(jenis, tplRec) {
    var uk = UK[jenis] || [210, 297];
    var fields = BAWAAN[jenis] ? BAWAAN[jenis].map(function (x) { return Object.assign({}, x); }) : [];
    var pngUrl = '';
    var lebar = uk[0], tinggi = uk[1];
    if (tplRec) {
      lebar = Number(tplRec.LebarMM || uk[0]);
      tinggi = Number(tplRec.TinggiMM || uk[1]);
      pngUrl = tplRec.FilePNG || '';
      try {
        var lay = typeof tplRec.LayoutJSON === 'string' ? JSON.parse(tplRec.LayoutJSON || '{}') : (tplRec.LayoutJSON || {});
        if (lay.fields && lay.fields.length) fields = lay.fields;
      } catch (e) {}
    }
    var imgPromise = Promise.resolve(null);
    if (pngUrl) {
      if (pngUrl.indexOf('data:') === 0) {
        imgPromise = loadImg(pngUrl);
      } else {
        imgPromise = window.Q('file.getDataUrl', { url: pngUrl }).then(function (r) {
          return loadImg(r && r.dataUrl);
        }).catch(function () { return null; });
      }
    }
    return imgPromise.then(function (imgEl) {
      return { jenis: jenis, LebarMM: lebar, TinggiMM: tinggi, fields: fields, imgEl: imgEl, FilePNG: pngUrl };
    });
  }

  function gambar(tpl, data, opt) {
    opt = opt || {};
    var pxPerMm = opt.pxPerMm || 4;
    var cw = Math.round(tpl.LebarMM * pxPerMm);
    var ch = Math.round(tpl.TinggiMM * pxPerMm);
    var cv = opt.canvas || document.createElement('canvas');
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    var g = cv.getContext('2d');
    if (tpl.imgEl) {
      g.drawImage(tpl.imgEl, 0, 0, cw, ch);
    } else {
      latarBawaan(g, tpl.jenis, cw, ch);
    }
    if (!opt.tanpaTeks) {
      (tpl.fields || []).forEach(function (fld) {
        var fx = (fld.x / 100) * cw;
        var fy = (fld.y / 100) * ch;
        var fw = (fld.w / 100) * cw;
        var fh = (fld.h / 100) * ch;
        if (fld.bg) {
          g.fillStyle = fld.bg;
          g.fillRect(fx, fy, fw, fh);
        }
        if (fld.shape === 'qr') {
          drawQrOnCanvas(g, data.qr || data.nomor || '', fx, fy, fw, fh);
        } else {
          var txt = resolveText(fld, data);
          drawWrappedText(g, txt, fx, fy, fw, fh, (fld.size / 100) * ch, fld);
        }
      });
    }
    return cv;
  }

  async function pdf(tpl, rows, opt, onProg) {
    if (!window.jspdf) throw new Error('Library jsPDF belum termuat.');
    opt = opt || {};
    var isLembar = tpl.jenis === 'LABEL';
    var pxPerMm = isLembar ? 10 : 6;
    var cv = document.createElement('canvas');
    var doc;

    if (isLembar) {
      doc = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      var kol = opt.kolom || 3, bar = opt.baris || 8;
      var gapX = opt.gapX != null ? opt.gapX : 2;
      var gapY = opt.gapY != null ? opt.gapY : 2;
      var totW = kol * tpl.LebarMM + (kol - 1) * gapX;
      var totH = bar * tpl.TinggiMM + (bar - 1) * gapY;
      var mL = (210 - totW) / 2 + Number(opt.offsetX || 0);
      var mT = (297 - totH) / 2 + Number(opt.offsetY || 0);
      var perPage = kol * bar;
      for (var i = 0; i < rows.length; i++) {
        var pos = i % perPage;
        if (i > 0 && pos === 0) doc.addPage();
        var cIdx = pos % kol, rIdx = Math.floor(pos / kol);
        var px = mL + cIdx * (tpl.LebarMM + gapX);
        var py = mT + rIdx * (tpl.TinggiMM + gapY);
        gambar(tpl, rows[i], { pxPerMm: pxPerMm, canvas: cv });
        doc.addImage(cv.toDataURL('image/jpeg', 0.9), 'JPEG', px, py, tpl.LebarMM, tpl.TinggiMM);
        if (onProg) onProg(i + 1, rows.length);
        if (i % 6 === 0) await new Promise(function (r) { setTimeout(r, 0); });
      }
    } else {
      var orient = tpl.LebarMM > tpl.TinggiMM ? 'landscape' : 'portrait';
      doc = new window.jspdf.jsPDF({ orientation: orient, unit: 'mm', format: [tpl.LebarMM, tpl.TinggiMM] });
      for (var j = 0; j < rows.length; j++) {
        if (j > 0) doc.addPage([tpl.LebarMM, tpl.TinggiMM], orient);
        gambar(tpl, rows[j], { pxPerMm: pxPerMm, canvas: cv });
        doc.addImage(cv.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, tpl.LebarMM, tpl.TinggiMM);
        if (onProg) onProg(j + 1, rows.length);
        if (j % 4 === 0) await new Promise(function (r) { setTimeout(r, 0); });
      }
    }
    return doc;
  }

  function ujiCetak(tpl, opt) {
    if (!window.jspdf) throw new Error('Library jsPDF belum termuat.');
    opt = opt || {};
    var doc = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    var kol = opt.kolom || 3, bar = opt.baris || 8;
    var gapX = opt.gapX != null ? opt.gapX : 2;
    var gapY = opt.gapY != null ? opt.gapY : 2;
    var totW = kol * tpl.LebarMM + (kol - 1) * gapX;
    var totH = bar * tpl.TinggiMM + (bar - 1) * gapY;
    var mL = (210 - totW) / 2 + Number(opt.offsetX || 0);
    var mT = (297 - totH) / 2 + Number(opt.offsetY || 0);
    doc.setFontSize(8);
    doc.text('UJI CETAK LABEL (' + tpl.LebarMM + 'x' + tpl.TinggiMM + ' mm, skala 100%)', 105, 8, { align: 'center' });
    for (var r = 0; r < bar; r++) {
      for (var c = 0; c < kol; c++) {
        var px = mL + c * (tpl.LebarMM + gapX);
        var py = mT + r * (tpl.TinggiMM + gapY);
        doc.rect(px, py, tpl.LebarMM, tpl.TinggiMM);
        doc.text((r * kol + c + 1) + '', px + tpl.LebarMM / 2, py + tpl.TinggiMM / 2, { align: 'center' });
      }
    }
    doc.save('Uji_Cetak_Label_A4.pdf');
  }

  window.DocGen = { UK: UK, KUNCI: KUNCI, BAWAAN: BAWAAN, siapkan: siapkan, gambar: gambar, pdf: pdf, ujiCetak: ujiCetak };
})();
