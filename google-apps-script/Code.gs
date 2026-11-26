/**
 * ============================================================================
 * GOOGLE APPS SCRIPT — BACKEND GOOGLE SHEETS UNTUK UNDANGAN DIGITAL KAMPUS
 * ============================================================================
 * Cara pasang (1x saja, gratis):
 * 1. Buka Google Sheets Anda (bisa yang terhubung dengan Google Form).
 * 2. Klik menu: Extensions -> Apps Script.
 * 3. Hapus isi awal, lalu tempel seluruh kode file ini dan klik Save.
 * 4. Pilih fungsi `setupSheets` di toolbar atas -> klik Run (1x saja)
 *    untuk otomatis membuat 6 tab: acara, guests, rsvps, wishes, gifts, checklist_items.
 * 5. Klik Deploy -> New deployment -> pilih Type: Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Salin Web App URL yang muncul, lalu tempel ke Environment Variables Vercel
 *    dengan nama: GOOGLE_SHEETS_WEBAPP_URL
 * ============================================================================
 */

const SHEET_HEADERS = {
  licenses: ["code", "paket", "status", "used_by_slug", "used_at"],
  acara: [
    "slug",
    "paket",
    "jenis_acara",
    "tema",
    "nama",
    "gelar",
    "nim",
    "kampus",
    "fakultas",
    "jurusan",
    "pembuka",
    "tanggal_iso",
    "tanggal_teks",
    "jam",
    "sesi_wisuda",
    "tempat",
    "ruang_sidang",
    "link_ruang_online",
    "alamat",
    "google_maps_url",
    "judul_proposal",
    "judul_penelitian",
    "abstrak",
    "label_dokumen",
    "url_dokumen",
    "pembimbing",
    "penguji",
    "foto_utama",
    "caption_foto_utama",
    "foto_tambahan",
    "dress_code",
    "catatan_tamu",
    "aturan_ruangan_sidang",
    "amplop_aktif",
    "amplop_catatan",
    "amplop_rekening",
    "musik_judul",
    "musik_url",
    "kode_akses",
  ],
  guests: [
    "id",
    "event_slug",
    "nama",
    "kategori",
    "status_undangan",
    "nomor_wa",
    "created_at",
  ],
  rsvps: [
    "id",
    "event_slug",
    "nama",
    "jumlah_orang",
    "status",
    "pesan",
    "created_at",
  ],
  wishes: ["id", "event_slug", "nama", "ucapan", "tampil", "created_at"],
  gifts: [
    "id",
    "event_slug",
    "nama_pemberi",
    "bentuk",
    "jumlah_atau_keterangan",
    "created_at",
  ],
  checklist_items: ["id", "event_slug", "teks", "selesai", "created_at"],
};

function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(SHEET_HEADERS).forEach((name) => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
    }
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(SHEET_HEADERS[name]);
    }
  });
}

function getOrCreateSheet(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(SHEET_HEADERS[name]);
  }
  return sheet;
}

function readRowsAsObjects(sheetName) {
  const sheet = getOrCreateSheet(sheetName);
  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];
  const headers = values[0].map((h) => String(h).trim());
  const result = [];
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = row[j];
    }
    result.push(obj);
  }
  return result;
}

function jsonOut(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    const resource = String(params.resource || "").trim();
    const slug = String(params.slug || "").trim().toLowerCase();

    if (resource === "license_verify") {
      const code = String(params.code || "").trim().toUpperCase();
      const rows = readRowsAsObjects("licenses");
      const found = rows.find(
        (r) => String(r.code || "").trim().toUpperCase() === code
      );
      if (!found) {
        return jsonOut({
          ok: true,
          data: { valid: false, error: "Kode lisensi tidak ditemukan." },
        });
      }
      if (String(found.status || "").toLowerCase().trim() === "used") {
        return jsonOut({
          ok: true,
          data: {
            valid: false,
            error: "Kode lisensi sudah pernah digunakan.",
          },
        });
      }
      return jsonOut({
        ok: true,
        data: {
          valid: true,
          paket:
            String(found.paket || "").toLowerCase().trim() === "plus"
              ? "plus"
              : "biasa",
        },
      });
    }

    if (resource === "acara") {
      const rows = readRowsAsObjects("acara");
      if (slug) {
        const found = rows.find(
          (r) => String(r.slug || "").trim().toLowerCase() === slug
        );
        return jsonOut({ ok: true, data: found || null });
      }
      return jsonOut({ ok: true, data: rows });
    }

    if (resource === "guests") {
      const rows = readRowsAsObjects("guests")
        .filter((r) => String(r.event_slug || "").trim().toLowerCase() === slug)
        .map((r) => ({
          id: String(r.id),
          nama: String(r.nama),
          kategori: String(r.kategori || "lainnya"),
          statusUndangan: String(r.status_undangan || "belum_dikirim"),
          nomorWa: String(r.nomor_wa || ""),
          createdAt: String(r.created_at || ""),
        }))
        .reverse();
      return jsonOut({ ok: true, data: rows });
    }

    if (resource === "rsvps") {
      const rows = readRowsAsObjects("rsvps")
        .filter((r) => String(r.event_slug || "").trim().toLowerCase() === slug)
        .map((r) => ({
          id: String(r.id),
          nama: String(r.nama),
          jumlahOrang: Number(r.jumlah_orang || 0),
          status: String(r.status || "hadir"),
          pesan: String(r.pesan || ""),
          createdAt: String(r.created_at || ""),
        }))
        .reverse();
      return jsonOut({ ok: true, data: rows });
    }

    if (resource === "wishes") {
      const includeAll = String(params.all || "") === "1";
      let rows = readRowsAsObjects("wishes")
        .filter((r) => String(r.event_slug || "").trim().toLowerCase() === slug)
        .map((r) => ({
          id: String(r.id),
          nama: String(r.nama),
          ucapan: String(r.ucapan),
          tampil:
            r.tampil === true ||
            String(r.tampil).toLowerCase() === "true" ||
            String(r.tampil) === "1",
          createdAt: String(r.created_at || ""),
        }))
        .reverse();
      if (!includeAll) {
        rows = rows.filter((w) => w.tampil);
      }
      return jsonOut({ ok: true, data: rows });
    }

    if (resource === "gifts") {
      const rows = readRowsAsObjects("gifts")
        .filter((r) => String(r.event_slug || "").trim().toLowerCase() === slug)
        .map((r) => ({
          id: String(r.id),
          namaPemberi: String(r.nama_pemberi),
          bentuk: String(r.bentuk),
          jumlahAtauKeterangan: String(r.jumlah_atau_keterangan),
          createdAt: String(r.created_at || ""),
        }))
        .reverse();
      return jsonOut({ ok: true, data: rows });
    }

    if (resource === "checklist") {
      const rows = readRowsAsObjects("checklist_items")
        .filter((r) => String(r.event_slug || "").trim().toLowerCase() === slug)
        .map((r) => ({
          id: String(r.id),
          teks: String(r.teks),
          selesai:
            r.selesai === true ||
            String(r.selesai).toLowerCase() === "true" ||
            String(r.selesai) === "1",
          createdAt: String(r.created_at || ""),
        }));
      return jsonOut({ ok: true, data: rows });
    }

    return jsonOut({ ok: false, error: "Resource tidak dikenal." });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function findRowIndex(sheet, id, slug) {
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (
      String(values[i][0]) === String(id) &&
      String(values[i][1]).trim().toLowerCase() === String(slug).trim().toLowerCase()
    ) {
      return i + 1; // 1-indexed sheet row
    }
  }
  return -1;
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const resource = String(body.resource || "");
    const action = String(body.action || "");
    const p = body.payload || {};
    const slug = String(p.slug || "").trim().toLowerCase();

    if (resource === "license_redeem" && action === "create") {
      const code = String(p.code || "").trim().toUpperCase();
      const targetSlug = String(p.slug || "").trim().toLowerCase();
      const licSheet = getOrCreateSheet("licenses");
      const licValues = licSheet.getDataRange().getValues();
      let licRowIdx = -1;
      let licPaket = "biasa";
      for (let i = 1; i < licValues.length; i++) {
        if (String(licValues[i][0] || "").trim().toUpperCase() === code) {
          licRowIdx = i + 1;
          licPaket =
            String(licValues[i][1] || "").toLowerCase().trim() === "plus"
              ? "plus"
              : "biasa";
          if (String(licValues[i][2] || "").toLowerCase().trim() === "used") {
            return jsonOut({ ok: false, error: "Kode lisensi sudah digunakan." });
          }
          break;
        }
      }
      if (licRowIdx === -1) {
        return jsonOut({ ok: false, error: "Kode lisensi tidak ditemukan." });
      }

      const acaraSheet = getOrCreateSheet("acara");
      const existingAcara = readRowsAsObjects("acara").find(
        (r) => String(r.slug || "").trim().toLowerCase() === targetSlug
      );
      if (existingAcara) {
        return jsonOut({
          ok: false,
          error: "Nama link /" + targetSlug + " sudah digunakan. Pilih nama lain.",
        });
      }

      const headers = SHEET_HEADERS.acara;
      const newRow = headers.map((h) => {
        if (h === "slug") return targetSlug;
        if (h === "paket") return licPaket;
        return p[h] !== undefined ? p[h] : "";
      });
      acaraSheet.appendRow(newRow);

      licSheet
        .getRange(licRowIdx, 3, 1, 3)
        .setValues([["used", targetSlug, new Date().toISOString()]]);

      return jsonOut({
        ok: true,
        data: { slug: targetSlug, paket: licPaket },
      });
    }

    if (resource === "guests") {
      const sheet = getOrCreateSheet("guests");
      if (action === "create") {
        sheet.appendRow([
          p.id,
          slug,
          p.nama,
          p.kategori || "lainnya",
          p.statusUndangan || "belum_dikirim",
          p.nomorWa || "",
          p.createdAt || new Date().toISOString(),
        ]);
        return jsonOut({ ok: true, data: p });
      }
      const rowIdx = findRowIndex(sheet, p.id, slug);
      if (rowIdx === -1) return jsonOut({ ok: false, error: "Tamu tidak ditemukan." });
      if (action === "delete") {
        sheet.deleteRow(rowIdx);
        return jsonOut({ ok: true, data: { ok: true } });
      }
      if (action === "update") {
        const cur = sheet.getRange(rowIdx, 1, 1, 7).getValues()[0];
        const nextNama = p.nama !== undefined ? p.nama : cur[2];
        const nextKat = p.kategori !== undefined ? p.kategori : cur[3];
        const nextStatus = p.statusUndangan !== undefined ? p.statusUndangan : cur[4];
        const nextWa = p.nomorWa !== undefined ? p.nomorWa : cur[5];
        sheet.getRange(rowIdx, 3, 1, 4).setValues([[nextNama, nextKat, nextStatus, nextWa]]);
        return jsonOut({
          ok: true,
          data: {
            id: String(cur[0]),
            nama: String(nextNama),
            kategori: String(nextKat),
            statusUndangan: String(nextStatus),
            nomorWa: String(nextWa),
            createdAt: String(cur[6]),
          },
        });
      }
    }

    if (resource === "rsvps" && action === "create") {
      const sheet = getOrCreateSheet("rsvps");
      sheet.appendRow([
        p.id,
        slug,
        p.nama,
        Number(p.jumlahOrang || 0),
        p.status || "hadir",
        p.pesan || "",
        p.createdAt || new Date().toISOString(),
      ]);
      return jsonOut({ ok: true, data: p });
    }

    if (resource === "wishes") {
      const sheet = getOrCreateSheet("wishes");
      if (action === "create") {
        sheet.appendRow([
          p.id,
          slug,
          p.nama,
          p.ucapan,
          true,
          p.createdAt || new Date().toISOString(),
        ]);
        return jsonOut({ ok: true, data: p });
      }
      if (action === "update") {
        const rowIdx = findRowIndex(sheet, p.id, slug);
        if (rowIdx === -1) return jsonOut({ ok: false, error: "Ucapan tidak ditemukan." });
        sheet.getRange(rowIdx, 5).setValue(Boolean(p.tampil));
        const cur = sheet.getRange(rowIdx, 1, 1, 6).getValues()[0];
        return jsonOut({
          ok: true,
          data: {
            id: String(cur[0]),
            nama: String(cur[2]),
            ucapan: String(cur[3]),
            tampil: Boolean(cur[4]),
            createdAt: String(cur[5]),
          },
        });
      }
    }

    if (resource === "gifts") {
      const sheet = getOrCreateSheet("gifts");
      if (action === "create") {
        sheet.appendRow([
          p.id,
          slug,
          p.namaPemberi,
          p.bentuk,
          p.jumlahAtauKeterangan,
          p.createdAt || new Date().toISOString(),
        ]);
        return jsonOut({ ok: true, data: p });
      }
      if (action === "delete") {
        const rowIdx = findRowIndex(sheet, p.id, slug);
        if (rowIdx !== -1) sheet.deleteRow(rowIdx);
        return jsonOut({ ok: true, data: { ok: true } });
      }
    }

    if (resource === "checklist") {
      const sheet = getOrCreateSheet("checklist_items");
      if (action === "create") {
        sheet.appendRow([
          p.id,
          slug,
          p.teks,
          false,
          p.createdAt || new Date().toISOString(),
        ]);
        return jsonOut({ ok: true, data: p });
      }
      const rowIdx = findRowIndex(sheet, p.id, slug);
      if (rowIdx === -1) return jsonOut({ ok: false, error: "Item tidak ditemukan." });
      if (action === "delete") {
        sheet.deleteRow(rowIdx);
        return jsonOut({ ok: true, data: { ok: true } });
      }
      if (action === "update") {
        const cur = sheet.getRange(rowIdx, 1, 1, 5).getValues()[0];
        const nextTeks = p.teks !== undefined ? p.teks : cur[2];
        const nextSelesai = p.selesai !== undefined ? Boolean(p.selesai) : Boolean(cur[3]);
        sheet.getRange(rowIdx, 3, 1, 2).setValues([[nextTeks, nextSelesai]]);
        return jsonOut({
          ok: true,
          data: {
            id: String(cur[0]),
            teks: String(nextTeks),
            selesai: nextSelesai,
            createdAt: String(cur[4]),
          },
        });
      }
    }

    return jsonOut({ ok: false, error: "Aksi tidak dikenali." });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}
