// UNIX module 1/8: Text normalization, Indonesian slang lexicon & phonetic folding
// Modul UNIX 1/8: Normalisasi teks, kamus slang Indonesia & pelipatan fonetik

// Informal Indonesian chat slang, abbreviations & common typos
// Slang, singkatan & typo umum chat Bahasa Indonesia
const SLANG_MAP: Readonly<Record<string, string>> = {
  // Question words | Kata tanya
  gmn: 'bagaimana',
  gmna: 'bagaimana',
  gimana: 'bagaimana',
  bgmn: 'bagaimana',
  gmana: 'bagaimana',
  knp: 'kenapa',
  knpa: 'kenapa',
  napa: 'kenapa',
  brp: 'berapa',
  brpa: 'berapa',
  brapa: 'berapa',
  dmn: 'dimana',
  dimn: 'dimana',
  kpn: 'kapan',
  syp: 'siapa',
  sapa: 'siapa',
  spa: 'siapa',
  sp: 'siapa',
  siapakah: 'siapa',
  apaan: 'apa',
  ap: 'apa',
  // Pronouns & negations | Kata ganti & negasi
  sy: 'saya',
  gw: 'saya',
  gue: 'saya',
  aku: 'saya',
  ane: 'saya',
  gk: 'tidak',
  gak: 'tidak',
  ga: 'tidak',
  nggak: 'tidak',
  ngga: 'tidak',
  ndak: 'tidak',
  g: 'tidak',
  bkn: 'bukan',
  blm: 'belum',
  udh: 'sudah',
  udah: 'sudah',
  sdh: 'sudah',
  // Connectors & verbs | Kata hubung & kerja
  yg: 'yang',
  utk: 'untuk',
  bwt: 'untuk',
  buat: 'untuk',
  dg: 'dengan',
  dgn: 'dengan',
  sm: 'sama',
  sma: 'sama',
  krn: 'karena',
  klo: 'kalau',
  kl: 'kalau',
  kalo: 'kalau',
  tp: 'tetapi',
  tapi: 'tetapi',
  bs: 'bisa',
  bsa: 'bisa',
  blh: 'boleh',
  mo: 'mau',
  pgn: 'ingin',
  pke: 'pakai',
  pake: 'pakai',
  cra: 'cara',
  liat: 'lihat',
  lht: 'lihat',
  bikin: 'buat',
  cek: 'periksa',
  pindah: 'ganti',
  ubah: 'ganti',
  tukar: 'ganti',
  hps: 'hapus',
  del: 'hapus',
  apload: 'unggah',
  uplod: 'unggah',
  upld: 'unggah',
  upload: 'unggah',
  up: 'unggah',
  kluar: 'keluar',
  logot: 'logout',
  signout: 'logout',
  // Live database & comparison cues | Sinyal database live & perbandingan
  dft: 'daftar',
  list: 'daftar',
  smua: 'semua',
  semuanya: 'semua',
  trkhr: 'terakhir',
  trbru: 'terbaru',
  bnyk: 'banyak',
  jml: 'jumlah',
  total: 'jumlah',
  banding: 'bandingkan',
  perbandingan: 'bandingkan',
  komparasi: 'bandingkan',
  vs: 'bandingkan',
  skrg: 'sekarang',
  skrang: 'sekarang',
  skg: 'sekarang',
  kini: 'sekarang',
  terkini: 'sekarang',
  kls: 'kelas',
  remed: 'remedial',
  remidi: 'remedial',
  // Domain abbreviations & common typos | Singkatan & typo domain Serambi Qur'an
  kts: 'kartu tanda santri',
  idcard: 'kartu tanda santri',
  ust: 'ustadz',
  ustad: 'ustadz',
  ustd: 'ustadz',
  guru: 'ustadz',
  pengajar: 'ustadz',
  pembimbing: 'ustadz',
  murid: 'santri',
  siswa: 'santri',
  snt: 'santri',
  hp: 'perangkat',
  ponsel: 'perangkat',
  android: 'perangkat',
  iphone: 'perangkat',
  mobile: 'perangkat',
  laptop: 'perangkat',
  foto: 'foto',
  poto: 'foto',
  gambar: 'foto',
  pic: 'foto',
  pp: 'foto',
  avatar: 'foto',
  profil: 'profil',
  profile: 'profil',
  pw: 'password',
  pass: 'password',
  sandi: 'password',
  katasandi: 'password',
  lulus: 'lulus',
  kkm: 'minimal lulus',
  avg: 'rata rata',
  rerata: 'rata rata',
  nili: 'nilai',
  nile: 'nilai',
  hof: 'hall of fame',
  rank: 'peringkat',
  ranking: 'peringkat',
  peringkt: 'peringkat',
  juara: 'peringkat',
  leaderboard: 'peringkat',
  klasemen: 'peringkat',
  bhs: 'bahasa',
  eng: 'english',
  indo: 'indonesia',
  storan: 'setoran',
  setorn: 'setoran',
  ziadah: 'ziyadah',
  ziada: 'ziyadah',
  murojaah: 'murajaah',
  murojah: 'murajaah',
  murajah: 'murajaah',
  bdanya: 'bedanya',
  bda: 'beda',
  sura: 'surah',
  srt: 'surah',
  surt: 'surah',
  juzama: 'juz amma',
  pendek: 'pendek',
  supabse: 'supabase',
  cloudfare: 'cloudflare',
  // Greetings & courtesy | Sapaan & sopan santun
  assalamualaikum: 'halo',
  assalamu: 'halo',
  salam: 'halo',
  hai: 'halo',
  hi: 'halo',
  hello: 'halo',
  hey: 'halo',
  pagi: 'halo',
  siang: 'halo',
  sore: 'halo',
  malam: 'halo',
  makasih: 'terima kasih',
  makasi: 'terima kasih',
  mksh: 'terima kasih',
  thanks: 'terima kasih',
  thx: 'terima kasih',
  tq: 'terima kasih',
}

// Lowercase, strip punctuation & expand slang/abbreviations
// Huruf kecil, hapus tanda baca & perluas slang/singkatan
export function normalizeText(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  if (!cleaned) return ''

  return cleaned
    .split(' ')
    .map(word => SLANG_MAP[word] ?? word)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// Remove all spaces & punctuation for zero-space matching (e.g. "an nas" -> "annas")
// Hapus seluruh spasi & tanda baca untuk pencocokan tanpa spasi (misal "an nas" -> "annas")
export function toCompact(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’`\s\-_.]/g, '')
    .replace(/[^a-z0-9]/g, '')
}

// Fold Arabic-Indonesian transliteration variants into a canonical phonetic skeleton
// Lipat variasi transliterasi Arab-Indonesia menjadi bentuk fonetik kanonik
export function toPhoneticSkeleton(input: string): string {
  return toCompact(input)
    .replace(/^(surat|surah|sura)/, '')
    .replace(/q/g, 'k')
    .replace(/dh/g, 'd')
    .replace(/dz|zh/g, 'z')
    .replace(/sy|sh/g, 's')
    .replace(/kh|gh/g, 'h')
    .replace(/th|ts/g, 't')
    .replace(/aa/g, 'a')
    .replace(/ii|ee|ie/g, 'i')
    .replace(/uu|oo/g, 'u')
    .replace(/o/g, 'a')
    .replace(/e/g, 'a')
    .replace(/([a-z])\1+/g, '$1')
}

// Strip common leading Arabic article for bare surah lookups
// Hapus artikel Arab di awal nama surah untuk pencarian kata inti
export function stripArabicArticle(name: string): string {
  return name
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/-/g, ' ')
    .replace(/^(al|an|ar|as|asy|ash|at|az|ad)\s+/, '')
    .replace(/\s+/g, ' ')
    .trim()
}
