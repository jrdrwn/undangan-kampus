/**
 * ============================================================================
 * DAFTAR ACARA PEMBELI (MULTI-PEMBELI DALAM 1 WEBSITE)
 * ============================================================================
 * Cara menambah pembeli baru:
 * 1. Duplikat salah satu file di folder `data/acara/`, misalnya jadi
 *    `data/acara/budi-wisuda.js`, lalu isi data pembeli.
 * 2. Import file tersebut di bawah ini dan tambahkan ke objek `daftarAcara`.
 * 3. Deploy/push ke Vercel. Link undangan langsung aktif di:
 *    - Undangan  : https://domainkamu.com/budi-wisuda
 *    - Personal  : https://domainkamu.com/budi-wisuda?to=Nama+Tamu
 *    - Dashboard : https://domainkamu.com/budi-wisuda/dashboard (khusus paket Plus)
 */

import contohWisuda from "./acara/contoh-wisuda";
import contohSempro from "./acara/contoh-sempro";
import contohSemhas from "./acara/contoh-semhas";
import contohSidang from "./acara/contoh-sidang";

const daftarAcara = {
  "contoh-wisuda": contohWisuda,
  "contoh-sempro": contohSempro,
  "contoh-semhas": contohSemhas,
  "contoh-sidang": contohSidang,
};

export default daftarAcara;
