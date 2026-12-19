// Tipe kamar per villa. Disimpan di kolom teks `wisata.varian` (tanpa ubah skema).
// Dua bentuk: lama "Nama:harga,Nama2:harga2" dan lengkap "KAMAR:[{...}]".

const AWALAN = 'KAMAR:';
// Harga di bawah ini dianggap salah ketik dan ditampilkan sebagai "Tanya harga".
export const HARGA_MINIMUM = 50000;

export function adalahPenginapan(kategori) {
  return /penginapan|hotel|homestay|villa|cabin|resort/i.test(String(kategori || ''));
}

export function amanHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function angkaHarga(v) {
  const n = Number(String(v == null ? '' : v).replace(/[^0-9]/g, ''));
  return n > 0 ? n : null;
}

export function teksHarga(h) {
  return h && h >= HARGA_MINIMUM ? 'Rp ' + Number(h).toLocaleString('id-ID') : 'Tanya harga';
}

// Hanya tautan http(s) atau gambar base64 yang boleh dipakai sebagai foto.
export function urlFoto(u) {
  const s = String(u || '').trim();
  const drive = s.match(/^https?:\/\/drive\.google\.com\/(?:file\/(?:u\/\d+\/)?d\/|(?:open|uc|thumbnail)\?(?:[^#]*&)?id=)([A-Za-z0-9_-]{10,})/);
  if (drive) return 'https://lh3.googleusercontent.com/d/' + drive[1];
  if (/^https?:\/\/[^\s"'<>]+$/i.test(s)) return s;
  if (/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(s)) return s;
  return '';
}

function rapikan(k) {
  const teks = v => String(v == null ? '' : v).trim();
  return {
    nama: teks(k && k.nama),
    harga: angkaHarga(k && k.harga),
    kapasitas: teks(k && k.kapasitas),
    view: k && (k.view === 'ada' || k.view === 'tidak') ? k.view : '',
    fasilitas: teks(k && k.fasilitas),
    keterangan: teks(k && k.keterangan),
    foto: teks(k && k.foto)
  };
}

export function punyaIsi(k) {
  const r = rapikan(k);
  return !!(r.nama || r.harga || r.kapasitas || r.view || r.fasilitas || r.keterangan || r.foto);
}

// `lain` = isi yang bukan daftar kamar (split payment), jangan disentuh editor kamar.
export function bacaKamar(varian) {
  const s = String(varian == null ? '' : varian).trim();
  if (!s) return { kamar: [], lain: false };
  if (s.startsWith(AWALAN)) {
    try {
      const arr = JSON.parse(s.slice(AWALAN.length));
      if (Array.isArray(arr)) return { kamar: arr.map(rapikan).filter(k => k.nama), lain: false };
    } catch (e) {}
    return { kamar: [], lain: true };
  }
  if (s.includes('[')) return { kamar: [], lain: true };
  const kamar = s.split(',').map(bagian => {
    const i = bagian.indexOf(':');
    return rapikan({ nama: i < 0 ? bagian : bagian.slice(0, i), harga: i < 0 ? '' : bagian.slice(i + 1) });
  }).filter(k => k.nama);
  return { kamar, lain: false };
}

export function tulisKamar(daftar) {
  const bersih = (daftar || []).map(rapikan).filter(k => k.nama);
  if (!bersih.length) return '';
  const polos = bersih.every(k => !k.kapasitas && !k.view && !k.fasilitas && !k.keterangan && !k.foto && !/[:,\[\]]/.test(k.nama) && !k.nama.startsWith('KAMAR'));
  if (polos) return bersih.map(k => (k.harga ? k.nama + ':' + k.harga : k.nama)).join(',');
  return AWALAN + JSON.stringify(bersih.map(k => Object.fromEntries(Object.entries(k).filter(([, v]) => v !== '' && v !== null))));
}
