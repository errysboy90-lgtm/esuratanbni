/**
 * struk-printer.js — Implementasi gas-struk-resi-printer
 * Render 1 sumber untuk Pratinjau HTML, ESC/POS Web Bluetooth, RawBT Android, Dialog Print Browser, & Editor Template.
 */
(function () {
  function renderDirectives(tplText, data) {
    var lines = String(tplText || '').split(/\r?\n/);
    var out = [];
    var i = 0;

    function sub(str, ctx) {
      return String(str).replace(/\{\{([A-Z0-9_|]+)\}\}/g, function (_, expr) {
        var parts = expr.split('|');
        var val = ctx[parts[0]];
        if (val === undefined || val === null) val = '';
        if (parts.indexOf('rp') > -1) val = 'Rp ' + Number(val || 0).toLocaleString('id-ID');
        if (parts.indexOf('kapital') > -1) val = String(val).toUpperCase();
        return val;
      });
    }

    while (i < lines.length) {
      var line = lines[i];
      if (line.indexOf('//') === 0) { i++; continue; }
      if (line.indexOf('{{#ITEM}}') > -1) {
        var block = [];
        i++;
        while (i < lines.length && lines[i].indexOf('{{/ITEM}}') === -1) {
          block.push(lines[i]);
          i++;
        }
        (data.ITEM || []).forEach(function (it) {
          block.forEach(function (bl) { out.push(sub(bl, Object.assign({}, data, it))); });
        });
        i++;
        continue;
      }
      out.push(sub(line, data));
      i++;
    }
    return out;
  }

  function toPlainPreview(renderedLines, lebar) {
    var cols = lebar === 80 ? 48 : 32;
    return renderedLines.map(function (l) {
      if (l === '[-]') return '-'.repeat(cols);
      if (l === '[=]') return '='.repeat(cols);
      if (l === '[CUT]' || l === '[FEED]') return '';
      if (l.indexOf('[LR]') === 0) {
        var p = l.slice(4).split('||');
        var left = p[0] || '', right = p[1] || '';
        var sp = Math.max(1, cols - left.length - right.length);
        return left + ' '.repeat(sp) + right;
      }
      if (l.indexOf('[QR]') === 0) return '[QR VERIFIKASI: ' + l.slice(4) + ']';
      return l.replace(/^\[(C|L|R|B|2|H|BOX)\]/g, '');
    }).filter(function (x) { return x !== ''; }).join('\n');
  }

  function toEscPosBytes(renderedLines) {
    var bytes = [0x1B, 0x40]; // ESC @ Init
    var enc = new TextEncoder();
    renderedLines.forEach(function (l) {
      if (l === '[CUT]') { bytes.push(0x1D, 0x56, 0x41, 0x10); return; }
      var txt = l === '[-]' ? '--------------------------------' : l === '[=]' ? '================================' : l.replace(/^\[(C|L|R|B|2|H|BOX|LR|QR)\]/g, '').replace('||', '  ');
      enc.encode(txt + '\n').forEach(function (b) { bytes.push(b); });
    });
    return new Uint8Array(bytes);
  }

  window.StrukPrinter = {
    bukaPreview: function (data, lebar) {
      lebar = lebar || 58;
      var tpls = (window.Sesi && window.Sesi.boot && window.Sesi.boot.strukTemplates) || [];
      var tpl = tpls[0] ? tpls[0].isi : '[C][B]{{TOKO_NAMA}}\n[=]\n[L]No: {{NOTA}}\n[L]Penerima: {{PELANGGAN}}\n[-]\n{{#ITEM}}\n[LR]{{NAMA}}||{{QTY}} {{SATUAN}}\n{{/ITEM}}\n[=]\n[CUT]';
      var lines = renderDirectives(tpl, data);
      var text = toPlainPreview(lines, lebar);

      window.showModal('Pratinjau Struk / Resi Thermal (' + lebar + 'mm)',
        '<div id="print-area"><div class="struk-paper struk-' + lebar + '" id="struk-box">' + window.esc(text) + '</div></div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:16px">' +
        '<button class="btn btn-primary" id="btn-print-browser">' + window.svgIcon('print') + ' Dialog Cetak</button>' +
        '<button class="btn btn-secondary" id="btn-print-bt">Web Bluetooth ESC/POS</button>' +
        '<a class="btn btn-ghost" href="rawbt:base64,' + btoa(unescape(encodeURIComponent(text))) + '">RawBT Android</a>' +
        '</div>'
      );

      setTimeout(function () {
        var bPrint = document.getElementById('btn-print-browser');
        if (bPrint) bPrint.onclick = function () { window.print(); };
        var bBt = document.getElementById('btn-print-bt');
        if (bBt) bBt.onclick = async function () {
          try {
            if (!navigator.bluetooth) throw new Error('Browser tidak mendukung Web Bluetooth. Gunakan dialog cetak.');
            var dev = await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: ['000018f0-0000-1000-8000-00805f9b34fb'] });
            var srv = await dev.gatt.connect();
            var svc = await srv.getPrimaryService('000018f0-0000-1000-8000-00805f9b34fb');
            var chr = await svc.getCharacteristic('00002af1-0000-1000-8000-00805f9b34fb');
            await chr.writeValue(toEscPosBytes(lines));
            window.toast('Struk berhasil dikirim ke printer Bluetooth!', 'ok');
          } catch (e) {
            window.toast('Bluetooth fallback: ' + e.message, 'err');
            window.print();
          }
        };
      }, 50);
    }
  };
})();
