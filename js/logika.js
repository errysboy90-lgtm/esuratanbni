/**
 * logika.js — Engine Mock/Demo Lokal (Identik dengan Kontrak Backend GAS)
 * Memungkinkan pengujian penuh 32 modul secara instan di browser tanpa menunggu deploy GAS.
 */
(function () {
  var KEY = 'esurat_mock_db_v351';
  var ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

  function defaultDb() {
    return {
      Settings: [{
        id: 'CFG-01', org_name: 'PT UMKM BNI Sejahtera', org_code: 'UMKM-BNI',
        org_address: 'Jl. Jend. Sudirman Kav. 1, Jakarta Pusat', org_phone: '021-5728888',
        fiscal_year: '2026', counter_global_sk: 3, counter_ba_retro: 1, counter_sj_batch: 2,
        notifikasi_wa: 'ON', notifikasi_email: 'ON'
      }],
      Users: [
        { id: 'USR-001', username: 'superadmin', email: 'superadmin@umkm-bni.id', nama: 'Budi Santoso (Super Admin)', role: 'Super Admin', unit: 'Pusat', hp: '081234567890', aktif: 'YA', created_at: '2026-12-01' },
        { id: 'USR-002', username: 'admin', email: 'admin@umkm-bni.id', nama: 'Siti Rahma (Admin)', role: 'Admin', unit: 'Pengadaan', hp: '081298765432', aktif: 'YA', created_at: '2026-12-02' },
        { id: 'USR-003', username: 'staf', email: 'staf@umkm-bni.id', nama: 'Andi Wijaya (Staf Admin)', role: 'Staf Administrasi', unit: 'Pengadaan', hp: '081311223344', aktif: 'YA', created_at: '2026-12-03' },
        { id: 'USR-004', username: 'gudang', email: 'gudang@umkm-bni.id', nama: 'Rudi Hartono (Gudang)', role: 'Staf Gudang', unit: 'Gudang', hp: '081555667788', aktif: 'YA', created_at: '2026-12-04' }
      ],
      SuratMasuk: [
        { id: 'SM-001', nomor_agenda: 'AGD-001', tanggal: '2026-12-10', pengirim: 'PT Bank Negara Indonesia Tbk', perihal: 'Undangan Evaluasi Mitra Pengadaan Q4', unit: 'Pusat', status: 'Diterima', file_path: '', created_by: 'admin@umkm-bni.id' },
        { id: 'SM-002', nomor_agenda: 'AGD-002', tanggal: '2026-12-14', pengirim: 'Dinas Koperasi & UMKM', perihal: 'Pembaruan Sertifikat Legalitas Usaha', unit: 'Pengadaan', status: 'Diproses', file_path: '', created_by: 'staf@umkm-bni.id' }
      ],
      SuratKeluar: [
        { id: 'SK-001', nomor: 'SK-001/UMKM-BNI/XII/2026', jenis: 'Surat Keputusan (SK)', kode_jenis: 'SK', tanggal_terbit: '2026-12-01', perihal: 'Penetapan Tim Pengadaan Barang Jasa 2026', tujuan: 'Internal Perusahaan', unit: 'Pusat', penerbit: 'Super Admin', status: 'Aktif', file_path: '', qr_code_data: 'SK-001/UMKM-BNI/XII/2026|1765700000|Penetapan Tim Pengadaan Barang Jasa 2026|DEMO_HMAC_VALID', expired_date: '2027-12-01' },
        { id: 'SK-002', nomor: 'SP-002/UMKM-BNI/XII/2026', jenis: 'Surat Perjanjian (SP)', kode_jenis: 'SP', tanggal_terbit: '2026-12-10', perihal: 'Perjanjian Kerjasama Logistik Nusantara', tujuan: 'PT Logistik Nusantara', unit: 'Pengadaan', penerbit: 'Admin', status: 'Draf', file_path: '', qr_code_data: 'SP-002/UMKM-BNI/XII/2026|1765700100|Perjanjian Kerjasama Logistik Nusantara|DEMO_HMAC_VALID', expired_date: '2026-12-28' },
        { id: 'SK-003', nomor: 'BA-20261212-001', jenis: 'Berita Acara (BA)', kode_jenis: 'BA', tanggal_terbit: '2026-12-12', perihal: 'Berita Acara Serah Terima Perangkat Kantor', tujuan: 'Divisi Umum', unit: 'Pusat', penerbit: 'Admin', status: 'Aktif', file_path: '', qr_code_data: 'BA-20261212-001|1765700200|Berita Acara Serah Terima Perangkat Kantor|DEMO_HMAC_VALID', expired_date: '2026-12-10' }
      ],
      TrackingBarang: [
        { id: 'BRG-001', kode_barang: 'KRT-A4-80', deskripsi: 'Kertas HVS A4 80gr (Rim)', satuan: 'Rim', qty_stock: 250, qty_reserved: 0, qty_shipped: 40, lokasi_gudang: 'Rak A-01' },
        { id: 'BRG-002', kode_barang: 'TNR-HP-85', deskripsi: 'Toner Printer LaserJet 85A', satuan: 'Pcs', qty_stock: 45, qty_reserved: 0, qty_shipped: 12, lokasi_gudang: 'Rak B-03' },
        { id: 'BRG-003', kode_barang: 'MAP-BNI-01', deskripsi: 'Map Ordner Arsip BNI', satuan: 'Box', qty_stock: 120, qty_reserved: 0, qty_shipped: 30, lokasi_gudang: 'Rak C-02' }
      ],
      SuratJalan: [
        { id: 'SJ-001', nomor_sj: '001/SJ/UMKM-BNI/XII/2026', tanggal: '2026-12-14', items_json: JSON.stringify([{ id: 'BRG-001', kode_barang: 'KRT-A4-80', deskripsi: 'Kertas HVS A4 80gr (Rim)', qty: 20, satuan: 'Rim' }]), penerima: 'Cabang BNI Sudirman', alamat: 'Jl. Sudirman No. 12', supir: 'Joko', kendaraan: 'B 9123 XYZ', status: 'Dikirim', cetak_count: 1 }
      ],
      KontrakKeluar: [
        { id: 'KK-001', nomor: 'KTR-OUT-001/2026', vendor: 'PT Mitra Teknologi', perihal: 'Pengadaan Server & Cloud Backup', nilai: 125000000, tanggal_mulai: '2026-01-01', tanggal_akhir: '2026-12-25', status: 'Aktif', file_path: '' }
      ],
      KontrakMasuk: [
        { id: 'KM-001', nomor_eksternal: 'BNI/PKS/2026/889', vendor: 'Bank BNI Pusat', perihal: 'Kontrak Payung Pengadaan ATK UMKM', nilai: 350000000, tanggal_mulai: '2026-02-01', tanggal_akhir: '2027-02-01', status: 'Aktif', file_path: '' }
      ],
      EFaktur: [
        { id: 'EFK-001', nomor_faktur: '010.004-26.88912345', vendor: 'PT Mitra Teknologi', npwp: '01.234.567.8-091.000', jumlah: 50000000, dpp: 50000000, dpp_lainnya: 45833333, ppn: 5500000, tanggal_faktur: '2026-12-10', status_coretax: 'Normal', catatan: 'Coretax Validated' }
      ],
      ArsipPenting: [
        { id: 'ARS-001', kode_arsip: 'ARS-001', judul: 'Akta Pendirian & NIB Perusahaan', kategori: 'Legal', lokasi_fisik: 'Brankas Utama Laci 1', tanggal_dokumen: '2024-05-10', expired_date: '2029-05-10', status: 'Aktif' }
      ],
      Archive: [
        { id: 'SK-001', nomor: 'SK-001/UMKM-BNI/XII/2026', jenis: 'Surat Keputusan (SK)', tanggal_terbit: '2026-12-01', perihal: 'Penetapan Tim Pengadaan Barang Jasa 2026', penerbit: 'Super Admin', status: 'Aktif', qr_code: 'SK-001/UMKM-BNI/XII/2026|1765700000|Penetapan Tim Pengadaan Barang Jasa 2026|DEMO_HMAC_VALID', expired_date: '2027-12-01', verifikasi_count: 4 },
        { id: 'SK-003', nomor: 'BA-20261212-001', jenis: 'Berita Acara (BA)', tanggal_terbit: '2026-12-12', perihal: 'Berita Acara Serah Terima Perangkat Kantor', penerbit: 'Admin', status: 'Aktif', qr_code: 'BA-20261212-001|1765700200|Berita Acara Serah Terima Perangkat Kantor|DEMO_HMAC_VALID', expired_date: '2026-12-10', verifikasi_count: 1 }
      ],
      HistoryLog: [
        { id: 'LOG-001', action: 'CREATE', sheet_affected: 'SuratKeluar', field_changed: 'nomor', old_value: '', new_value: 'SK-001/UMKM-BNI/XII/2026', user_email: 'superadmin@umkm-bni.id', timestamp: '2026-12-15T08:00:00Z' }
      ],
      DE_Template: [
        { id: 'TPL-001', kode: 'TPL-SK', nama: 'Template Surat Keputusan Resmi', modul: 'SuratKeluar', engine: 'docs', fileId: '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs', bidang: JSON.stringify([{ key: 'PERIHAL', label: 'Perihal Keputusan', type: 'text' }, { key: 'TUJUAN', label: 'Ditujukan Kepada', type: 'text' }, { key: 'ISI', label: 'Isi Konsideran & Diktum', type: 'textarea' }]), versi: 1, aktif: 'YA' }
      ],
      DE_Pejabat: [
        { id: 'PJB-001', nama: 'Hendra Kusuma', gelar: 'S.E., M.M.', nip: '198204152010011001', jabatan: 'Direktur Operasional', email: 'hendra@umkm-bni.id', aktif: 'YA' }
      ],
      DE_Dokumen: [],
      Tagihan: [
        { TagihanID: 'TGH-001', SubjekID: 'SUB-01', SubjekNama: 'CV Maju Jaya', SubjekHP: '081234567890', Jenis: 'Bulanan', Periode: '2026-12', KodeTagihan: '2026-12', NamaTagihan: 'Iuran Layanan Arsip Des 2026', JumlahAsal: 500000, Potongan: 50000, Jumlah: 450000, AlasanPotongan: 'Mitra BNI 10%', Status: 'Belum Bayar', TanggalTerbit: '2026-12-01', JatuhTempo: '2026-12-20' }
      ],
      Pembayaran: [],
      PotonganTagihan: [
        { PotonganID: 'POT-001', SubjekID: 'SUB-01', Tipe: 'Persen', Nilai: 10, Berlaku: 'Semua', Alasan: 'Mitra BNI 10%', Aktif: 'YA' }
      ],
      CRM_Kontak: [
        { KontakID: 'KTK-001', Nama: 'CV Maju Jaya', Email: 'cs@majujaya.id', NoWA: '081234567890', Segmen: 'Mitra UMKM', Tag: 'Prioritas', StatusWA: 'Terdaftar', OptOut: 'TIDAK', JumlahPesan: 3 },
        { KontakID: 'KTK-002', Nama: 'PT Logistik Nusantara', Email: 'ops@lognus.co.id', NoWA: '081399887766', Segmen: 'Vendor', Tag: 'Pengiriman', StatusWA: 'Terdaftar', OptOut: 'TIDAK', JumlahPesan: 1 }
      ],
      AntrianNotif: [
        { AntrianID: 'ANT-001', Kanal: 'WA', Tujuan: '6281234567890', NamaPenerima: 'CV Maju Jaya', Pesan: 'Halo CV Maju Jaya, tagihan Des 2026 telah terbit.', Event: 'TAGIHAN_TERBIT', Status: 'Terkirim', DibuatPada: '2026-12-15T09:00:00Z' }
      ],
      ST_Template: [
        { id: 'STR-001', kode: 'RESI_SJ', nama: 'Resi Surat Jalan 58mm', lebar: 58, isi: '[C][B]{{TOKO_NAMA}}\n[C]{{TOKO_ALAMAT}}\n[=]\n[L]No: {{NOTA}}\n[L]Tgl: {{TANGGAL}}\n[L]Penerima: {{PELANGGAN}}\n[-]\n{{#ITEM}}\n[L]{{NAMA}}\n[LR]{{QTY}} {{SATUAN}}||{{SUB}}\n{{/ITEM}}\n[-]\n[C][BOX]{{STATUS}}\n[QR]{{URL_VERIFIKASI}}\n[C]Terima Kasih\n[CUT]', versi: 1, aktif: 'YA' }
      ]
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    var d = defaultDb();
    save(d);
    return d;
  }
  function save(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }

  function uid(p) { return p + '-' + Math.random().toString(36).slice(2, 8).toUpperCase(); }
  function pad3(n) { return ('000' + n).slice(-3); }

  function calcRadar(db) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var out = [];
    function push(arr, jenis, nf) {
      (arr || []).forEach(function (r) {
        var expStr = r.expired_date || r.tanggal_akhir;
        if (!expStr) return;
        var exp = new Date(expStr); exp.setHours(0, 0, 0, 0);
        var diff = Math.round((exp - today) / 86400000);
        out.push({
          id: r.id, dokumen_id: r.id, jenis_dokumen: jenis,
          nomor: r[nf] || r.kode_arsip || r.id, perihal: r.perihal || r.judul,
          expired_date: expStr, hari_sisa: diff,
          status_warna: diff < 0 ? 'MERAH' : diff <= 30 ? 'KUNING' : 'HIJAU'
        });
      });
    }
    push(db.SuratKeluar, 'Surat Keluar', 'nomor');
    push(db.KontrakKeluar, 'Kontrak Keluar', 'nomor');
    push(db.KontrakMasuk, 'Kontrak Masuk', 'nomor_eksternal');
    push(db.ArsipPenting, 'Arsip Penting', 'kode_arsip');
    return out.sort(function (a, b) { return a.hari_sisa - b.hari_sisa; });
  }

  function execOne(req) {
    var db = load();
    var a = req.action;
    var p = req.payload || {};
    var user = (window.Sesi && window.Sesi.me) || { email: 'demo@umkm-bni.id', nama: 'Demo Super Admin', role: 'Super Admin', unit: 'Pusat' };

    if (a === 'auth.config') return { ok: true, data: { googleClientId: '', appVersion: '3.5.1 (Demo Mode)' } };
    if (a === 'auth.loginDarurat') {
      var roleMap = { admin: 'Admin', staf: 'Staf Administrasi', gudang: 'Staf Gudang', darurat: 'Super Admin' };
      var r = roleMap[String(p.username || '').toLowerCase()] || 'Super Admin';
      var me = { email: (p.username || 'darurat') + '@umkm-bni.id', username: p.username || 'darurat', nama: 'Pengguna ' + r, role: r, unit: 'Pusat' };
      db.HistoryLog.push({ id: uid('LOG'), action: 'LOGIN', sheet_affected: 'Auth', field_changed: 'session', old_value: '', new_value: r, user_email: me.nama, timestamp: new Date().toISOString() });
      save(db);
      return { ok: true, data: { token: 'DEMO_TOKEN_' + Date.now(), me: me } };
    }
    if (a === 'auth.logout') {
      db.HistoryLog.push({ id: uid('LOG'), action: 'LOGOUT', sheet_affected: 'Auth', field_changed: 'session', old_value: '', new_value: 'Keluar', user_email: p.nama || user.nama || 'User', timestamp: new Date().toISOString() });
      save(db);
      return { ok: true, data: { ok: true } };
    }
    if (a === 'auth.boot') {
      var rad = calcRadar(db);
      return {
        ok: true,
        data: {
          me: user,
          branding: { orgName: db.Settings[0].org_name, orgCode: db.Settings[0].org_code, orgAddress: db.Settings[0].org_address, orgPhone: db.Settings[0].org_phone || '', orgEmail: db.Settings[0].notif_email_account || '', orgLogo: db.Settings[0].org_logo || '', fiscalYear: db.Settings[0].fiscal_year },
          badge: {
            radarExpired: rad.filter(function (x) { return x.hari_sisa < 0; }).length,
            pendingPayment: db.Pembayaran.filter(function (x) { return x.Status === 'Menunggu'; }).length
          },
          strukTemplates: db.ST_Template
        }
      };
    }
    if (a === 'dash.summary') {
      var rad2 = calcRadar(db);
      var mt = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      function cm(arr, f) {
        (arr || []).forEach(function (r) {
          var dt = String(r[f] || '').trim(); if (!dt) return;
          var iso = dt.match(/^\d{4}-(\d{1,2})/);
          var m = iso ? parseInt(iso[1], 10) : (isNaN(new Date(dt).getTime()) ? 0 : new Date(dt).getMonth() + 1);
          if (m >= 1 && m <= 12) mt[m - 1]++;
        });
      }
      cm(db.SuratMasuk, 'tanggal'); cm(db.SuratKeluar, 'tanggal_terbit'); cm(db.SuratJalan, 'tanggal'); cm(db.EFaktur, 'tanggal_faktur');
      var dailyAct = {};
      function cd(arr, f) {
        (arr || []).forEach(function (r) {
          var dt = String(r[f] || '').trim(); if (!dt) return;
          var iso = dt.match(/^(\d{4}-\d{2}-\d{2})/);
          var key = iso ? iso[1] : (isNaN(new Date(dt).getTime()) ? '' : new Date(dt).toISOString().slice(0, 10));
          if (key) dailyAct[key] = (dailyAct[key] || 0) + 1;
        });
      }
      cd(db.SuratMasuk, 'tanggal'); cd(db.SuratKeluar, 'tanggal_terbit'); cd(db.SuratJalan, 'tanggal'); cd(db.EFaktur, 'tanggal_faktur'); cd(db.HistoryLog, 'timestamp');
      var expC = rad2.filter(function (x) { return x.hari_sisa < 0; }).length;
      var drfC = db.SuratKeluar.filter(function (x) { return String(x.status).toLowerCase() === 'draf'; }).length +
                 db.SuratJalan.filter(function (x) { return String(x.status).toLowerCase() === 'siap kirim'; }).length;
      var totAll = db.SuratMasuk.length + db.SuratKeluar.length + db.SuratJalan.length + db.KontrakKeluar.length + db.KontrakMasuk.length;
      var aktC = Math.max(0, totAll - drfC - expC);
      return {
        ok: true,
        data: {
          kpi: {
            suratMasuk: db.SuratMasuk.length, suratKeluar: db.SuratKeluar.length,
            suratJalan: db.SuratJalan.length, kontrakAktif: db.KontrakKeluar.length + db.KontrakMasuk.length,
            eFaktur: db.EFaktur.length,
            expiredCount: expC,
            warningCount: rad2.filter(function (x) { return x.hari_sisa >= 0 && x.hari_sisa <= 30; }).length
          },
          monthlyTrend: mt,
          dailyActivity: dailyAct,
          statusDist: { aktif: aktC, draf: drfC, expired: expC },
          radarTop10: rad2.slice(0, 10),
          recentLogs: db.HistoryLog.slice(-6).reverse()
        }
      };
    }
    if (a === 'suratMasuk.list') return { ok: true, data: db.SuratMasuk.slice().reverse() };
    if (a === 'suratMasuk.save') {
      if (p.id) {
        var idx = db.SuratMasuk.findIndex(function (x) { return x.id === p.id; });
        if (idx > -1) Object.assign(db.SuratMasuk[idx], p);
      } else {
        db.SuratMasuk.push(Object.assign({ id: uid('SM'), nomor_agenda: 'AGD-' + pad3(db.SuratMasuk.length + 1), status: 'Diterima', unit: user.unit, created_by: user.email }, p));
      }
      save(db); return { ok: true, data: p };
    }
    if (a === 'suratMasuk.delete') { db.SuratMasuk = db.SuratMasuk.filter(function (x) { return x.id !== p.id; }); save(db); return { ok: true, data: { deleted: p.id } }; }

    if (a === 'suratKeluar.list') return { ok: true, data: db.SuratKeluar.slice().reverse() };
    if (a === 'suratKeluar.create') {
      var kode = String(p.kode_jenis || 'SK').toUpperCase();
      var s = db.Settings[0];
      var d = new Date(p.tanggal_terbit || new Date().toISOString().slice(0, 10));
      var isBa = kode === 'BAP' || kode === 'BAST' || kode === 'BA' || kode === 'MNT';
      var seq = isBa ? ++s.counter_ba_retro : ++s.counter_global_sk;
      var nomor = pad3(seq) + '/' + kode + '/' + s.org_code + '/' + ROMAWI[d.getMonth()] + '/' + d.getFullYear();
      var qr = nomor + '|' + Math.floor(Date.now() / 1000) + '|' + p.perihal + '|DEMO_HMAC_VALID';
      var exp = new Date(d.getTime() + Number(p.expired_days || 365) * 86400000).toISOString().slice(0, 10);
      var rec = { id: uid('SK'), nomor: nomor, jenis: p.jenis || kode, kode_jenis: kode, tanggal_terbit: d.toISOString().slice(0, 10), perihal: p.perihal, tujuan: p.tujuan || '-', unit: user.unit, penerbit: p.penerbit || user.nama, status: ['SPN', 'SPP', 'SJ', 'INV', 'KWT', 'SPY', 'SU', 'BAP', 'BAST', 'NT'].indexOf(kode) > -1 ? 'Aktif' : 'Draf', file_path: p.file_path || '', detail_json: p.detail_json || '', qr_code_data: qr, expired_date: exp };
      db.SuratKeluar.push(rec);
      db.Archive.push(Object.assign({}, rec, { qr_code: qr, verifikasi_count: 0 }));
      db.HistoryLog.push({ id: uid('LOG'), action: 'CREATE', sheet_affected: 'SuratKeluar', field_changed: 'nomor', old_value: '', new_value: nomor, user_email: user.nama || user.username || user.email, timestamp: new Date().toISOString() });
      save(db); return { ok: true, data: rec };
    }
    if (a === 'suratKeluar.resetNomor') {
      if (String(user.role || '').toLowerCase() !== 'super admin') {
        return { ok: false, error: 'FORBIDDEN', message: 'Hanya Super Admin yang dapat mereset nomor surat keluar.' };
      }
      var sRst = db.Settings[0];
      var oldRst = (sRst.counter_global_sk || 0) + '/' + (sRst.counter_ba_retro || 0);
      sRst.counter_global_sk = Math.max(0, parseInt(p && p.global_sk !== undefined ? p.global_sk : 0, 10) || 0);
      sRst.counter_ba_retro = Math.max(0, parseInt(p && p.ba_retro !== undefined ? p.ba_retro : 0, 10) || 0);
      db.HistoryLog.push({ id: uid('LOG'), action: 'RESET_NOMOR', sheet_affected: 'Settings', field_changed: 'counter_global_sk,counter_ba_retro', old_value: oldRst, new_value: sRst.counter_global_sk + '/' + sRst.counter_ba_retro, user_email: user.nama || user.username || user.email, timestamp: new Date().toISOString() });
      save(db);
      return { ok: true, data: { counter_global_sk: sRst.counter_global_sk, counter_ba_retro: sRst.counter_ba_retro } };
    }
    if (a === 'suratKeluar.update') {
      var sk = db.SuratKeluar.find(function (x) { return x.id === p.id; });
      if (sk) Object.assign(sk, p);
      save(db); return { ok: true, data: sk };
    }
    if (a === 'suratKeluar.approve') {
      var sk2 = db.SuratKeluar.find(function (x) { return x.id === p.id; });
      if (sk2) { sk2.status = 'Aktif'; sk2.approval_by = user.email; }
      var arc2 = db.Archive.find(function (x) { return x.id === p.id; });
      if (arc2) arc2.status = 'Aktif';
      save(db); return { ok: true, data: sk2 };
    }
    if (a === 'suratKeluar.cancel') {
      var skC = db.SuratKeluar.find(function (x) { return x.id === p.id; });
      if (skC) skC.status = 'Dibatalkan';
      var arcC = db.Archive.find(function (x) { return x.id === p.id; });
      if (arcC) arcC.status = 'Dibatalkan';
      save(db); return { ok: true, data: skC };
    }
    if (a === 'suratKeluar.delete') { db.SuratKeluar = db.SuratKeluar.filter(function (x) { return x.id !== p.id; }); save(db); return { ok: true, data: { deleted: p.id } }; }

    if (a === 'barang.list') return { ok: true, data: db.TrackingBarang };
    if (a === 'barang.save') {
      if (p.id) { var b = db.TrackingBarang.find(function (x) { return x.id === p.id; }); if (b) Object.assign(b, p); }
      else db.TrackingBarang.push(Object.assign({ id: uid('BRG'), qty_reserved: 0, qty_shipped: 0 }, p));
      save(db); return { ok: true, data: p };
    }
    if (a === 'barang.delete') { db.TrackingBarang = db.TrackingBarang.filter(function (x) { return x.id !== p.id; }); save(db); return { ok: true, data: { deleted: p.id } }; }

    if (a === 'suratJalan.list') return { ok: true, data: db.SuratJalan.slice().reverse() };
    if (a === 'suratJalan.createBatch') {
      if (p.id) {
        var esj = db.SuratJalan.find(function (x) { return x.id === p.id; });
        if (esj) Object.assign(esj, p, { items_json: JSON.stringify(p.items || []) });
        save(db); return { ok: true, data: esj };
      }
      var s2 = db.Settings[0];
      var tgl = p.tanggal || new Date().toISOString().slice(0, 10);
      var dSj = new Date(tgl);
      var noSj = pad3(++s2.counter_sj_batch) + '/SJ/' + (s2.org_code || 'UMKM-BNI') + '/' + ROMAWI[dSj.getMonth()] + '/' + dSj.getFullYear();
      (p.items || []).forEach(function (it) {
        if (it.id) {
          var br = db.TrackingBarang.find(function (x) { return x.id === it.id; });
          if (br) { br.qty_stock = Math.max(0, Number(br.qty_stock) - Number(it.qty)); br.qty_shipped = Number(br.qty_shipped || 0) + Number(it.qty); }
        }
      });
      var sjRec = { id: uid('SJ'), nomor_sj: noSj, tanggal: tgl, items_json: JSON.stringify(p.items || []), penerima: p.penerima, alamat: p.alamat || '-', supir: p.supir || '-', kendaraan: p.kendaraan || '-', perihal: p.perihal || '', pejabat: p.pejabat || '', penanda_tangan: p.penanda_tangan || '', nama_penerima: p.nama_penerima || '', nama_mengetahui: p.nama_mengetahui || '', jabatan_mengetahui: p.jabatan_mengetahui || '', status: p.status || 'Siap Kirim', cetak_count: 0 };
      db.SuratJalan.push(sjRec);
      if (p.auto_nota) {
        var sNt = db.Settings[0];
        var seqNt = ++sNt.counter_global_sk;
        var dNt = new Date(tgl);
        var noNt = pad3(seqNt) + '/NT/' + sNt.org_code + '/' + ROMAWI[dNt.getMonth()] + '/' + dNt.getFullYear();
        var perNt = p.perihal || ('Nota Pengiriman ' + noSj + ' - ' + p.penerima);
        var qrNt = noNt + '|' + Math.floor(Date.now() / 1000) + '|' + perNt + '|DEMO_HMAC_VALID';
        var expNt = new Date(dNt.getTime() + 365 * 86400000).toISOString().slice(0, 10);
        var ntDetail = JSON.stringify({
          metode_bayar: 'Transfer Bank', status_bayar: 'Belum Lunas',
          alamat: p.alamat || '-', telp: p.telp || '', no_po: noSj,
          catatan: '1. Barang yang sudah dibeli tidak dapat dikembalikan atau ditukar tanpa persetujuan.\n2. Komplain kerusakan atau kekurangan barang maksimal 1x24 jam setelah barang diterima.\n3. Nota ini merupakan bukti pembayaran yang sah.',
          transfer: '', diskon: 0, dp: 0, dpp: 0, dpp_lainnya: 0, ppn: 0, use_ppn: false, subtotal: 0, total: 0,
          nama_penerima: p.nama_penerima || p.penerima || '', mengetahui: p.nama_mengetahui || '', ttd: p.penanda_tangan || '',
          items: (p.items || []).map(function (it) { return { nama: it.nama_material || it.deskripsi || '-', qty: Number(it.qty || 1), satuan: it.satuan || 'Unit', harga: Number(it.harga || 0), subtotal: Number(it.qty || 1) * Number(it.harga || 0) }; }),
          sumber_sj: noSj
        });
        var recNt = { id: uid('SK'), nomor: noNt, jenis: 'NT', kode_jenis: 'NT', tanggal_terbit: tgl, perihal: perNt, tujuan: p.penerima, unit: user.unit, penerbit: p.pejabat || user.nama, status: 'Aktif', file_path: '', detail_json: ntDetail, qr_code_data: qrNt, expired_date: expNt };
        db.SuratKeluar.push(recNt);
        db.Archive.push(Object.assign({}, recNt, { qr_code: qrNt, verifikasi_count: 0 }));
        db.HistoryLog.push({ id: uid('LOG'), action: 'CREATE', sheet_affected: 'SuratKeluar', field_changed: 'nomor', old_value: '', new_value: noNt + ' (Auto SJ)', user_email: user.nama || user.username || user.email, timestamp: new Date().toISOString() });
        sjRec.nota_nomor = noNt;
        sjRec.nota_id = recNt.id;
      }
      save(db); return { ok: true, data: sjRec };
    }
    if (a === 'suratJalan.resetNomor') {
      if (String(user.role || '').toLowerCase() !== 'super admin') {
        return { ok: false, error: 'FORBIDDEN', message: 'Hanya Super Admin yang dapat mereset nomor surat jalan batch.' };
      }
      var sSjRst = db.Settings[0];
      var oldSjRst = Number(sSjRst.counter_sj_batch || 0);
      sSjRst.counter_sj_batch = Math.max(0, parseInt(p && p.sj_batch !== undefined ? p.sj_batch : 0, 10) || 0);
      db.HistoryLog.push({ id: uid('LOG'), action: 'RESET_NOMOR', sheet_affected: 'Settings', field_changed: 'counter_sj_batch', old_value: String(oldSjRst), new_value: String(sSjRst.counter_sj_batch), user_email: user.nama || user.username || user.email, timestamp: new Date().toISOString() });
      save(db);
      return { ok: true, data: { counter_sj_batch: sSjRst.counter_sj_batch } };
    }
    if (a === 'suratJalan.cetak') {
      var sj = db.SuratJalan.find(function (x) { return x.id === p.id; });
      if (sj) { sj.cetak_count = Number(sj.cetak_count || 0) + 1; sj.status = 'Dikirim'; }
      save(db); return { ok: true, data: sj };
    }
    if (a === 'suratJalan.delete') { db.SuratJalan = db.SuratJalan.filter(function (x) { return x.id !== p.id; }); save(db); return { ok: true, data: { deleted: p.id } }; }

    if (a === 'kontrakKeluar.list') return { ok: true, data: db.KontrakKeluar.slice().reverse() };
    if (a === 'kontrakKeluar.save') {
      if (p.id) { var kk = db.KontrakKeluar.find(function (x) { return x.id === p.id; }); if (kk) Object.assign(kk, p); }
      else db.KontrakKeluar.push(Object.assign({ id: uid('KK'), nomor: 'KTR-OUT-' + pad3(db.KontrakKeluar.length + 1) + '/2026', status: 'Aktif' }, p));
      save(db); return { ok: true, data: p };
    }
    if (a === 'kontrakKeluar.delete') { db.KontrakKeluar = db.KontrakKeluar.filter(function (x) { return x.id !== p.id; }); save(db); return { ok: true, data: { deleted: p.id } }; }
    if (a === 'kontrakMasuk.list') return { ok: true, data: db.KontrakMasuk.slice().reverse() };
    if (a === 'kontrakMasuk.save') {
      if (p.id) { var km = db.KontrakMasuk.find(function (x) { return x.id === p.id; }); if (km) Object.assign(km, p); }
      else db.KontrakMasuk.push(Object.assign({ id: uid('KM'), status: 'Aktif' }, p));
      save(db); return { ok: true, data: p };
    }
    if (a === 'efaktur.list') return { ok: true, data: db.EFaktur.slice().reverse() };
    if (a === 'efaktur.save') {
      var dpp = p.dpp !== undefined && p.dpp !== '' ? Number(p.dpp) : Number(p.jumlah || 0);
      var dppL = p.dpp_lainnya !== undefined && p.dpp_lainnya !== '' ? Number(p.dpp_lainnya) : Math.round(dpp * 11 / 12);
      p.dpp = dpp; p.dpp_lainnya = dppL;
      p.ppn = p.ppn !== undefined && p.ppn !== '' ? Number(p.ppn) : Math.round(dppL * 0.12);
      if (p.id) { var ef = db.EFaktur.find(function (x) { return x.id === p.id; }); if (ef) Object.assign(ef, p); }
      else db.EFaktur.push(Object.assign({ id: uid('EFK'), status_coretax: 'Normal' }, p));
      save(db); return { ok: true, data: p };
    }
    if (a === 'efaktur.delete') { db.EFaktur = db.EFaktur.filter(function (x) { return x.id !== p.id; }); save(db); return { ok: true, data: { deleted: p.id } }; }
    if (a === 'arsipPenting.list') return { ok: true, data: db.ArsipPenting.slice().reverse() };
    if (a === 'arsipPenting.save') {
      if (p.id) { var ar = db.ArsipPenting.find(function (x) { return x.id === p.id; }); if (ar) Object.assign(ar, p); }
      else db.ArsipPenting.push(Object.assign({ id: uid('ARS'), kode_arsip: 'ARS-' + pad3(db.ArsipPenting.length + 1), status: 'Aktif' }, p));
      save(db); return { ok: true, data: p };
    }

    if (a === 'radar.list') return { ok: true, data: calcRadar(db) };
    if (a === 'archive.search') {
      var q = String(p.query || '').toLowerCase();
      var st = String(p.status || '').toLowerCase();
      return { ok: true, data: db.Archive.filter(function (r) {
        return (!q || String(r.nomor + ' ' + r.perihal + ' ' + r.jenis).toLowerCase().indexOf(q) > -1) &&
               (!st || String(r.status).toLowerCase() === st);
      }).reverse() };
    }
    if (a === 'laporan.bulanan') {
      var bln = p.bulan || new Date().toISOString().slice(0, 7);
      return { ok: true, data: { bulan: bln, ringkasan: { suratMasuk: db.SuratMasuk.length, suratKeluar: db.SuratKeluar.length, suratJalan: db.SuratJalan.length, eFaktur: db.EFaktur.length }, detail: { suratKeluar: db.SuratKeluar } } };
    }
    if (a === 'public.stats') {
      var rLive = calcRadar(db);
      var lSk = db.SuratKeluar.length ? db.SuratKeluar[db.SuratKeluar.length - 1] : null;
      return { ok: true, data: { lastNomor: lSk ? lSk.nomor : '', lastPerihal: lSk ? lSk.perihal : '', suratMasuk: db.SuratMasuk.length, suratKeluar: db.SuratKeluar.length, kontrakAktif: db.KontrakKeluar.length + db.KontrakMasuk.length, radarTenggat: rLive.length } };
    }
    if (a === 'verifyQR') {
      var rawQ = String(p.qr_data || '').trim();
      var nomorQ = rawQ.split('|')[0].trim();
      var found = db.Archive.find(function (r) { return String(r.nomor).toUpperCase() === nomorQ.toUpperCase(); });
      if (!found && rawQ.length >= 6) {
        var cUp = rawQ.toUpperCase();
        found = db.Archive.find(function (r) {
          var qp = String(r.qr_code || '').split('|');
          return String(qp[qp.length - 1] || '').toUpperCase().indexOf(cUp) === 0;
        });
      }
      if (!found) return { ok: true, data: { valid: false, nomor: nomorQ, message: 'Dokumen tidak ditemukan di Arsip.' } };
      var skF = db.SuratKeluar.find(function (x) { return String(x.nomor).toUpperCase() === String(found.nomor).toUpperCase(); });
      return { ok: true, data: { valid: true, nomor: found.nomor, jenis: found.jenis, tanggal_terbit: found.tanggal_terbit, perihal: found.perihal, tujuan: (skF && skF.tujuan) || found.tujuan || '-', penerbit: found.penerbit, status: found.status, expired_date: found.expired_date } };
    }

    if (a === 'de.template.list') return { ok: true, data: db.DE_Template };
    if (a === 'tpl.list') {
      db.TemplateDesain = db.TemplateDesain || [];
      return { ok: true, data: p.jenis ? db.TemplateDesain.filter(function (t) { return t.Jenis === p.jenis; }) : db.TemplateDesain };
    }
    if (a === 'tpl.save') {
      db.TemplateDesain = db.TemplateDesain || [];
      var idT = p.TemplateID || uid('TPL');
      var recT = Object.assign({ TemplateID: idT, Aktif: db.TemplateDesain.filter(function (t) { return t.Jenis === p.Jenis; }).length === 0 ? 'YA' : 'TIDAK', DiperbaruiPada: new Date().toISOString() }, p);
      var idxT = db.TemplateDesain.findIndex(function (t) { return t.TemplateID === idT; });
      if (idxT > -1) db.TemplateDesain[idxT] = recT; else db.TemplateDesain.push(recT);
      save(db); return { ok: true, data: recT };
    }
    if (a === 'tpl.setAktif') {
      db.TemplateDesain = db.TemplateDesain || [];
      var tgt = db.TemplateDesain.find(function (t) { return t.TemplateID === p.TemplateID; });
      if (tgt) db.TemplateDesain.filter(function (t) { return t.Jenis === tgt.Jenis; }).forEach(function (t) { t.Aktif = t.TemplateID === tgt.TemplateID ? 'YA' : 'TIDAK'; });
      save(db); return { ok: true, data: { aktif: p.TemplateID } };
    }
    if (a === 'tpl.delete') {
      db.TemplateDesain = (db.TemplateDesain || []).filter(function (t) { return t.TemplateID !== p.TemplateID; });
      save(db); return { ok: true, data: { deleted: p.TemplateID } };
    }
    if (a === 'file.getDataUrl') return { ok: true, data: { dataUrl: p.url || '' } };
    if (a === 'doc.studioData') {
      db.TemplateDesain = db.TemplateDesain || [];
      var jn = String(p.jenis || 'SURAT_KELUAR').toUpperCase();
      var ukMap = { SURAT_KELUAR: [210, 297], SURAT_JALAN: [210, 297], TAGIHAN: [210, 148], LABEL: [70, 35] };
      var rList = [];
      if (jn === 'SURAT_KELUAR') rList = db.SuratKeluar.map(function (r) { return { id: r.id, nomor: r.nomor, jenis: r.jenis, kode_jenis: r.kode_jenis, tanggal: r.tanggal_terbit, perihal: r.perihal, tujuan: r.tujuan, penerbit: r.penerbit, status: r.status, qr: r.qr_code_data || r.nomor }; });
      else if (jn === 'SURAT_JALAN' || jn === 'LABEL') rList = db.SuratJalan.map(function (r) { return { id: r.id, nomor: r.nomor_sj, tanggal: r.tanggal, penerima: r.penerima, alamat: r.alamat, kendaraan: r.kendaraan, supir: r.supir, perihal: r.perihal || ('Pengiriman ke ' + r.penerima), status: r.status, qr: r.nomor_sj }; });
      else if (jn === 'TAGIHAN') rList = db.Tagihan.map(function (r) { return { id: r.TagihanID, nomor: r.TagihanID, nama: r.SubjekNama, tagihan: r.NamaTagihan, nominal: 'Rp ' + Number(r.Jumlah || 0).toLocaleString('id-ID'), status: r.Status, keterangan: r.Keterangan || '-', tanggal: r.TanggalTerbit, qr: r.TagihanID }; });
      var tList = db.TemplateDesain.filter(function (t) { return t.Jenis === jn; });
      return { ok: true, data: { jenis: jn, ukuran: ukMap[jn] || [210, 297], rows: rList, templates: tList, templateAktif: tList.find(function (t) { return t.Aktif === 'YA'; }) || tList[0] || null, orgName: (db.Settings[0] && db.Settings[0].org_name) || 'PT UMKM BNI SEJAHTERA', orgAddress: (db.Settings[0] && db.Settings[0].org_address) || '' } };
    }
    if (a === 'de.pejabat.save') {
      if (p.id) {
        var ep = db.DE_Pejabat.find(function (x) { return x.id === p.id; });
        if (ep) Object.assign(ep, p);
        save(db); return { ok: true, data: ep };
      }
      var pjb = { id: uid('PJB'), nama: p.nama, gelar: p.gelar || '', nip: p.nip || '', jabatan: p.jabatan, email: p.email, ttd_url: p.ttd_url || '', barcode_url: p.barcode_url || '', aktif: 'YA' };
      db.DE_Pejabat.push(pjb); save(db); return { ok: true, data: pjb };
    }
    if (a === 'de.pejabat.delete') { db.DE_Pejabat = db.DE_Pejabat.filter(function (x) { return x.id !== p.id; }); save(db); return { ok: true, data: { deleted: p.id } }; }
    if (a === 'de.template.pindai') {
      var fields = [{ key: 'PERIHAL', label: 'Perihal Dokumen', type: 'text' }, { key: 'TUJUAN', label: 'Tujuan', type: 'text' }, { key: 'ISI', label: 'Isi Surat', type: 'textarea' }];
      if (p.sampleText) {
        var ms = String(p.sampleText).match(/\{\{\s*([A-Z0-9_]+)\s*\}\}/g) || [];
        if (ms.length) fields = ms.map(function (m) { var k = m.replace(/\{\{|\}\}/g, '').trim(); return { key: k, label: k.replace(/_/g, ' '), type: /ISI|CATATAN/i.test(k) ? 'textarea' : 'text' }; });
      }
      var tplNew = { id: uid('TPL'), kode: p.kode || 'TPL-NEW', nama: p.nama, modul: 'SuratKeluar', engine: p.engine || 'docs', fileId: p.fileId || 'MANUAL', bidang: JSON.stringify(fields), versi: 1, aktif: 'YA' };
      db.DE_Template.push(tplNew); save(db); return { ok: true, data: tplNew };
    }
    if (a === 'de.pejabat.list') return { ok: true, data: db.DE_Pejabat };
    if (a === 'de.dokumen.list') return { ok: true, data: db.DE_Dokumen.slice().reverse() };
    if (a === 'de.dokumen.buat') {
      var doc = { id: uid('DED'), templateId: p.templateId, versi: 1, nomor: '', status: 'MENUNGGU_TTD', dataIsian: JSON.stringify(p.dataIsian || {}), kodeVerifikasi: uid('QR'), dibuat: new Date().toISOString(), oleh: user.email };
      db.DE_Dokumen.push(doc); save(db); return { ok: true, data: doc };
    }
    if (a === 'de.dokumen.terbitkan') {
      var ddoc = db.DE_Dokumen.find(function (x) { return x.id === p.dokumenId; });
      if (ddoc) { ddoc.status = 'TERBIT'; ddoc.nomor = 'DOC-' + pad3(++db.Settings[0].counter_global_sk) + '/UMKM-BNI/XII/2026'; ddoc.terbit = new Date().toISOString(); }
      save(db); return { ok: true, data: ddoc };
    }

    if (a === 'billing.list') return { ok: true, data: db.Tagihan.slice().reverse() };
    if (a === 'billing.pending') return { ok: true, data: db.Pembayaran.filter(function (x) { return x.Status === 'Menunggu'; }) };
    if (a === 'billing.payments') return { ok: true, data: db.Pembayaran.slice().reverse() };
    if (a === 'billing.genBatch') {
      var tg = { TagihanID: uid('TGH'), SubjekID: 'SUB-NEW', SubjekNama: p.SubjekNama, SubjekHP: p.SubjekHP || '', AdminHP: p.AdminHP || '', Jenis: p.Jenis || 'Bulanan', Periode: p.Periode || '2026-12', KodeTagihan: p.Periode || '2026-12', NamaTagihan: p.NamaTagihan || 'Tagihan Layanan', JumlahAsal: Number(p.JumlahAsal), Potongan: 0, Jumlah: Number(p.JumlahAsal), Keterangan: p.Keterangan || '', Catatan: p.Catatan || '', file_path: p.file_path || '', items_json: JSON.stringify(p.items || []), Status: 'Belum Bayar', TanggalTerbit: new Date().toISOString().slice(0, 10), JatuhTempo: p.JatuhTempo || '2026-12-25' };
      db.Tagihan.push(tg); save(db); return { ok: true, data: [tg] };
    }
    if (a === 'billing.submitProof') {
      var grp = uid('PBY');
      (p.tagihanIds || []).forEach(function (tid, idx) {
        var t = db.Tagihan.find(function (x) { return x.TagihanID === tid; });
        if (t) {
          t.Status = 'Menunggu Verifikasi';
          db.Pembayaran.push({ PembayaranID: idx === 0 ? grp : uid('PBY'), TagihanID: tid, SubjekID: t.SubjekID, Jumlah: t.Jumlah, Metode: p.Metode || 'Transfer BNI', NoReferensi: p.NoReferensi || '-', Status: 'Menunggu', TanggalBayar: new Date().toISOString().slice(0, 10), GrupBayar: grp, NoKwitansi: '' });
        }
      });
      save(db); return { ok: true, data: { grupBayar: grp } };
    }
    if (a === 'billing.verifyPayment') {
      var noKw = p.terima !== false ? ('KW-2026-' + ('000000' + (db.Pembayaran.length + 1)).slice(-6)) : '';
      db.Pembayaran.filter(function (x) { return x.GrupBayar === p.grupBayar; }).forEach(function (pb) {
        pb.Status = p.terima !== false ? 'Terverifikasi' : 'Ditolak';
        pb.NoKwitansi = noKw;
        var t = db.Tagihan.find(function (x) { return x.TagihanID === pb.TagihanID; });
        if (t) t.Status = p.terima !== false ? 'Lunas' : 'Belum Bayar';
      });
      save(db); return { ok: true, data: { noKwitansi: noKw } };
    }
    if (a === 'discount.list') return { ok: true, data: db.PotonganTagihan };

    if (a === 'crm.list') return { ok: true, data: db.CRM_Kontak.slice().reverse() };
    if (a === 'crm.save') { db.CRM_Kontak.push(Object.assign({ KontakID: uid('KTK'), StatusWA: 'Terdaftar', OptOut: 'TIDAK', JumlahPesan: 0 }, p)); save(db); return { ok: true, data: p }; }
    if (a === 'notif.antrian') return { ok: true, data: db.AntrianNotif.slice().reverse() };
    if (a === 'notif.blast') {
      var cnt = db.CRM_Kontak.filter(function (k) { return k.OptOut !== 'YA'; }).length;
      db.AntrianNotif.push({ AntrianID: uid('ANT'), Kanal: 'WA', Tujuan: '62812xxx', NamaPenerima: cnt + ' Kontak', Pesan: p.Pesan, Event: 'BLAST_WA', Status: 'Antri', DibuatPada: new Date().toISOString() });
      save(db); return { ok: true, data: { queued: cnt } };
    }

    if (a === 'struk.list') return { ok: true, data: db.ST_Template };
    if (a === 'struk.simpan') {
      var st2 = db.ST_Template.find(function (x) { return x.id === p.id; });
      if (st2) Object.assign(st2, p); else db.ST_Template.push(Object.assign({ id: uid('STR'), aktif: 'YA' }, p));
      save(db); return { ok: true, data: p };
    }

    if (a === 'history.list') return { ok: true, data: db.HistoryLog.slice().reverse() };
    if (a === 'users.list') return { ok: true, data: db.Users };
    if (a === 'users.save') {
      if (p.id) { var u = db.Users.find(function (x) { return x.id === p.id; }); if (u) Object.assign(u, p); }
      else db.Users.push(Object.assign({ id: uid('USR'), aktif: 'YA', created_at: new Date().toISOString().slice(0, 10) }, p));
      save(db); return { ok: true, data: p };
    }
    if (a === 'users.delete') { db.Users = db.Users.filter(function (x) { return x.id !== p.id; }); save(db); return { ok: true, data: { deleted: p.id } }; }
    if (a === 'settings.get') return { ok: true, data: Object.assign({ notif_email_account: '', root_folder_id: '', uploads_folder_id: '', exports_folder_id: '', spreadsheet_id: 'DEMO-SPREADSHEET-ID' }, db.Settings[0]) };
    if (a === 'settings.save') { Object.assign(db.Settings[0], p); save(db); return { ok: true, data: Object.assign({ spreadsheet_id: 'DEMO-SPREADSHEET-ID' }, db.Settings[0]) }; }
    if (a === 'rahasia.get') return { ok: true, data: { FONNTE_TOKEN: { ada: false, samar: '' }, GOOGLE_CLIENT_ID: { ada: false, samar: '' } } };
    if (a === 'rahasia.simpan') return { ok: true, data: { kunci: p.kunci, ada: true, samar: 'DEMO••••••XYZ' } };
    if (a === 'akses.get') {
      db.AksesPeran = db.AksesPeran || {};
      var fList = [
        { id: 'dashboard', label: 'Dashboard Ringkasan', menu: ['dashboard'], ubah: false },
        { id: 'surat-masuk', label: 'Surat Masuk', menu: ['surat-masuk'], ubah: true },
        { id: 'surat-keluar', label: 'Surat Keluar, Nota & Doc Engine', menu: ['surat-keluar'], ubah: true },
        { id: 'surat-jalan', label: 'Surat Jalan Batch', menu: ['surat-jalan'], ubah: true },
        { id: 'studio-dokumen', label: 'Studio Dokumen Massal', menu: ['studio-dokumen'], ubah: true },
        { id: 'kontrak-keluar', label: 'Kontrak Keluar', menu: ['kontrak-keluar'], ubah: true },
        { id: 'kontrak-masuk', label: 'Kontrak Masuk', menu: ['kontrak-masuk'], ubah: true },
        { id: 'e-faktur', label: 'E-Faktur (Coretax)', menu: ['e-faktur'], ubah: true },
        { id: 'arsip-penting', label: 'Arsip Penting', menu: ['arsip-penting'], ubah: true },
        { id: 'archive-search', label: 'Archive Search', menu: ['archive-search'], ubah: false },
        { id: 'verifikasi-qr', label: 'Verifikasi QR', menu: ['verifikasi-qr'], ubah: false },
        { id: 'tagihan', label: 'Tagihan & Pembayaran', menu: ['tagihan'], ubah: true },
        { id: 'crm-notif', label: 'CRM & Notifikasi WA', menu: ['crm-notif'], ubah: true },
        { id: 'laporan-bulanan', label: 'Laporan & Ekspor', menu: ['laporan-bulanan'], ubah: false },
        { id: 'history-log', label: 'History Log', menu: ['history-log'], ubah: false }
      ];
      var subList = ['Admin', 'Staf Administrasi', 'Staf Gudang'].map(function (rl) {
        var bw = {};
        fList.forEach(function (f) { bw[f.id] = rl === 'Staf Gudang' ? (['dashboard', 'surat-jalan', 'archive-search'].indexOf(f.id) > -1 ? 'crud' : 'tidak') : (f.ubah ? 'crud' : 'baca'); });
        return { id: rl, nama: rl, anggota: db.Users.filter(function (u) { return u.role === rl; }).length, bawaan: bw };
      });
      return { ok: true, data: { mode: 'peran', kebal: ['Super Admin'], fitur: fList, subjek: subList, atur: db.AksesPeran } };
    }
    if (a === 'akses.simpan') {
      db.AksesPeran = db.AksesPeran || {};
      Object.keys(p.atur || {}).forEach(function (k) {
        if (p.atur[k] === null) delete db.AksesPeran[k];
        else db.AksesPeran[k] = p.atur[k];
      });
      save(db); return { ok: true, data: { ok: true, atur: db.AksesPeran } };
    }
    if (a === 'migrasi.jalankan') return { ok: true, data: { sheet: p.sheetName, dryRun: p.dryRun, totalSumber: 12, inserted: 12, skipped: 0 } };
    if (a === 'cache.clear') return { ok: true, data: { cleared: true } };
    if (a === 'system.clearModule') {
      var modMap = {
        'Surat Masuk': ['SuratMasuk'], 'Surat Keluar': ['SuratKeluar'], 'Surat Jalan': ['SuratJalan'],
        'Tracking Barang': ['TrackingBarang'], 'Kontrak Keluar': ['KontrakKeluar'], 'Kontrak Masuk': ['KontrakMasuk'],
        'E-Faktur': ['EFaktur'], 'Arsip Penting': ['ArsipPenting'], 'Archive Search': ['Archive'],
        'Tagihan & Pembayaran': ['Tagihan', 'Pembayaran', 'PotonganTagihan'],
        'CRM & Notifikasi WA': ['CRM_Kontak', 'AntrianNotif'], 'History Log': ['HistoryLog']
      };
      (modMap[p.moduleName] || []).forEach(function (k) { db[k] = []; });
      save(db); return { ok: true, data: { moduleName: p.moduleName } };
    }
    if (a === 'system.resetAll') {
      ['SuratMasuk', 'SuratKeluar', 'SuratJalan', 'TrackingBarang', 'KontrakKeluar', 'KontrakMasuk',
       'EFaktur', 'ArsipPenting', 'Archive', 'HistoryLog', 'DE_Template', 'DE_Pejabat', 'DE_Dokumen',
       'Tagihan', 'Pembayaran', 'PotonganTagihan', 'CRM_Kontak', 'AntrianNotif', 'ST_Template'].forEach(function (k) { db[k] = []; });
      if (db.Settings[0]) { db.Settings[0].counter_global_sk = 0; db.Settings[0].counter_ba_retro = 0; db.Settings[0].counter_sj_batch = 0; }
      save(db); return { ok: true, data: { reset: true } };
    }

    return { ok: true, data: [] };
  }

  window.MOCK_GAS = {
    handle: function (req) {
      return new Promise(function (resolve) {
        setTimeout(function () {
          var t0 = Date.now();
          if (req.action === 'batch') {
            var resList = (req.payload.calls || []).map(function (c) {
              return execOne({ action: c.action, payload: c.payload || {} });
            });
            resolve({ ok: true, data: resList, ms: Date.now() - t0, v: '3.5.1-demo' });
          } else {
            var r = execOne(req);
            if (r.ok && req.payload && req.payload._sesudah) {
              r.sesudah = req.payload._sesudah.map(function (c) {
                return execOne({ action: c[0], payload: c[1] || {} });
              });
            }
            r.ms = Date.now() - t0;
            r.v = '3.5.1-demo';
            resolve(r);
          }
        }, 45);
      });
    }
  };
})();
