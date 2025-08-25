const { initializeBranchConnections } = require('../config/orm');
const { getSetting, getCekPlafondCustomer } = require('../models/erp/global');
const PUIDE = 898;
function copyString(s, index, count) {
  // index in Delphi starts at 1, but in JavaScript it starts at 0
  return s.substring(index - 1, index - 1 + count);
}
function roundTo(value, decimals) {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

function formatNumber(value) {
  let formattedValue = Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${formattedValue}`;
}

async function isOverPlafond(xEntitas, xKodeCust, xKodeSo, xNetto) {
  const [quSetting] = await getSetting(xEntitas);
  if (quSetting[0]['skip_plafond'] == 'Y') {
    return false;
  }
  const [quGetSisaPlafond] = await getCekPlafondCustomer(xEntitas, xKodeCust, xKodeSo);
  let vPlafond = roundTo(quGetSisaPlafond[0]['plafond'], -2);
  let vSisaPlafond = roundTo(quGetSisaPlafond[0]['sisa_plafond'], -2);
  if (roundTo(vSisaPlafond, -2) < roundTo(xNetto, -2)) {
    return {
      plafond: vPlafond,
      sisa_plafond: vSisaPlafond,
      status: true,
      message: `Sisa Plafond Kredit ${formatNumber(
        vSisaPlafond,
      )} lebih kecil dari nilai nilai transaksi ini ${formatNumber(xNetto)}`,
    };
  }
  return {
    status: false,
  };
}
function whereStr(sText, sField) {
  function extractStr(delimiter, text) {
    return text.split(delimiter).map((item) => item.trim());
  }

  let aSearch = extractStr(';', sText);
  let result = '';

  if (aSearch.length > 0 && aSearch[0] !== '') {
    for (let i = 0; i < aSearch.length; i++) {
      if (aSearch[i].includes('|')) {
        let aStr = extractStr('|', aSearch[i]);
        result += `(${sField} >= "${aStr[0]}" and ${sField} <= "${aStr[1]}") or `;
      } else {
        result += `(${sField} like "%${aSearch[i]}%") or `;
      }
    }

    if (result !== '') {
      result = result.slice(0, -4); // Menghapus ' or ' terakhir
      result = `(${result}) `;
    }
  }

  return result;
}

function lastDayInPeriod(strPeriode) {
  let year = parseInt(strPeriode.substring(0, 4), 10);
  let month = parseInt(strPeriode.substring(4, 6), 10);

  // Menentukan hari terakhir dalam bulan
  let day = 31;
  if ([4, 6, 9, 11].includes(month)) {
    day = 30;
  }
  if (month === 2) {
    day = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28;
  }

  // Membuat tanggal dengan jam 23:59:59
  return new Date(year, month - 1, day, 23, 59, 59);
}

function firstDayInPeriod(strPeriode) {
  let year = parseInt(strPeriode.substring(0, 4), 10);
  let month = parseInt(strPeriode.substring(4, 6), 10);

  // Membuat tanggal pertama dalam bulan dengan jam 00:00:00
  return new Date(year, month - 1, 1, 0, 0, 0);
}

function ansiReplaceText(AText, AFromText, AToText) {
  const regex = new RegExp(AFromText, 'gi');
  return AText.replace(regex, AToText);
}

function incDay(date, delta) {
  const result = new Date(date);
  result.setDate(result.getDate() + delta);
  return result;
}
function POS(subStr, fullStr) {
  const index = fullStr.indexOf(subStr);
  return index >= 0 ? index + 1 : 0; // Delphi pakai index mulai dari 1
}

/**
 * Menambahkan line number berdasarkan field grouping (misal: kode_pp)
 * @param {Array} data - Array data original
 * @param {string} groupByField - Nama field untuk pengelompokan (contoh: 'kode_pp')
 * @param {string} [lineNumField='line_num'] - Nama field baru untuk line number, default adalah 'line_num'
 * @returns {Array} - Data baru dengan field line number ditambahkan
 */
function addLineNumbersByField(data, groupByField, lineNumField = 'line_num') {
  const lineNumTracker = {};

  return data.map((item) => {
    const key = item[groupByField];

    if (!lineNumTracker[key]) {
      lineNumTracker[key] = 1;
    }

    const newItem = {
      ...item,
      [lineNumField]: lineNumTracker[key],
    };

    lineNumTracker[key]++;
    return newItem;
  });
}

/**
 * Membuat koneksi dan transaksi ke dua entitas database (pusat dan cabang).
 *
 * @param {string} entitasPusat - Nama entitas untuk pusat (tujuan).
 * @param {string} entitasCabang - Nama entitas untuk cabang (asal).
 * @returns {Promise<Object>} - Objek yang berisi koneksi dan transaksi untuk entitas pusat dan cabang:
 *   {
 *     dbEntPusat: koneksi database entitas pusat,
 *     dbEntCabang: koneksi database entitas cabang,
 *     transactionPusat: transaksi aktif untuk entitas pusat,
 *     transactionCabang: transaksi aktif untuk entitas cabang
 *   }
 * @throws {Error} - Jika salah satu entitas belum aktif atau transaksi gagal dibuat.
 */
async function createMultipleConnections(entitasPusat, entitasCabang) {
  try {
    const dbPools = await initializeBranchConnections();
    const dbEntPusat = dbPools.pools[entitasPusat];
    const dbEntCabang = dbPools.pools[entitasCabang];

    if (!dbEntPusat || !dbEntCabang) {
      const missingEnt = !dbEntPusat ? entitasPusat : entitasCabang;
      throw new Error(
        `Setting Antar Cabang untuk entitas ${missingEnt} belum aktif atau ada kesalahan. Lakukan setting ulang atau hubungi administrator anda.`,
      );
    }

    const transactionPusat = await dbEntPusat.transaction();
    const transactionCabang = await dbEntCabang.transaction();

    if (!transactionPusat || !transactionCabang) {
      const missingEnt = !transactionPusat ? entitasPusat : entitasCabang;
      throw new Error(`Gagal melakukan transaksi ke database entitas ${missingEnt}.`);
    }

    return {
      dbEntPusat,
      dbEntCabang,
      transactionPusat,
      transactionCabang,
    };
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
}
/**
 * Mencari baris data berdasarkan daftar nama field (dipisahkan `;`) dan array nilai yang sesuai.
 *
 * ➤ Meniru Delphi `Locate('field1;field2', [value1, value2])`
 *
 * @param {Array<Object>} table - Array objek (virtual table).
 * @param {string} fields - String nama-nama field dipisahkan dengan titik koma.
 * @param {Array} values - Array nilai yang dicocokkan, urut sesuai field.
 * @returns {Object|null} - Baris data yang cocok atau `null` jika tidak ditemukan.
 */
function vtLocate(table, fields, values) {
  const fieldList = fields.split(';').map((f) => f.trim());

  if (fieldList.length !== values.length) {
    throw new Error('Jumlah field dan nilai tidak cocok.');
  }

  const found = table.find((row) => fieldList.every((field, index) => row[field] === values[index])) || null;

  return found;
}
/**
 * Menghitung total nilai dari field numerik dalam data grid dan mengembalikan hasilnya dalam bentuk objek footer.
 *
 * ➤ Fungsi ini meniru logika Delphi `UpdateTotal`, menyaring field tertentu berdasarkan nama grid, dan memformat hasil totalnya.
 *
 * @param {Array<Object>} gridData - Array objek berisi data grid.
 * @param {string} gridName - Nama grid untuk menentukan field mana yang harus disembunyikan dari hasil total.
 * @returns {Object} - Objek yang berisi total dari field yang ditampilkan, diformat sebagai string angka.
 */
function updateTotal(gridData, gridName) {
  if (!Array.isArray(gridData) || gridData.length === 0) return;

  const total = {};

  // Inisialisasi total untuk setiap field numerik
  Object.keys(gridData[0]).forEach((key) => {
    const val = gridData[0][key];
    if (typeof val === 'number') {
      total[key] = 0;
    }
  });

  // Penjumlahan
  gridData.forEach((row) => {
    Object.keys(total).forEach((key) => {
      total[key] += row[key] || 0;
    });
  });

  // Tampilkan footer sesuai kondisi grid
  const hiddenColumns = {
    dgStok: ['diameter', 'panjang', 'berat'],
    dgPabrik: ['harga', 'diameter', 'panjang', 'berat', 'umur'],
    dgTemp: ['harga', 'diameter', 'panjang', 'berat'],
    dgInternal: ['berat'],
    dgEkternal: ['berat'],
  };

  const footer = {};

  Object.entries(total).forEach(([key, value]) => {
    if (!hiddenColumns[gridName]?.includes(key)) {
      footer[key] = formatNumber(value);
    }
  });

  return footer;
}

/**
 * Memformat angka menjadi string dengan dua digit desimal dan pemisah ribuan lokal.
 *
 * @param {number} num - Angka yang akan diformat.
 * @returns {string} - Angka yang telah diformat dalam format lokal.
 */
function formatNumber(num) {
  return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Menghitung jumlah kemunculan substring tertentu di dalam string.
 * Mirip dengan fungsi Delphi `NPos`.
 *
 * @param {string} delimiter - Substring yang ingin dihitung kemunculannya.
 * @param {string} text - String sumber tempat pencarian.
 * @returns {number} - Jumlah kemunculan substring.
 */
function nPos(delimiter, text) {
  let count = 0;
  let index;

  while ((index = text.indexOf(delimiter)) !== -1) {
    count++;
    text = text.slice(index + delimiter.length);
  }

  return count;
}

/**
 * Memecah string berdasarkan delimiter yang diberikan, mirip dengan fungsi ExtractStr di Delphi.
 * Fungsi ini akan menambahkan delimiter di akhir string jika belum ada, lalu memecah berdasarkan delimiter.
 * @param {string} delimiter - Karakter atau substring pemisah (misal ';').
 * @param {string} str - String yang akan dipecah.
 * @returns {string[]} - Array hasil pecahan string.
 */
function extractStr(delimiter, str) {
  if (!str.endsWith(delimiter)) {
    str += delimiter;
  }

  const result = [];
  let remaining = str;
  let index;

  while ((index = remaining.indexOf(delimiter)) !== -1) {
    result.push(remaining.substring(0, index));
    remaining = remaining.slice(index + delimiter.length);
  }

  return result;
}
/**
 * Menghapus spasi di awal dan akhir string.
 * @param {string} str
 * @returns {string}
 */
function trim(str) {
  return str.trim();
}
/**
 * Menghasilkan ekspresi pencarian untuk pencocokan persis dan rentang (menggunakan wildcard *).
 * @param {string} sText - Input teks, dipisah `;`, dengan kemungkinan format `val1|val2` atau hanya `val`.
 * @param {string} sField - Nama field untuk query pencarian.
 * @returns {string} - Ekspresi string untuk pencarian (bukan SQL).
 */
function whereStr(sText, sField) {
  const aSearch = extractStr(';', sText);
  let result = '';

  if (aSearch[0] !== '') {
    for (let i = 0; i < aSearch.length; i++) {
      if (aSearch[i].includes('|')) {
        const aStr = extractStr('|', aSearch[i]);
        result += `(${sField} >= "${trim(aStr[0])}" and ${sField} <= "${trim(aStr[1])}") or `;
      } else {
        result += `(${sField} = "*${trim(aSearch[i])}*") or `;
      }
    }

    if (result !== '') {
      result = result.slice(0, -4); // hapus " or "
      result = `(${result})`;
    }
  }

  return result;
}
/**
 * Menghasilkan ekspresi SQL untuk pencocokan LIKE dan rentang nilai.
 * @param {string} sText - Input teks, dipisah `;`, dengan kemungkinan format `val1;val2` atau hanya `val`.
 * @param {string} sField - Nama kolom SQL.
 * @returns {string} - Ekspresi SQL (WHERE clause condition).
 */
function whereStrSQL(sText, sField) {
  const aSearch = extractStr(';', sText);
  let result = '';

  if (aSearch[0] !== '') {
    for (let i = 0; i < aSearch.length; i++) {
      if (aSearch[i].includes('|')) {
        const aStr = extractStr('|', aSearch[i]);
        result += `(${sField} >= "${trim(aStr[0])}" and ${sField} <= "${trim(aStr[1])}") or `;
      } else {
        result += `(${sField} LIKE "%${trim(aSearch[i])}%") or `;
      }
    }

    if (result !== '') {
      result = result.slice(0, -4); // hapus " or "
      result = `(${result})`;
    }
  }

  return result;
}
/**
 * Menyalin data dari sumber (src) ke tujuan (dest), dan mengganti nilai null
 * pada field numerik dengan 0.
 *
 * @param {Array<{name: string, value: any, type: string}>} src - Array objek field dari sumber data.
 * @param {Array<{name: string, value: any, type: string}>} dest - Array objek field dari tujuan data.
 */
function my2VT(src, dest) {
  for (let i = 0; i < src.length; i++) {
    const srcField = src[i];
    const destField = dest[i];

    // Salin nilai
    destField.value = srcField.value;

    // Jika field bertipe angka dan nilainya null, ganti dengan 0
    if (['integer', 'float', 'currency', 'bcd', 'smallint', 'largeint'].includes(destField.type.toLowerCase())) {
      if (destField.value == null) {
        destField.value = 0;
      }
    }
  }
}
function compareValues(a, b, field) {
  if (a[field] === undefined || b[field] === undefined) return 0;
  if (typeof a[field] === 'string') {
    return a[field].localeCompare(b[field]);
  }
  return a[field] - b[field];
}

// Sort arrays to mimic IndexFieldNames
function applyIndexFieldNames(data, fieldNames) {
  const fields = fieldNames.split(';');
  return data.sort((a, b) => {
    for (const field of fields) {
      const result = compareValues(a, b, field);
      if (result !== 0) return result;
    }
    return 0;
  });
}
function getDayOfWeek(tgl) {
  const day = tgl.getDay(); // 0 (Sunday) to 6 (Saturday)
  return day + 1; // Sunday → 1, Monday → 2, ..., Saturday → 7
}
// Fungsi untuk mengekstrak komponen tanggal
function extractDay(date) {
  return date.getDate();
}

function extractMonth(date) {
  return date.getMonth() + 1;
}
function vtSetFilter(dataArray, stringFilter) {
  // Pastikan dataArray adalah array
  if (!Array.isArray(dataArray)) {
    throw new Error('Parameter pertama harus berupa array');
  }

  // Jika stringFilter kosong, kembalikan data asli tanpa filter
  if (!stringFilter || stringFilter.trim() === '') {
    return dataArray;
  }

  try {
    // Nonaktifkan filter (reset ke data asli sementara)
    let filteredData = [...dataArray];

    // Parsing dan terapkan filter berdasarkan stringFilter
    // Asumsi stringFilter adalah ekspresi sederhana seperti 'umur > 90' atau 'produk === "BESI"'
    filteredData = filteredData.filter((item) => {
      // Evaluasi stringFilter sebagai ekspresi JavaScript
      // Catatan: Gunakan dengan hati-hati karena eval() bisa berbahaya jika input tidak terpercaya
      const condition = eval(`(function(item) { return ${stringFilter}; })(item)`);
      return condition;
    });

    return filteredData;
  } catch (error) {
    console.error('Error applying filter:', error.message);
    return dataArray; // Kembalikan data asli jika filter gagal
  }
}

function validateAndConvertValue(fieldName, value, fieldDef) {
  if (value === null || value === undefined) return null;
  switch (fieldDef.type) {
    case 'number':
      return typeof value === 'number' ? value : parseFloat(value) || 0;
    case 'string':
      if (typeof value !== 'string') value = value.toString();
      return value.length > (fieldDef.length || Infinity) ? value.slice(0, fieldDef.length) : value;
    default:
      return value;
  }
}
/**
 * Mengembalikan hari terakhir dari bulan untuk tanggal yang diberikan.
 * @param {Date} dt - Tanggal masukan.
 * @returns {Date} Hari terakhir dari bulan untuk tanggal masukan.
 */
function LastDayOfMonth(dt) {
  const date = new Date(dt);
  const year = date.getFullYear();
  const month = date.getMonth(); // 0-based (0 = Januari, 11 = Desember)

  // Set ke hari pertama bulan berikutnya
  let nextMonth = month + 1;
  let nextYear = year;
  if (nextMonth === 12) {
    nextMonth = 0;
    nextYear = year + 1;
  }

  // Buat tanggal untuk hari pertama bulan berikutnya
  const nextMonthDate = new Date(nextYear, nextMonth, 1);

  // Kurangi satu hari untuk mendapatkan hari terakhir bulan ini
  const lastDay = new Date(nextMonthDate - 1);

  return lastDay;
}
/**
 * Menghilangkan bagian desimal dari angka, mirip seperti fungsi `Trunc` di Delphi.
 *
 * @param {number} value - Angka yang ingin dipotong bagian desimalnya.
 * @returns {number} Angka tanpa bagian desimal, dibulatkan ke nol.
 *
 * @example
 * trunc(3.7);   // 3
 * trunc(-3.7);  // -3
 */
function Trunc(value) {
  return value < 0 ? Math.ceil(value) : Math.floor(value);
}
/**
 * Periksa apakah dua angka hampir sama dalam toleransi tertentu.
 * @param {number} a - Angka pertama.
 * @param {number} b - Angka kedua.
 * @param {number} [tolerance=0.0001] - Toleransi
 * untuk perbandingan.
 * @return {boolean} - `true` jika kedua angka hampir sama, `false` jika tidak.
 * @example
 * isRoughlyEqual(0.1 + 0.2, 0.3); // true
 * isRoughlyEqual(0.1 + 0.2, 0.31); // false
 */
function isRoughlyEqual(a, b, tolerance = 0.0001) {
  return Math.abs(a - b) < tolerance;
}
/**
 * Meniru StringReplace Delphi
 * @param {string} S - String sumber
 * @param {string} OldPattern - Substring yang ingin diganti
 * @param {string} NewPattern - Substring pengganti
 * @param {string[]} Flags - Array yang berisi 'rfReplaceAll' dan/atau 'rfIgnoreCase'
 * @returns {string}
 */
function StringReplace(S, OldPattern, NewPattern, Flags = []) {
  const replaceAll = Flags.includes('rfReplaceAll');
  const ignoreCase = Flags.includes('rfIgnoreCase');
  const regexFlags = `${replaceAll ? 'g' : ''}${ignoreCase ? 'i' : ''}`;
  const escapedPattern = OldPattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // escape regex
  const regex = new RegExp(escapedPattern, regexFlags);
  return S.replace(regex, NewPattern);
}

/**
 * Memisahkan string tanggal dalam format YYYYMM menjadi tahun dan bulan.
 * @param {string} dateString - String tanggal dalam format YYYYMM (misalnya: "202401").
 * @returns {Object} Objek yang berisi tahun dan bulan yang telah dipisah.
 * @property {string} tahun - Tahun dalam format 4 digit (misalnya: "2024").
 * @property {string} bulan - Bulan dalam format 2 digit (misalnya: "01").
 * @example
 * // Contoh penggunaan
 * const { bulan, tahun } = splitYearMonth("202401");
 * console.log(`Tahun: ${tahun}, Bulan: ${bulan}`); // Output: Tahun: 2024, Bulan: 01
 */
function splitYearMonth(dateString) {
  const tahun = dateString.substring(0, 4); // Ambil 4 digit pertama untuk tahun
  const bulan = dateString.substring(4, 6); // Ambil 2 digit terakhir untuk bulan
  return { tahun, bulan };
}

/**
 * @param {string} cbJenisPreOrder - param1 - Jenis Pre Oder (BESI ATAU NON BESI)
 * @param {string} edTglAktual - param2 - Stok Sampai dengan tanggal (YYYY-MM-DD)
 * @param {string} edKode - param3 - No. Barang
 * @param {string} edNama - param4 - Nama Barang
 * @param {string} chKategoriList - param5 - Kategori (Bisa Lebih dari 1 pisahkan ;)
 * @param {string} cbKelompok - param6 - Kelompok Produk
 * @param {string} cbMerek - param7 - Merk Produk
 * @param {string} cbKustom8 - param8 - Golongan Produk
 * @param {string} cbKustom7 - param9 - Klasifikasi Produk
 * @param {string} chBulan - param10 - Tahun Bulan Target Penjualan (YYYY-M/20241 untuk bulan tidak pakai 0)
 * @param {string} edUDTarget - param11 - % Up/Down Target Penjualan
 * @param {string} rgAppTarget - param12 - Status Approval Target Penjualan
 * @param {string} chRealBulan - param13 - Tahun Bulan Realisasi Penjualan (YYYY-M/20241 untuk bulan tidak pakai 0)
 * @param {string} edUDRealisasi - param14 - % Up/Down Realisasi Penjualan
 * @param {string} rgRealTrx - param15 - Jenis Transaksi Realisasi Penjualan
 * @param {string} chSOBulan - param16 - Tahun Bulan SO (YYYY-M/20241 untuk bulan tidak pakai 0)
 * @param {string} rgAppSO - param17 - Status Approval SO (0 atau 1)
 * @param {string} chPreBulan - param18 - Tahun Bulan Pre Oder Ke HO (YYYY-M/20241 untuk bulan tidak pakai 0)
 * @param {string} chpreTotOrder - param19 - Total Order (default 1)
 * @param {string} chpreTotAcc - param20 - Total Acc HO (0 atau 1)
 * @param {string} chpreTotTolak - param21 - Total Tolak HO (0 atau 1)
 * @param {string} chpreTotReal - param22 - Total Realisasi (0 atau 1)
 * @param {string} wwCheckBox1 - param23 - Total Outstanding (0 atau 1)
 * @param {string} chpreTotBatal - param24 - Total Batal Outstanding (0 atau 1)
 * @param {string} chStokGudang - param25 - Gudang (Bisa Lebih dari 1 pisahkan ;)
 * @param {string} chD1 - param26 - 1 Bulan (0 atau 1)
 * @param {string} chD2 - param27 - 1.5 Bulan (0 atau 1)
 * @param {string} chD3 - param28 - 2 Bulan (0 atau 1)
 * @param {string} chD4 - param29 - 2.5 Bulan (0 atau 1)
 * @param {string} chD5 - param30 - 3 Bulan (0 atau 1)
 * @param {string} chD6 - param31 - 4 Bulan (0 atau 1)
 * @param {string} rgSumData - param32 - Tampilan Data (0 atau 1)
 * @param {string} chAnalisaTarget - param33 - Tampilan Analias (Target Penjualan (0 atau 1))
 * @param {string} chAnalisaJual - param34 - Tampilan Analias (Realisasi Penjualan (0 atau 1))
 * @param {string} chAnalisaAverage - param35 - Tampilan Analias (Average Target dan Penjualan (0 atau 1))
 * @param {string} rgBarang - param36 - Tampilan Barang (0 atau 1)
 * @param {string} chHitungTarget - param37 - Hitung Buffer Stok dari (Target Penjualan (0 atau 1))
 * @param {string} chHitungJual - param38 - Hitung Buffer Stok dari (Realisasi Penjualan (0 atau 1))
 * @param {string} chHitungAverage - param39 - Hitung Buffer Stok dari (Average Target Penjualan (0 atau 1))
 * @param {string} cbBulanParam - param40 - Untuk Kebutuhan Barang Bulan
 */
const generateParameterPoCabangDashboard = async (params) => {
  let conditions = ['i.status<>"Non Aktif" and i.tipe="Persediaan"'];
  if (params.edKode !== 'all') {
    conditions.push(`(i.no_item like "${params.edKode}%" or i.kustom2 like "${params.edKode}%" )`);
  }
  if (params.edNama !== 'all') {
    conditions.push(`(i.nama_item like "${params.edNama}%" or i.kustom3 like "${params.edNama}%" )`);
  }

  if (params.cbKelompok !== 'all') {
    conditions.push(`i.kustom10 = "${params.cbKelompok}"`);
  }
  if (params.cbMerek !== 'all') {
    conditions.push(`i.kustom4 = "${params.cbMerek}"`);
  }
  if (params.cbKustom8 !== 'all') {
    conditions.push(`i.kustom8 = "${params.cbKustom8}"`);
  }
  if (params.cbKustom7 !== 'all') {
    conditions.push(`i.kustom7 = "${params.cbKustom7}"`);
  }
  if (params.chKategoriList !== 'all') {
    conditions.push(whereStrSQL(params.chKategoriList, 'i.grp'));
  }
  if (conditions.length > 0) {
    return conditions.join(' AND ');
  } else {
    return null;
  }
};
function inferDataType(fieldName) {
  if (fieldName === 'id') return 'integer';
  if (['kode_item', 'no_item', 'nama_item', 'nama_grp', 'alasan_order'].includes(fieldName)) return 'string';
  if (
    [
      'tebal',
      'berat',
      'target',
      'avgtarget',
      'uptarget',
      'real',
      'avgreal',
      'upreal',
      'avgtargetjual',
      'avgaverage',
      'sot',
      'pretorder',
      'pretacc',
      'prettolak',
      'pretreal',
      'pret',
      'pretbatal',
      'stgd',
      'stgv',
      'stgu',
      'stokt',
      'stokpre',
      'bt_1',
      'st_1',
      'bt_2',
      'st_2',
      'bt_3',
      'st_3',
      'bt_4',
      'st_4',
      'bt_5',
      'st_5',
      'bt_6',
      'st_6',
      'bp_1',
      'sp_1',
      'bp_2',
      'sp_2',
      'bp_3',
      'sp_3',
      'bp_4',
      'sp_4',
      'bp_5',
      'sp_5',
      'bp_6',
      'sp_6',
      'ba_1',
      'sa_1',
      'ba_2',
      'sa_2',
      'ba_3',
      'sa_3',
      'ba_4',
      'sa_4',
      'ba_5',
      'sa_5',
      'ba_6',
      'sa_6',
      'order',
      'order_qty',
    ].includes(fieldName)
  )
    return 'float';
  return 'string'; // Default
}
function generateEBulanList() {
  const now = new Date();
  const tahun = now.getFullYear(); // 2025
  const bulanSekarang = now.getMonth() + 1; // 7 (Juli)
  const eBulanList = ['Pilih Semua'];

  for (let i = 1; i >= 0; i--) {
    for (let h = 1; h <= 12; h++) {
      eBulanList.push(`${tahun - i}${h.toString().padStart(2, '0')}`);
    }
  }

  if (bulanSekarang === 12) {
    eBulanList.push(`${tahun + 1}01`);
  }

  return eBulanList;
}

function stringToBoolean(str) {
  if (typeof str !== 'string') return false;
  str = str.toLowerCase().trim();
  return str === 'true' ? true : str === 'false' ? false : undefined;
}
/**
 * Mendekode objek Date menjadi Year, Month, Day seperti DecodeDate Delphi.
 * @param {Date} date - Objek tanggal.
 * @returns {{ year: number, month: number, day: number }}
 */
function decodeDate(date) {
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1, // karena getMonth() 0-based
    day: date.getDate(),
  };
}
module.exports = {
  PUIDE,
  copyString,
  isOverPlafond,
  whereStr,
  lastDayInPeriod,
  firstDayInPeriod,
  ansiReplaceText,
  incDay,
  POS,
  addLineNumbersByField,
  createMultipleConnections,
  vtLocate,
  updateTotal,
  formatNumber,
  whereStrSQL,
  whereStr,
  my2VT,
  applyIndexFieldNames,
  getDayOfWeek,
  extractMonth,
  extractDay,
  vtSetFilter,
  validateAndConvertValue,
  LastDayOfMonth,
  Trunc,
  isRoughlyEqual,
  StringReplace,
  generateParameterPoCabangDashboard,
  splitYearMonth,
  inferDataType,
  generateEBulanList,
  stringToBoolean,
  decodeDate,
};
