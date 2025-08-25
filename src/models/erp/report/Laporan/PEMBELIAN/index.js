const { initializeBranchConnections } = require('../../../../../config/orm');
const { addLineNumbersByField } = require('../../../../../lib');

const quPerBrgPerSupp = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const pemintaField = params.param3.split(',');

  const peminta = pemintaField.map((code) => `a.peminta = "${code}"`).join(' OR ');

  let conditions = [];
  selectSql = `
        select *
from (
select 
  a.*,concat(a.no_pp," [",a.status,"]")as nopp,
  sum(d.qty_std)*sum(i.berat) as jml_bobot,
  concat(b.no_dept, ' - ',b.nama_dept) as nama_dept
from tb_m_pp a
left outer join tb_m_dept b on b.kode_dept=a.kode_dept
left outer join tb_d_pp d on d.kode_pp=a.kode_pp
left outer join tb_m_item i on i.kode_item=d.kode_item
group by a.kode_pp
) a
WHERE
   `;
  if (params.param4 !== 'all') {
    conditions.push(`a.tgl_pp between "${params.param4}"`);
    if (params.param5 !== 'all') {
      conditions.push(`"${params.param5} 23:59:59"`);
    }
  }
  if (params.param1 !== 'all') {
    if (params.param1 == 1) {
      conditions.push(`a.peminta like "%${params.param2}%"`);
    }
    if (params.param1 == 2) {
      conditions.push(`a.peminta not like "%${params.param2}%"`);
    }
    if (params.param1 == 3) {
      conditions.push(`a.peminta = "${params.param2}"`);
    }
    if (params.param1 == 4) {
      conditions.push(`a.peminta <> "${params.param2}"`);
    }
    if (params.param1 == 5) {
      conditions.push(`a.peminta like "${params.param2}%"`);
    }
    if (params.param1 == 6) {
      conditions.push(`a.peminta not like "${params.param2}%"`);
    }
    if (params.param1 == 7) {
      conditions.push(`a.peminta like "%${params.param2}"`);
    }
    if (params.param1 == 8) {
      conditions.push(`a.peminta not like "%${params.param2}"`);
    }
  }
  if (params.param3 !== 'all') {
    conditions.push(`(${peminta})`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ``;
  return dbEnt.query(selectSql);
};
const quPPSTD = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const pemintaField = params.param3.split(',');
  const kategoriField = params.param6.split(',');
  const kelompokField = params.param9.split(',');
  const noItemField = params.param12.split(',');
  const namaItemField = params.param15.split(',');

  const peminta = pemintaField.map((code) => `a.peminta = "${code}"`).join(' OR ');
  const kategori = kategoriField.map((code) => `a.grp = "${code}"`).join(' OR ');
  const kelompok = kelompokField.map((code) => `a.kustom10 = "${code}"`).join(' OR ');
  const noItem = noItemField.map((code) => `a.no_item = "${code}"`).join(' OR ');
  const namaItem = namaItemField.map((code) => `a.nama_item = "${code}"`).join(' OR ');

  let conditions = [];
  selectSql = `select * from
(select 
  a.*,(i.berat * a.qty_sisa) as jml_berat,
  (ifnull(a.qty_std,0)-ifnull(a.qty_sisa,0))as dipesan,
  b.no_pp,b.tgl_pp,b.peminta,b.keterangan,
  d.no_dept,d.nama_dept,
  i.no_item,i.nama_item,i.grp,i.kustom10 
from tb_d_pp a
left outer join tb_m_pp b on b.kode_pp=a.kode_pp
left outer join tb_m_item i on i.kode_item=a.kode_item
left outer join tb_m_dept d on d.kode_dept=b.kode_dept
) a
WHERE
   `;
  if (params.param17 !== 'all') {
    conditions.push(`a.tgl_pp between "${params.param17}"`);
    if (params.param18 !== 'all') {
      conditions.push(`"${params.param18} 23:59:59"`);
    }
  }
  // Peminta
  if (params.param1 !== 'all') {
    if (params.param1 == 1) {
      conditions.push(`a.peminta like "%${params.param2}%"`);
    }
    if (params.param1 == 2) {
      conditions.push(`a.peminta not like "%${params.param2}%"`);
    }
    if (params.param1 == 3) {
      conditions.push(`a.peminta = "${params.param2}"`);
    }
    if (params.param1 == 4) {
      conditions.push(`a.peminta <> "${params.param2}"`);
    }
    if (params.param1 == 5) {
      conditions.push(`a.peminta like "${params.param2}%"`);
    }
    if (params.param1 == 6) {
      conditions.push(`a.peminta not like "${params.param2}%"`);
    }
    if (params.param1 == 7) {
      conditions.push(`a.peminta like "%${params.param2}"`);
    }
    if (params.param1 == 8) {
      conditions.push(`a.peminta not like "%${params.param2}"`);
    }
  }

  // Kategori param4 dan param5
  if (params.param4 !== 'all') {
    if (params.param4 == 1) {
      conditions.push(`a.grp like "%${params.param5}%"`);
    }
    if (params.param4 == 2) {
      conditions.push(`a.grp not like "%${params.param5}%"`);
    }
    if (params.param4 == 3) {
      conditions.push(`a.grp = "${params.param5}"`);
    }
    if (params.param4 == 4) {
      conditions.push(`a.grp <> "${params.param5}"`);
    }
    if (params.param4 == 5) {
      conditions.push(`a.grp like "${params.param5}%"`);
    }
    if (params.param4 == 6) {
      conditions.push(`a.grp not like "${params.param5}%"`);
    }
    if (params.param4 == 7) {
      conditions.push(`a.grp like "%${params.param5}"`);
    }
    if (params.param4 == 8) {
      conditions.push(`a.grp not like "%${params.param5}"`);
    }
  }

  // Kelompok param7 dan param8
  if (params.param7 !== 'all') {
    if (params.param7 == 1) {
      conditions.push(`a.kustom10 like "%${params.param8}%"`);
    }
    if (params.param7 == 2) {
      conditions.push(`a.kustom10 not like "%${params.param8}%"`);
    }
    if (params.param7 == 3) {
      conditions.push(`a.kustom10 = "${params.param8}"`);
    }
    if (params.param7 == 4) {
      conditions.push(`a.kustom10 <> "${params.param8}"`);
    }
    if (params.param7 == 5) {
      conditions.push(`a.kustom10 like "${params.param8}%"`);
    }
    if (params.param7 == 6) {
      conditions.push(`a.kustom10 not like "${params.param8}%"`);
    }
    if (params.param7 == 7) {
      conditions.push(`a.kustom10 like "%${params.param8}"`);
    }
    if (params.param7 == 8) {
      conditions.push(`a.kustom10 not like "%${params.param8}"`);
    }
  }

  // No. Item param10 dan param11
  if (params.param10 !== 'all') {
    if (params.param10 == 1) {
      conditions.push(`a.no_item like "%${params.param11}%"`);
    }
    if (params.param10 == 2) {
      conditions.push(`a.no_item not like "%${params.param11}%"`);
    }
    if (params.param10 == 3) {
      conditions.push(`a.no_item = "${params.param11}"`);
    }
    if (params.param10 == 4) {
      conditions.push(`a.no_item <> "${params.param11}"`);
    }
    if (params.param10 == 5) {
      conditions.push(`a.no_item like "${params.param11}%"`);
    }
    if (params.param10 == 6) {
      conditions.push(`a.no_item not like "${params.param11}%"`);
    }
    if (params.param10 == 7) {
      conditions.push(`a.no_item like "%${params.param11}"`);
    }
    if (params.param10 == 8) {
      conditions.push(`a.no_item not like "%${params.param11}"`);
    }
  }

  // Nama Item param13 dan param14
  if (params.param13 !== 'all') {
    if (params.param13 == 1) {
      conditions.push(`a.nama_item like "%${params.param14}%"`);
    }
    if (params.param13 == 2) {
      conditions.push(`a.nama_item not like "%${params.param14}%"`);
    }
    if (params.param13 == 3) {
      conditions.push(`a.nama_item = "${params.param14}"`);
    }
    if (params.param13 == 4) {
      conditions.push(`a.nama_item <> "${params.param14}"`);
    }
    if (params.param13 == 5) {
      conditions.push(`a.nama_item like "${params.param14}%"`);
    }
    if (params.param13 == 6) {
      conditions.push(`a.nama_item not like "${params.param14}%"`);
    }
    if (params.param13 == 7) {
      conditions.push(`a.nama_item like "%${params.param14}"`);
    }
    if (params.param13 == 8) {
      conditions.push(`a.nama_item not like "%${params.param14}"`);
    }
  }

  if (params.param3 !== 'all') {
    conditions.push(`(${peminta})`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`(${kategori})`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`(${kelompok})`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`(${noItem})`);
  }
  if (params.param15 !== 'all') {
    conditions.push(`(${namaItem})`);
  }
  if (params.param16 == 1) {
    conditions.push(`a.qty_sisa>0`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` order by a.no_pp,a.no_item`;
  return dbEnt.query(selectSql);
};
const quRincianSpp = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const pemintaField = params.param3.split(',');
  const kategoriField = params.param6.split(',');
  const kelompokField = params.param9.split(',');
  const noItemField = params.param12.split(',');
  const namaItemField = params.param15.split(',');

  const peminta = pemintaField.map((code) => `a.peminta = "${code}"`).join(' OR ');
  const kategori = kelompokField.map((code) => `a.grp = "${code}"`).join(' OR ');
  const kelompok = kategoriField.map((code) => `a.kustom10 = "${code}"`).join(' OR ');
  const namaItem = namaItemField.map((code) => `a.nama_item = "${code}"`).join(' OR ');
  const noItem = noItemField.map((code) => `a.no_item = "${code}"`).join(' OR ');

  let conditions = [];
  selectSql = `select a.*
from
(select a.*,
       i.berat,
       i.no_item,i.nama_item,i.grp,i.kustom10,
       b.peminta,
       b.no_pp,
       b.dokumen,
       b.keterangan,
       b.tgl_pp,
       d.nama_dept,
       (a.qty_std*i.berat) as jmlberat
from tb_d_pp a
     left outer join tb_m_item i on i.kode_item = a.kode_item
     left outer join tb_m_pp b on b.kode_pp = a.kode_pp
     left outer join tb_m_dept d on d.kode_dept=b.kode_dept
)a
WHERE
   `;
  if (params.param16 !== 'all') {
    conditions.push(`a.tgl_pp between "${params.param16}"`);
    if (params.param17 !== 'all') {
      conditions.push(`"${params.param17} 23:59:59"`);
    }
  }
  // Peminta
  if (params.param1 !== 'all') {
    if (params.param1 == 1) {
      conditions.push(`a.peminta like "%${params.param2}%"`);
    }
    if (params.param1 == 2) {
      conditions.push(`a.peminta not like "%${params.param2}%"`);
    }
    if (params.param1 == 3) {
      conditions.push(`a.peminta = "${params.param2}"`);
    }
    if (params.param1 == 4) {
      conditions.push(`a.peminta <> "${params.param2}"`);
    }
    if (params.param1 == 5) {
      conditions.push(`a.peminta like "${params.param2}%"`);
    }
    if (params.param1 == 6) {
      conditions.push(`a.peminta not like "${params.param2}%"`);
    }
    if (params.param1 == 7) {
      conditions.push(`a.peminta like "%${params.param2}"`);
    }
    if (params.param1 == 8) {
      conditions.push(`a.peminta not like "%${params.param2}"`);
    }
  }

  // Kategori param4 dan param5
  if (params.param4 !== 'all') {
    if (params.param4 == 1) {
      conditions.push(`a.grp like "%${params.param5}%"`);
    }
    if (params.param4 == 2) {
      conditions.push(`a.grp not like "%${params.param5}%"`);
    }
    if (params.param4 == 3) {
      conditions.push(`a.grp = "${params.param5}"`);
    }
    if (params.param4 == 4) {
      conditions.push(`a.grp <> "${params.param5}"`);
    }
    if (params.param4 == 5) {
      conditions.push(`a.grp like "${params.param5}%"`);
    }
    if (params.param4 == 6) {
      conditions.push(`a.grp not like "${params.param5}%"`);
    }
    if (params.param4 == 7) {
      conditions.push(`a.grp like "%${params.param5}"`);
    }
    if (params.param4 == 8) {
      conditions.push(`a.grp not like "%${params.param5}"`);
    }
  }

  // Kelompok param7 dan param8
  if (params.param7 !== 'all') {
    if (params.param7 == 1) {
      conditions.push(`a.kustom10 like "%${params.param8}%"`);
    }
    if (params.param7 == 2) {
      conditions.push(`a.kustom10 not like "%${params.param8}%"`);
    }
    if (params.param7 == 3) {
      conditions.push(`a.kustom10 = "${params.param8}"`);
    }
    if (params.param7 == 4) {
      conditions.push(`a.kustom10 <> "${params.param8}"`);
    }
    if (params.param7 == 5) {
      conditions.push(`a.kustom10 like "${params.param8}%"`);
    }
    if (params.param7 == 6) {
      conditions.push(`a.kustom10 not like "${params.param8}%"`);
    }
    if (params.param7 == 7) {
      conditions.push(`a.kustom10 like "%${params.param8}"`);
    }
    if (params.param7 == 8) {
      conditions.push(`a.kustom10 not like "%${params.param8}"`);
    }
  }

  // No. Item param10 dan param11
  if (params.param10 !== 'all') {
    if (params.param10 == 1) {
      conditions.push(`a.nama_item like "%${params.param11}%"`);
    }
    if (params.param10 == 2) {
      conditions.push(`a.nama_item not like "%${params.param11}%"`);
    }
    if (params.param10 == 3) {
      conditions.push(`a.nama_item = "${params.param11}"`);
    }
    if (params.param10 == 4) {
      conditions.push(`a.nama_item <> "${params.param11}"`);
    }
    if (params.param10 == 5) {
      conditions.push(`a.nama_item like "${params.param11}%"`);
    }
    if (params.param10 == 6) {
      conditions.push(`a.nama_item not like "${params.param11}%"`);
    }
    if (params.param10 == 7) {
      conditions.push(`a.nama_item like "%${params.param11}"`);
    }
    if (params.param10 == 8) {
      conditions.push(`a.nama_item not like "%${params.param11}"`);
    }
  }

  // Nama Item param13 dan param14
  if (params.param13 !== 'all') {
    if (params.param13 == 1) {
      conditions.push(`a.no_item like "%${params.param14}%"`);
    }
    if (params.param13 == 2) {
      conditions.push(`a.no_item not like "%${params.param14}%"`);
    }
    if (params.param13 == 3) {
      conditions.push(`a.no_item = "${params.param14}"`);
    }
    if (params.param13 == 4) {
      conditions.push(`a.no_item <> "${params.param14}"`);
    }
    if (params.param13 == 5) {
      conditions.push(`a.no_item like "${params.param14}%"`);
    }
    if (params.param13 == 6) {
      conditions.push(`a.no_item not like "${params.param14}%"`);
    }
    if (params.param13 == 7) {
      conditions.push(`a.no_item like "%${params.param14}"`);
    }
    if (params.param13 == 8) {
      conditions.push(`a.no_item not like "%${params.param14}"`);
    }
  }

  if (params.param3 !== 'all') {
    conditions.push(`(${peminta})`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`(${kategori})`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`(${kelompok})`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`(${noItem})`);
  }
  if (params.param15 !== 'all') {
    conditions.push(`(${namaItem})`);
  }

  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` order by a.no_pp,a.no_item`;
  return dbEnt.query(selectSql);
};
const quMPo = async (ent, params, jenis) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql;

  let conditions = [];
  selectSql = `select *
from
(
select 
  a.*,concat(a.no_sp," [",a.status,"]")as nosp,
  b.no_supp, c.nama_relasi, b.tipe,
  concat(b.no_supp, ' - ',c.nama_relasi) as nama_supplier,
  t.nama_termin,
  e.no_pp
from tb_m_Sp a
left outer join tb_m_supp b on b.kode_supp=a.kode_supp
left outer join tb_m_relasi c on c.kode_relasi=b.kode_relasi
left join tb_d_sp d on d.kode_sp=a.kode_sp
left outer join tb_m_termin t on t.kode_termin=a.kode_termin
left join tb_m_pp e on e.kode_pp=d.kode_pp
group by a.kode_sp
) a
WHERE
   `;
  const namaRelasiField = params.param3.split(',');

  const namaRelasi = namaRelasiField.map((code) => `a.nama_relasi = "${code}"`).join(' OR ');
  if (jenis === 'ShowMpoAll') {
    if (params.param4 !== 'all') {
      conditions.push(`(a.tgl_sp between "${params.param4}"`);
      if (params.param5 !== 'all') {
        conditions.push(`"${params.param5} 23:59:59")`);
      }
    }
    conditions.push('a.tipe like "%Lokal%"');
    if (params.param1 !== 'all') {
      if (params.param1 == 1) {
        conditions.push(`a.nama_relasi like "%${params.param2}%"`);
      }
      if (params.param1 == 2) {
        conditions.push(`a.nama_relasi not like "%${params.param2}%"`);
      }
      if (params.param1 == 3) {
        conditions.push(`a.nama_relasi = "${params.param2}"`);
      }
      if (params.param1 == 4) {
        conditions.push(`a.nama_relasi <> "${params.param2}"`);
      }
      if (params.param1 == 5) {
        conditions.push(`a.nama_relasi like "${params.param2}%"`);
      }
      if (params.param1 == 6) {
        conditions.push(`a.nama_relasi not like "${params.param2}%"`);
      }
      if (params.param1 == 7) {
        conditions.push(`a.nama_relasi like "%${params.param2}"`);
      }
      if (params.param1 == 8) {
        conditions.push(`a.nama_relasi not like "%${params.param2}"`);
      }
    }
    if (params.param3 !== 'all') {
      conditions.push(`(${namaRelasi})`);
    }
  } else {
    if (params.param1 !== 'all') {
      if (params.param3 !== 'all') {
        conditions.push(`(a.tgl_sp between "${params.param3}"`);
        if (params.param3 !== 'all') {
          conditions.push(`"${params.param3} 23:59:59")`);
        }
      }
      conditions.push(`a.kode_supp = "${params.param1}"`);
    } else {
      if (params.param2 !== 'all') {
        conditions.push(`a.tgl_sp between "${params.param2}"`);
        if (params.param3 !== 'all') {
          conditions.push(`"${params.param3} 23:59:59"`);
        }
      }
    }
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += jenis === 'ShowMpoAll' ? '' : ' order by a.no_supp';
  return dbEnt.query(selectSql);
};
const quMpostd = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const pemintaField = params.param3.split(',');
  const kategoriField = params.param6.split(',');
  const kelompokField = params.param9.split(',');
  const noItemField = params.param12.split(',');
  const namaItemField = params.param15.split(',');

  const peminta = pemintaField.map((code) => `a.nama_relasi = "${code}"`).join(' OR ');
  const kelompok = kategoriField.map((code) => `a.kustom10 = "${code}"`).join(' OR ');
  const kategori = kelompokField.map((code) => `a.grp = "${code}"`).join(' OR ');
  const namaItem = namaItemField.map((code) => `a.nama_item = "${code}"`).join(' OR ');
  const noItem = noItemField.map((code) => `a.no_item = "${code}"`).join(' OR ');

  let conditions = [];
  selectSql = `select a.*
from
(select 
  a.*,(i.berat * (a.qty_sisa-a.qty_batal)) as jml_berat,
  (cast((ifnull(a.harga_mu,0)- ifnull(a.diskon_mu,0)-ifnull(a.potongan_mu,0))*(a.qty_sisa-a.qty_batal) 
      as decimal(18,4)))as jumlah_rp_sisa2,
  (ifnull(a.qty_std,0)-ifnull(a.qty_sisa,0)-ifnull(a.qty_batal,0))as diterima,
  b.no_sp,b.tgl_sp,b.keterangan,
  s.no_supp,s.tipe,
  r.nama_relasi,
  concat("[",s.no_supp,"] - ",r.nama_relasi) as  relasi,
  i.no_item,i.nama_item,i.grp,i.kustom10 
from tb_d_sp a
left outer join tb_m_sp b on b.kode_sp=a.kode_sp
left outer join tb_m_item i on i.kode_item=a.kode_item
left outer join tb_m_supp s on s.kode_supp=b.kode_supp
left outer join tb_m_relasi r on r.kode_relasi=s.kode_relasi
where b.approval='Y'
) a 
WHERE
   `;
  if (params.param16 !== 'all') {
    conditions.push(`(a.tgl_sp between "${params.param16}"`);
    if (params.param17 !== 'all') {
      conditions.push(`"${params.param17} 23:59:59")`);
    }
  }
  conditions.push(`a.tipe LIKE "%Lokal%"`);
  // Peminta
  if (params.param1 !== 'all') {
    if (params.param1 == 1) {
      conditions.push(`a.nama_relasi like "%${params.param2}%"`);
    }
    if (params.param1 == 2) {
      conditions.push(`a.nama_relasi not like "%${params.param2}%"`);
    }
    if (params.param1 == 3) {
      conditions.push(`a.nama_relasi = "${params.param2}"`);
    }
    if (params.param1 == 4) {
      conditions.push(`a.nama_relasi <> "${params.param2}"`);
    }
    if (params.param1 == 5) {
      conditions.push(`a.nama_relasi like "${params.param2}%"`);
    }
    if (params.param1 == 6) {
      conditions.push(`a.nama_relasi not like "${params.param2}%"`);
    }
    if (params.param1 == 7) {
      conditions.push(`a.nama_relasi like "%${params.param2}"`);
    }
    if (params.param1 == 8) {
      conditions.push(`a.nama_relasi not like "%${params.param2}"`);
    }
  }

  // Kategori param4 dan param5
  if (params.param4 !== 'all') {
    if (params.param4 == 1) {
      conditions.push(`a.grp like "%${params.param5}%"`);
    }
    if (params.param4 == 2) {
      conditions.push(`a.grp not like "%${params.param5}%"`);
    }
    if (params.param4 == 3) {
      conditions.push(`a.grp = "${params.param5}"`);
    }
    if (params.param4 == 4) {
      conditions.push(`a.grp <> "${params.param5}"`);
    }
    if (params.param4 == 5) {
      conditions.push(`a.grp like "${params.param5}%"`);
    }
    if (params.param4 == 6) {
      conditions.push(`a.grp not like "${params.param5}%"`);
    }
    if (params.param4 == 7) {
      conditions.push(`a.grp like "%${params.param5}"`);
    }
    if (params.param4 == 8) {
      conditions.push(`a.grp not like "%${params.param5}"`);
    }
  }

  // Kelompok param7 dan param8
  if (params.param7 !== 'all') {
    if (params.param7 == 1) {
      conditions.push(`a.kustom10 like "%${params.param8}%"`);
    }
    if (params.param7 == 2) {
      conditions.push(`a.kustom10 not like "%${params.param8}%"`);
    }
    if (params.param7 == 3) {
      conditions.push(`a.kustom10 = "${params.param8}"`);
    }
    if (params.param7 == 4) {
      conditions.push(`a.kustom10 <> "${params.param8}"`);
    }
    if (params.param7 == 5) {
      conditions.push(`a.kustom10 like "${params.param8}%"`);
    }
    if (params.param7 == 6) {
      conditions.push(`a.kustom10 not like "${params.param8}%"`);
    }
    if (params.param7 == 7) {
      conditions.push(`a.kustom10 like "%${params.param8}"`);
    }
    if (params.param7 == 8) {
      conditions.push(`a.kustom10 not like "%${params.param8}"`);
    }
  }

  // No. Item param10 dan param11
  if (params.param10 !== 'all') {
    if (params.param10 == 1) {
      conditions.push(`a.no_item like "%${params.param11}%"`);
    }
    if (params.param10 == 2) {
      conditions.push(`a.no_item not like "%${params.param11}%"`);
    }
    if (params.param10 == 3) {
      conditions.push(`a.no_item = "${params.param11}"`);
    }
    if (params.param10 == 4) {
      conditions.push(`a.no_item <> "${params.param11}"`);
    }
    if (params.param10 == 5) {
      conditions.push(`a.no_item like "${params.param11}%"`);
    }
    if (params.param10 == 6) {
      conditions.push(`a.no_item not like "${params.param11}%"`);
    }
    if (params.param10 == 7) {
      conditions.push(`a.no_item like "%${params.param11}"`);
    }
    if (params.param10 == 8) {
      conditions.push(`a.no_item not like "%${params.param11}"`);
    }
  }

  // Nama Item param13 dan param14
  if (params.param13 !== 'all') {
    if (params.param13 == 1) {
      conditions.push(`a.nama_item like "%${params.param14}%"`);
    }
    if (params.param13 == 2) {
      conditions.push(`a.nama_item not like "%${params.param14}%"`);
    }
    if (params.param13 == 3) {
      conditions.push(`a.nama_item = "${params.param14}"`);
    }
    if (params.param13 == 4) {
      conditions.push(`a.nama_item <> "${params.param14}"`);
    }
    if (params.param13 == 5) {
      conditions.push(`a.nama_item like "${params.param14}%"`);
    }
    if (params.param13 == 6) {
      conditions.push(`a.nama_item not like "${params.param14}%"`);
    }
    if (params.param13 == 7) {
      conditions.push(`a.nama_item like "%${params.param14}"`);
    }
    if (params.param13 == 8) {
      conditions.push(`a.nama_item not like "%${params.param14}"`);
    }
  }

  if (params.param3 !== 'all') {
    conditions.push(`(${peminta})`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`(${kategori})`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`(${kelompok})`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`(${noItem})`);
  }
  if (params.param15 !== 'all') {
    conditions.push(`(${namaItem})`);
  }
  if (params.param18 === 'OST') {
    conditions.push(`a.qty_sisa>0`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` order by a.no_sp,a.no_item`;
  return dbEnt.query(selectSql);
};
const quRincianPo = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const pemintaField = params.param3.split(',');
  const kategoriField = params.param6.split(',');
  const kelompokField = params.param9.split(',');
  const noItemField = params.param12.split(',');
  const namaItemField = params.param15.split(',');

  const peminta = pemintaField.map((code) => `a.nama_relasi = "${code}"`).join(' OR ');
  const kelompok = kategoriField.map((code) => `a.kustom10 = "${code}"`).join(' OR ');
  const kategori = kelompokField.map((code) => `a.grp = "${code}"`).join(' OR ');
  const namaItem = namaItemField.map((code) => `a.nama_item = "${code}"`).join(' OR ');
  const noItem = noItemField.map((code) => `a.no_item = "${code}"`).join(' OR ');

  let conditions = [];
  selectSql = `select a.* 
from
(select 
  a.*,a.harga_mu*b.kurs as harga_rp,
  b.userid as peminta,b.no_sp,b.keterangan,b.alamat_kirim as alamat,b.tgl_berlaku,b.fob,
  b.tgl_sp,b.tgl_berlaku as tgl_blk,
  b.total_rp, b.kirim_rp, b.diskon_dok_rp, b.total_pajak_rp, b.netto_rp, b.tgl_kirim,
  c.no_pp, 
  d.kode_supp,
  e.nama_relasi,e.alamat as alamat_relasi,
  f.no_item,f.nama_item,f.grp,f.kustom10
from tb_d_sp a
left outer join tb_m_sp b on b.kode_sp=a.kode_sp
left outer join tb_m_pp C on C.kode_pp=a.kode_pp
left outer join tb_m_supp d on d.kode_supp=b.kode_supp
left outer join tb_m_relasi e on e.kode_relasi=d.kode_relasi
left outer join tb_m_item f on f.kode_item=a.kode_item
where d.tipe like "%Lokal%"
) a
WHERE
   `;
  if (params.param16 !== 'all') {
    conditions.push(`(a.tgl_sp between "${params.param16}"`);
    if (params.param17 !== 'all') {
      conditions.push(`"${params.param17} 23:59:59")`);
    }
  }
  // Peminta
  if (params.param1 !== 'all') {
    if (params.param1 == 1) {
      conditions.push(`a.nama_relasi like "%${params.param2}%"`);
    }
    if (params.param1 == 2) {
      conditions.push(`a.nama_relasi not like "%${params.param2}%"`);
    }
    if (params.param1 == 3) {
      conditions.push(`a.nama_relasi = "${params.param2}"`);
    }
    if (params.param1 == 4) {
      conditions.push(`a.nama_relasi <> "${params.param2}"`);
    }
    if (params.param1 == 5) {
      conditions.push(`a.nama_relasi like "${params.param2}%"`);
    }
    if (params.param1 == 6) {
      conditions.push(`a.nama_relasi not like "${params.param2}%"`);
    }
    if (params.param1 == 7) {
      conditions.push(`a.nama_relasi like "%${params.param2}"`);
    }
    if (params.param1 == 8) {
      conditions.push(`a.nama_relasi not like "%${params.param2}"`);
    }
  }

  // Kategori param4 dan param5
  if (params.param4 !== 'all') {
    if (params.param4 == 1) {
      conditions.push(`a.grp like "%${params.param5}%"`);
    }
    if (params.param4 == 2) {
      conditions.push(`a.grp not like "%${params.param5}%"`);
    }
    if (params.param4 == 3) {
      conditions.push(`a.grp = "${params.param5}"`);
    }
    if (params.param4 == 4) {
      conditions.push(`a.grp <> "${params.param5}"`);
    }
    if (params.param4 == 5) {
      conditions.push(`a.grp like "${params.param5}%"`);
    }
    if (params.param4 == 6) {
      conditions.push(`a.grp not like "${params.param5}%"`);
    }
    if (params.param4 == 7) {
      conditions.push(`a.grp like "%${params.param5}"`);
    }
    if (params.param4 == 8) {
      conditions.push(`a.grp not like "%${params.param5}"`);
    }
  }

  // Kelompok param7 dan param8
  if (params.param7 !== 'all') {
    if (params.param7 == 1) {
      conditions.push(`a.kustom10 like "%${params.param8}%"`);
    }
    if (params.param7 == 2) {
      conditions.push(`a.kustom10 not like "%${params.param8}%"`);
    }
    if (params.param7 == 3) {
      conditions.push(`a.kustom10 = "${params.param8}"`);
    }
    if (params.param7 == 4) {
      conditions.push(`a.kustom10 <> "${params.param8}"`);
    }
    if (params.param7 == 5) {
      conditions.push(`a.kustom10 like "${params.param8}%"`);
    }
    if (params.param7 == 6) {
      conditions.push(`a.kustom10 not like "${params.param8}%"`);
    }
    if (params.param7 == 7) {
      conditions.push(`a.kustom10 like "%${params.param8}"`);
    }
    if (params.param7 == 8) {
      conditions.push(`a.kustom10 not like "%${params.param8}"`);
    }
  }

  // No. Item param10 dan param11
  if (params.param10 !== 'all') {
    if (params.param10 == 1) {
      conditions.push(`a.no_item like "%${params.param11}%"`);
    }
    if (params.param10 == 2) {
      conditions.push(`a.no_item not like "%${params.param11}%"`);
    }
    if (params.param10 == 3) {
      conditions.push(`a.no_item = "${params.param11}"`);
    }
    if (params.param10 == 4) {
      conditions.push(`a.no_item <> "${params.param11}"`);
    }
    if (params.param10 == 5) {
      conditions.push(`a.no_item like "${params.param11}%"`);
    }
    if (params.param10 == 6) {
      conditions.push(`a.no_item not like "${params.param11}%"`);
    }
    if (params.param10 == 7) {
      conditions.push(`a.no_item like "%${params.param11}"`);
    }
    if (params.param10 == 8) {
      conditions.push(`a.no_item not like "%${params.param11}"`);
    }
  }

  // Nama Item param13 dan param14
  if (params.param13 !== 'all') {
    if (params.param13 == 1) {
      conditions.push(`a.nama_item like "%${params.param14}%"`);
    }
    if (params.param13 == 2) {
      conditions.push(`a.nama_item not like "%${params.param14}%"`);
    }
    if (params.param13 == 3) {
      conditions.push(`a.nama_item = "${params.param14}"`);
    }
    if (params.param13 == 4) {
      conditions.push(`a.nama_item <> "${params.param14}"`);
    }
    if (params.param13 == 5) {
      conditions.push(`a.nama_item like "${params.param14}%"`);
    }
    if (params.param13 == 6) {
      conditions.push(`a.nama_item not like "${params.param14}%"`);
    }
    if (params.param13 == 7) {
      conditions.push(`a.nama_item like "%${params.param14}"`);
    }
    if (params.param13 == 8) {
      conditions.push(`a.nama_item not like "%${params.param14}"`);
    }
  }

  if (params.param3 !== 'all') {
    conditions.push(`(${peminta})`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`(${kategori})`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`(${kelompok})`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`(${noItem})`);
  }
  if (params.param15 !== 'all') {
    conditions.push(`(${namaItem})`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` order by a.no_sp,a.no_item`;
  return dbEnt.query(selectSql);
};

const quMLpb = async (ent, params, jenis) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const pemintaField = params.param3.split(',');
  const kategoriField = params.param6.split(',');
  const kelompokField = params.param9.split(',');
  const noItemField = params.param12.split(',');
  const namaItemField = params.param15.split(',');

  const peminta = pemintaField.map((code) => `a.nama_relasi = "${code}"`).join(' OR ');
  const kelompok = kategoriField.map((code) => `a.kustom10 = "${code}"`).join(' OR ');
  const kategori = kelompokField.map((code) => `a.grp = "${code}"`).join(' OR ');
  const namaItem = namaItemField.map((code) => `a.nama_item = "${code}"`).join(' OR ');
  const noItem = noItemField.map((code) => `a.no_item = "${code}"`).join(' OR ');

  let conditions = [];
  selectSql = `select a.* from (
select 
  a.*,concat(a.no_lpb," [",a.status,"]")as nolpb,
  a.no_reff as NoSj,
  b.no_supp, c.nama_relasi, b.tipe,
  concat(b.no_supp, ' - ', c.nama_relasi) as nama_relasi_no, 
  e.no_sp,
  i.no_item,i.kustom10,
  left(i.no_item,3)as kode,
  i.nama_item,i.grp as grp,
  concat("[",left(i.no_item,3),"] - ",i.grp)as grup
from tb_m_lpb a
left outer join tb_m_supp b on b.kode_supp=a.kode_supp
left outer join tb_m_relasi c on c.kode_relasi=b.kode_relasi
left join tb_d_lpb d on d.kode_lpb=a.kode_lpb
left join tb_m_item i on i.kode_item=d.kode_item
left join tb_m_sp e on e.kode_sp=d.kode_sp
group by a.kode_lpb ) a
WHERE
   `;
  if (params.param16 !== 'all') {
    conditions.push(`(a.tgl_lpb between "${params.param16}"`);
    if (params.param17 !== 'all') {
      conditions.push(`"${params.param17} 23:59:59")`);
    }
  }
  conditions.push(`a.tipe LIKE "%Lokal%"`);
  if (params.param18 !== 'all') {
    conditions.push(`a.noSj LIKE "${params.param18}%"`);
  }
  if (jenis === 'ShowMlpbStd') {
    conditions.push(`a.status <> "faktur"`);
  }
  // Peminta
  if (params.param1 !== 'all') {
    if (params.param1 == 1) {
      conditions.push(`a.nama_relasi like "%${params.param2}%"`);
    }
    if (params.param1 == 2) {
      conditions.push(`a.nama_relasi not like "%${params.param2}%"`);
    }
    if (params.param1 == 3) {
      conditions.push(`a.nama_relasi = "${params.param2}"`);
    }
    if (params.param1 == 4) {
      conditions.push(`a.nama_relasi <> "${params.param2}"`);
    }
    if (params.param1 == 5) {
      conditions.push(`a.nama_relasi like "${params.param2}%"`);
    }
    if (params.param1 == 6) {
      conditions.push(`a.nama_relasi not like "${params.param2}%"`);
    }
    if (params.param1 == 7) {
      conditions.push(`a.nama_relasi like "%${params.param2}"`);
    }
    if (params.param1 == 8) {
      conditions.push(`a.nama_relasi not like "%${params.param2}"`);
    }
  }

  // Kategori param4 dan param5
  if (params.param4 !== 'all') {
    if (params.param4 == 1) {
      conditions.push(`a.grp like "%${params.param5}%"`);
    }
    if (params.param4 == 2) {
      conditions.push(`a.grp not like "%${params.param5}%"`);
    }
    if (params.param4 == 3) {
      conditions.push(`a.grp = "${params.param5}"`);
    }
    if (params.param4 == 4) {
      conditions.push(`a.grp <> "${params.param5}"`);
    }
    if (params.param4 == 5) {
      conditions.push(`a.grp like "${params.param5}%"`);
    }
    if (params.param4 == 6) {
      conditions.push(`a.grp not like "${params.param5}%"`);
    }
    if (params.param4 == 7) {
      conditions.push(`a.grp like "%${params.param5}"`);
    }
    if (params.param4 == 8) {
      conditions.push(`a.grp not like "%${params.param5}"`);
    }
  }

  // Kelompok param7 dan param8
  if (params.param7 !== 'all') {
    if (params.param7 == 1) {
      conditions.push(`a.kustom10 like "%${params.param8}%"`);
    }
    if (params.param7 == 2) {
      conditions.push(`a.kustom10 not like "%${params.param8}%"`);
    }
    if (params.param7 == 3) {
      conditions.push(`a.kustom10 = "${params.param8}"`);
    }
    if (params.param7 == 4) {
      conditions.push(`a.kustom10 <> "${params.param8}"`);
    }
    if (params.param7 == 5) {
      conditions.push(`a.kustom10 like "${params.param8}%"`);
    }
    if (params.param7 == 6) {
      conditions.push(`a.kustom10 not like "${params.param8}%"`);
    }
    if (params.param7 == 7) {
      conditions.push(`a.kustom10 like "%${params.param8}"`);
    }
    if (params.param7 == 8) {
      conditions.push(`a.kustom10 not like "%${params.param8}"`);
    }
  }

  // No. Item param10 dan param11
  if (params.param10 !== 'all') {
    if (params.param10 == 1) {
      conditions.push(`a.no_item like "%${params.param11}%"`);
    }
    if (params.param10 == 2) {
      conditions.push(`a.no_item not like "%${params.param11}%"`);
    }
    if (params.param10 == 3) {
      conditions.push(`a.no_item = "${params.param11}"`);
    }
    if (params.param10 == 4) {
      conditions.push(`a.no_item <> "${params.param11}"`);
    }
    if (params.param10 == 5) {
      conditions.push(`a.no_item like "${params.param11}%"`);
    }
    if (params.param10 == 6) {
      conditions.push(`a.no_item not like "${params.param11}%"`);
    }
    if (params.param10 == 7) {
      conditions.push(`a.no_item like "%${params.param11}"`);
    }
    if (params.param10 == 8) {
      conditions.push(`a.no_item not like "%${params.param11}"`);
    }
  }

  // Nama Item param13 dan param14
  if (params.param13 !== 'all') {
    if (params.param13 == 1) {
      conditions.push(`a.nama_item like "%${params.param14}%"`);
    }
    if (params.param13 == 2) {
      conditions.push(`a.nama_item not like "%${params.param14}%"`);
    }
    if (params.param13 == 3) {
      conditions.push(`a.nama_item = "${params.param14}"`);
    }
    if (params.param13 == 4) {
      conditions.push(`a.nama_item <> "${params.param14}"`);
    }
    if (params.param13 == 5) {
      conditions.push(`a.nama_item like "${params.param14}%"`);
    }
    if (params.param13 == 6) {
      conditions.push(`a.nama_item not like "${params.param14}%"`);
    }
    if (params.param13 == 7) {
      conditions.push(`a.nama_item like "%${params.param14}"`);
    }
    if (params.param13 == 8) {
      conditions.push(`a.nama_item not like "%${params.param14}"`);
    }
  }

  if (params.param3 !== 'all') {
    conditions.push(`(${peminta})`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`(${kategori})`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`(${kelompok})`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`(${noItem})`);
  }
  if (params.param15 !== 'all') {
    conditions.push(`(${namaItem})`);
  }

  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ``;
  return dbEnt.query(selectSql);
};

const SQLRcLPB = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const pemintaField = params.param3.split(',');
  const kategoriField = params.param6.split(',');
  const kelompokField = params.param9.split(',');
  const noItemField = params.param12.split(',');
  const namaItemField = params.param15.split(',');

  const peminta = pemintaField.map((code) => `a.nama_relasi = "${code}"`).join(' OR ');
  const kelompok = kategoriField.map((code) => `a.kustom10 = "${code}"`).join(' OR ');
  const kategori = kelompokField.map((code) => `a.grp = "${code}"`).join(' OR ');
  const namaItem = namaItemField.map((code) => `a.nama_item = "${code}"`).join(' OR ');
  const noItem = noItemField.map((code) => `a.no_item = "${code}"`).join(' OR ');
  let conditions = [];
  selectSql = `
        select a.* from 
(select 
  a.diskripsi,a.qty,a.qty_sj,a.satuan,a.sat_sj,a.id_lpb,
  b.no_sp as no_po,
  d.satuan as satuan_Po,
  c.no_lpb,c.tgl_lpb,
  c.tgl_sj,c.no_reff,c.dokumen as asal,c.via,c.pengemudi,c.nopol,c.keterangan,
  r.nama_relasi,r.alamat,r.alamat2,r.kota,
  i.no_item,i.berat*a.qty_std as berat,
  concat(c.no_lpb," [",c.status,"]")as nolpb,
  c.no_reff as NoSj,
  s.no_supp,s.tipe,
  concat(s.no_supp, ' - ', r.nama_relasi) as nama_relasi_no, 
  e.no_sp,
  i.kustom10,
  left(i.no_item,3)as kode,
  i.nama_item,i.grp as grp,
  concat("[",left(i.no_item,3),"] - ",i.grp)as grup,
  g.nama_gudang
from tb_d_lpb a
left outer join tb_m_sp b on b.kode_sp=a.kode_sp
left outer join tb_d_sp d on d.kode_sp=b.kode_sp
left outer join tb_m_lpb c on c.kode_lpb=a.kode_lpb
left outer join tb_m_supp s on s.kode_supp=c.kode_supp
left outer join tb_m_relasi r on r.kode_relasi=s.kode_relasi
left outer join tb_m_item i on i.kode_item=a.kode_item
left outer join tb_m_sp e on e.kode_sp=a.kode_sp
left outer join tb_m_gudang g on g.kode_gudang=c.kode_gudang
group by a.kode_lpb,a.id_lpb
order by  a.kode_lpb,a.id_lpb) a WHERE (a.tgl_lpb between "${params.param16}" AND "${params.param17} 23:59:59") AND
   `;
  // Peminta
  if (params.param1 !== 'all') {
    if (params.param1 == 1) {
      conditions.push(`a.nama_relasi like "%${params.param2}%"`);
    }
    if (params.param1 == 2) {
      conditions.push(`a.nama_relasi not like "%${params.param2}%"`);
    }
    if (params.param1 == 3) {
      conditions.push(`a.nama_relasi = "${params.param2}"`);
    }
    if (params.param1 == 4) {
      conditions.push(`a.nama_relasi <> "${params.param2}"`);
    }
    if (params.param1 == 5) {
      conditions.push(`a.nama_relasi like "${params.param2}%"`);
    }
    if (params.param1 == 6) {
      conditions.push(`a.nama_relasi not like "${params.param2}%"`);
    }
    if (params.param1 == 7) {
      conditions.push(`a.nama_relasi like "%${params.param2}"`);
    }
    if (params.param1 == 8) {
      conditions.push(`a.nama_relasi not like "%${params.param2}"`);
    }
  }

  // Kategori param4 dan param5
  if (params.param4 !== 'all') {
    if (params.param4 == 1) {
      conditions.push(`a.grp like "%${params.param5}%"`);
    }
    if (params.param4 == 2) {
      conditions.push(`a.grp not like "%${params.param5}%"`);
    }
    if (params.param4 == 3) {
      conditions.push(`a.grp = "${params.param5}"`);
    }
    if (params.param4 == 4) {
      conditions.push(`a.grp <> "${params.param5}"`);
    }
    if (params.param4 == 5) {
      conditions.push(`a.grp like "${params.param5}%"`);
    }
    if (params.param4 == 6) {
      conditions.push(`a.grp not like "${params.param5}%"`);
    }
    if (params.param4 == 7) {
      conditions.push(`a.grp like "%${params.param5}"`);
    }
    if (params.param4 == 8) {
      conditions.push(`a.grp not like "%${params.param5}"`);
    }
  }

  // Kelompok param7 dan param8
  if (params.param7 !== 'all') {
    if (params.param7 == 1) {
      conditions.push(`a.kustom10 like "%${params.param8}%"`);
    }
    if (params.param7 == 2) {
      conditions.push(`a.kustom10 not like "%${params.param8}%"`);
    }
    if (params.param7 == 3) {
      conditions.push(`a.kustom10 = "${params.param8}"`);
    }
    if (params.param7 == 4) {
      conditions.push(`a.kustom10 <> "${params.param8}"`);
    }
    if (params.param7 == 5) {
      conditions.push(`a.kustom10 like "${params.param8}%"`);
    }
    if (params.param7 == 6) {
      conditions.push(`a.kustom10 not like "${params.param8}%"`);
    }
    if (params.param7 == 7) {
      conditions.push(`a.kustom10 like "%${params.param8}"`);
    }
    if (params.param7 == 8) {
      conditions.push(`a.kustom10 not like "%${params.param8}"`);
    }
  }

  // No. Item param10 dan param11
  if (params.param10 !== 'all') {
    if (params.param10 == 1) {
      conditions.push(`a.no_item like "%${params.param11}%"`);
    }
    if (params.param10 == 2) {
      conditions.push(`a.no_item not like "%${params.param11}%"`);
    }
    if (params.param10 == 3) {
      conditions.push(`a.no_item = "${params.param11}"`);
    }
    if (params.param10 == 4) {
      conditions.push(`a.no_item <> "${params.param11}"`);
    }
    if (params.param10 == 5) {
      conditions.push(`a.no_item like "${params.param11}%"`);
    }
    if (params.param10 == 6) {
      conditions.push(`a.no_item not like "${params.param11}%"`);
    }
    if (params.param10 == 7) {
      conditions.push(`a.no_item like "%${params.param11}"`);
    }
    if (params.param10 == 8) {
      conditions.push(`a.no_item not like "%${params.param11}"`);
    }
  }

  // Nama Item param13 dan param14
  if (params.param13 !== 'all') {
    if (params.param13 == 1) {
      conditions.push(`a.nama_item like "%${params.param14}%"`);
    }
    if (params.param13 == 2) {
      conditions.push(`a.nama_item not like "%${params.param14}%"`);
    }
    if (params.param13 == 3) {
      conditions.push(`a.nama_item = "${params.param14}"`);
    }
    if (params.param13 == 4) {
      conditions.push(`a.nama_item <> "${params.param14}"`);
    }
    if (params.param13 == 5) {
      conditions.push(`a.nama_item like "${params.param14}%"`);
    }
    if (params.param13 == 6) {
      conditions.push(`a.nama_item not like "${params.param14}%"`);
    }
    if (params.param13 == 7) {
      conditions.push(`a.nama_item like "%${params.param14}"`);
    }
    if (params.param13 == 8) {
      conditions.push(`a.nama_item not like "%${params.param14}"`);
    }
  }
  if (params.param3 !== 'all') {
    conditions.push(`(${peminta})`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`(${kategori})`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`(${kelompok})`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`(${noItem})`);
  }
  if (params.param15 !== 'all') {
    conditions.push(`(${namaItem})`);
  }
  if (params.param18 !== 'all') {
    conditions.push(`a.no_lpb LIKE "${params.param18}%"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += 'a.tipe LIKE "%Lokal%"';
  }
  selectSql += ``;
  return dbEnt.query(selectSql);
};
const ShowLpbPerSupplier = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        select a.* from (
select 
  a.*,concat(a.no_lpb," [",a.status,"]")as nolpb,
  a.no_reff as NoSj,
  b.no_supp, c.nama_relasi, b.tipe,
  concat(b.no_supp, ' - ', c.nama_relasi) as nama_relasi_no, 
  e.no_sp,
  i.no_item,i.kustom10,
  left(i.no_item,3)as kode,
  i.nama_item,i.grp as grp,
  concat("[",left(i.no_item,3),"] - ",i.grp)as grup
from tb_m_lpb a
left outer join tb_m_supp b on b.kode_supp=a.kode_supp
left outer join tb_m_relasi c on c.kode_relasi=b.kode_relasi
left join tb_d_lpb d on d.kode_lpb=a.kode_lpb
left join tb_m_item i on i.kode_item=d.kode_item
left join tb_m_sp e on e.kode_sp=d.kode_sp
group by a.kode_lpb ) a WHERE
   `;
  const selectDetailQuery = `SELECT 
  a.*,
  b.no_sp AS no_po,
  d.satuan AS satuan_Po,
  c.no_lpb,c.tgl_sj,c.no_reff,c.dokumen AS asal,c.via,c.pengemudi,c.nopol,c.keterangan,
  c.tgl_lpb, 
  r.nama_relasi,r.alamat,r.alamat2,r.kota,
  i.no_item,i.berat*a.qty_std AS berat,g.nama_gudang,
  c.total_rp,c.diskon_dok_rp,c.total_pajak_rp,(c.kirim_mu * f.kurs) AS kirim_rp, c.netto_rp,
  IF(c.kena_pajak='E', c.total_rp,
    IF(c.kena_pajak='I', c.netto_rp-(c.kirim_mu * f.kurs)-c.total_pajak_rp, 0)) AS dpp_rp
FROM tb_d_lpb a
LEFT OUTER JOIN tb_m_sp b ON b.kode_sp=a.kode_sp
LEFT OUTER JOIN tb_d_sp d ON d.kode_sp=a.kode_sp AND d.id_sp=a.id_sp
LEFT OUTER JOIN tb_m_lpb c ON c.kode_lpb=a.kode_lpb
LEFT OUTER JOIN tb_m_supp s ON s.kode_supp=c.kode_supp
LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
LEFT OUTER JOIN tb_m_kurs f ON f.kode_mu = s.kode_mu
LEFT OUTER JOIN tb_m_item i ON i.kode_item=a.kode_item
LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=c.kode_gudang WHERE c.no_lpb= :no_lpb;`;
  if (params.param1 !== 'all') {
    conditions.push(`${params.param3 !== 'all' ? '(' : ''}a.tgl_lpb between "${params.param1}"`);
    if (params.param2 !== 'all') {
      conditions.push(`"${params.param2} 23:59:59"${params.param3 !== 'all' ? ')' : ''}`);
    }
  }
  if (params.param3 !== 'all') {
    conditions.push(`a.kode_supp="${params.param3}"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` order by a.no_supp`;
  const [master] = await dbEnt.query(selectSql);
  const modifiedDataMaster = await Promise.all(
    master.map(async (item) => {
      const [detail] = await dbEnt.query(selectDetailQuery, {
        replacements: { no_lpb: item.no_lpb },
      });
      return (modifiedItem = {
        ...item,
        detail: detail,
      });
    }),
  );
  return modifiedDataMaster;
};
const ShowMmpbAll = async (ent, params, type) => {
  console.log(type);
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  selectSql = `
        select 
  a.*,
  b.no_supp,
  c.nama_relasi,
  e.nama_gudang,
  c.alamat AS alamat1,
  c.alamat2 AS alamat2,
  c.telp,
  c.fax
from tb_m_mpb a
left outer join tb_m_supp b on b.kode_supp=a.kode_supp
left outer join tb_m_relasi c on c.kode_relasi=b.kode_relasi
left join tb_m_gudang e on e.kode_gudang=a.kode_gudang WHERE (a.tgl_mpb between :awal and :akhir) and b.tipe like :tipe ${
    type === 'OD' ? 'AND status <> "Tertutup"' : ''
  } `;
  return dbEnt.query(selectSql, {
    replacements: {
      awal: params.param1,
      akhir: params.param2 + ' 23:59:59',
      tipe: '%Lokal%',
    },
  });
};

const quDMPB = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `
        select 
  a.*,
  b.*,
  c.no_lpb,c.tgl_lpb,
  d.no_sp,
  e.no_pp,
  r.nama_relasi,r.alamat,r.alamat2,r.kota,
  g.nama_gudang,
  i.no_item,
  IF(b.total_pajak_rp>0,
  IF(b.total_rp=b.netto_rp,b.netto_rp-b.total_pajak_rp,b.total_rp)
     ,0) AS dpp_rp
from tb_d_mpb a
left outer join tb_m_mpb b on b.kode_mpb=a.kode_mpb
left outer join tb_m_lpb c on c.kode_lpb=a.kode_lpb
left outer join tb_m_sp d on d.kode_sp=a.kode_sp
left outer join tb_m_pp e on e.kode_pp=a.kode_pp
left outer join tb_m_supp s on s.kode_supp=b.kode_supp
left outer join tb_m_relasi r on r.kode_relasi=s.kode_relasi
left outer join tb_m_gudang g on g.kode_gudang= b.kode_gudang
left outer join tb_m_item i on i.kode_item=a.kode_item
WHERE a.kode_mpb = :kode_mpb
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_mpb: params.param1,
    },
  });
};

const ShowMpbPerSupp = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        select 
  a.*,
  b.no_supp,
  c.nama_relasi,
  e.nama_gudang,
  c.alamat AS alamat1,
  c.alamat2 AS alamat2,
  c.telp,
  c.fax
from tb_m_mpb a
left outer join tb_m_supp b on b.kode_supp=a.kode_supp
left outer join tb_m_relasi c on c.kode_relasi=b.kode_relasi
left join tb_m_gudang e on e.kode_gudang=a.kode_gudang WHERE 
   `;
  const selectDetailQuery = `select 
  a.*,
  b.*,
  c.no_lpb,c.tgl_lpb,
  d.no_sp,
  e.no_pp,
  r.nama_relasi,r.alamat,r.alamat2,r.kota,
  g.nama_gudang,
  i.no_item,
  IF(b.total_pajak_rp>0,
  IF(b.total_rp=b.netto_rp,b.netto_rp-b.total_pajak_rp,b.total_rp)
     ,0) AS dpp_rp
from tb_d_mpb a
left outer join tb_m_mpb b on b.kode_mpb=a.kode_mpb
left outer join tb_m_lpb c on c.kode_lpb=a.kode_lpb
left outer join tb_m_sp d on d.kode_sp=a.kode_sp
left outer join tb_m_pp e on e.kode_pp=a.kode_pp
left outer join tb_m_supp s on s.kode_supp=b.kode_supp
left outer join tb_m_relasi r on r.kode_relasi=s.kode_relasi
left outer join tb_m_gudang g on g.kode_gudang= b.kode_gudang
left outer join tb_m_item i on i.kode_item=a.kode_item where a.kode_mpb= :kode_mpb`;
  if (params.param1 !== 'all') {
    conditions.push(`${params.param3 !== 'all' ? '(' : ''}a.tgl_mpb between "${params.param1}"`);
    if (params.param2 !== 'all') {
      conditions.push(`"${params.param2} 23:59:59"${params.param3 !== 'all' ? ')' : ''}`);
    }
  }

  if (params.param3 !== 'all') {
    conditions.push(`a.kode_supp="${params.param3}"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += `order by b.no_supp`;
  const [master] = await dbEnt.query(selectSql);
  const modifiedDataMaster = await Promise.all(
    master.map(async (item) => {
      const [detail] = await dbEnt.query(selectDetailQuery, {
        replacements: { kode_mpb: item.kode_mpb },
      });
      const newDetail = addLineNumbersByField(detail, 'kode_mpb');
      return (modifiedItem = {
        ...item,
        detail: newDetail,
      });
    }),
  );
  return modifiedDataMaster;
};
const ShowMfbAll = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        select a.* from
(
select a.*,concat(a.no_fb," [",a.status,"]")as nofb,
       b.no_supp, b.tipe,
       b.kode_pajak,c.nama_relasi,
       concat(b.no_supp, ' - ', c.nama_relasi) as supplier,
       k.simbol,
       d.nama_termin,
       d.tempo,
       adddate(a.tgl_fb,d.tempo) as jatuh_tempo
from tb_m_fb a
     left outer join tb_m_supp b on b.kode_supp = a.kode_supp
     left outer join tb_m_relasi c on c.kode_relasi = b.kode_relasi
     left outer join tb_m_termin d on d.kode_termin = a.kode_termin
     left outer join tb_m_kurs k on k.kode_mu = a.kode_mu
group by a.kode_fb 
) a WHERE (a.tgl_fb between :awal and :akhir) and a.tipe like :tipe 
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      awal: params.param1,
      akhir: params.param2 + ' 23:59:59',
      tipe: '%Lokal%',
    },
  });
};
const ShowMfbStd = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        select a.* from
(
select a.*,concat(a.no_fb," [",a.status,"]")as nofb,
       b.no_supp, b.tipe,
       b.kode_pajak,c.nama_relasi,
       concat(b.no_supp, ' - ', c.nama_relasi) as supplier,
       k.simbol,
       d.nama_termin,
       d.tempo,
       adddate(a.tgl_fb,d.tempo) as jatuh_tempo
from tb_m_fb a
     left outer join tb_m_supp b on b.kode_supp = a.kode_supp
     left outer join tb_m_relasi c on c.kode_relasi = b.kode_relasi
     left outer join tb_m_termin d on d.kode_termin = a.kode_termin
     left outer join tb_m_kurs k on k.kode_mu = a.kode_mu
group by a.kode_fb 
) a WHERE (a.tgl_fb between :awal and :akhir) and a.status <> "Tertutup" and a.tipe like :tipe 
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      awal: params.param1,
      akhir: params.param2 + ' 23:59:59',
      tipe: '%Lokal%',
    },
  });
};
const ShowRincianFb = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        select a.* from
(
select a.*,concat(a.no_fb," [",a.status,"]")as nofb,
       b.no_supp, b.tipe,
       b.kode_pajak,c.nama_relasi,
       concat(b.no_supp, ' - ', c.nama_relasi) as supplier,
       k.simbol,
       d.nama_termin,
       d.tempo,
       adddate(a.tgl_fb,d.tempo) as jatuh_tempo
from tb_m_fb a
     left outer join tb_m_supp b on b.kode_supp = a.kode_supp
     left outer join tb_m_relasi c on c.kode_relasi = b.kode_relasi
     left outer join tb_m_termin d on d.kode_termin = a.kode_termin
     left outer join tb_m_kurs k on k.kode_mu = a.kode_mu
group by a.kode_fb 
) a WHERE (a.tgl_fb between :awal and :akhir) and a.tipe like :tipe 
   `;
  const [master] = await dbEnt.query(selectSql, {
    replacements: {
      awal: params.param1,
      akhir: params.param2 + ' 23:59:59',
      tipe: '%Lokal%',
    },
  });

  const selectDetailQuery = `select a.*,
       b.no_fb,
       b.tgl_fb,b.tgl_trxfb,  
       b.total_rp,
       b.total_mu,
       b.kirim_mu,
       b.diskon_dok_mu,
       b.lunas_pajak,
       b.total_pajak_mu,
       b.memo_mu,
       b.netto_mu,
       b.total_diskon_rp,
       b.total_pajak_rp,
       b.netto_rp,
       b.kode_supp,
       b.kode_termin,
       b.keterangan,
       d.nama_relasi,
       t.tempo,
       t.nama_termin,
       l.no_lpb,
       k.simbol,
       i.no_item,
       adddate(b.tgl_trxfb,t.tempo) as jatuh_tempo,
  IF(b.kena_pajak='I', b.netto_mu-b.kirim_mu-b.total_pajak_mu,
    IF(b.kena_pajak='E', b.total_mu-b.diskon_dok_mu,0)) AS dpp_mu  
from tb_d_fb a
     left outer join tb_m_fb b on b.kode_fb = a.kode_fb
     left outer join tb_m_supp c on c.kode_supp = b.kode_supp
     left outer join tb_m_relasi d on d.kode_relasi = c.kode_relasi
     left outer join tb_m_termin t on t.kode_termin = b.kode_termin
     left outer join tb_m_item i on i.kode_item = a.kode_item
     left outer join tb_m_kurs k on k.kode_mu = b.kode_mu
     left outer join tb_m_lpb l on l.kode_lpb = a.kode_lpb
where b.no_fb= :no_fb
group by a.kode_fb,a.id_fb`;
  const modifiedDataMaster = await Promise.all(
    master.map(async (item) => {
      const [detail] = await dbEnt.query(selectDetailQuery, {
        replacements: { no_fb: item.no_fb },
      });
      const newDetail = addLineNumbersByField(detail, 'kode_fb');
      return (modifiedItem = {
        ...item,
        detail: newDetail,
      });
    }),
  );
  return modifiedDataMaster;
};

const ShowFbPerSupplier = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const pemintaField = params.param3.split(',');

  const peminta = pemintaField.map((code) => `a.nama_relasi = "${code}"`).join(' OR ');

  let conditions = [];
  selectDetailQuery = `select a.*,
       b.no_fb,
       b.tgl_fb,b.tgl_trxfb,  
       b.total_rp,
       b.total_mu,
       b.kirim_mu,
       b.diskon_dok_mu,
       b.lunas_pajak,
       b.total_pajak_mu,
       b.memo_mu,
       b.netto_mu,
       b.total_diskon_rp,
       b.total_pajak_rp,
       b.netto_rp,
       b.kode_supp,
       b.kode_termin,
       b.keterangan,
       d.nama_relasi,
       t.tempo,
       t.nama_termin,
       l.no_lpb,
       k.simbol,
       i.no_item,
       adddate(b.tgl_trxfb,t.tempo) as jatuh_tempo,
  IF(b.kena_pajak='I', b.netto_mu-b.kirim_mu-b.total_pajak_mu,
    IF(b.kena_pajak='E', b.total_mu-b.diskon_dok_mu,0)) AS dpp_mu  
from tb_d_fb a
     left outer join tb_m_fb b on b.kode_fb = a.kode_fb
     left outer join tb_m_supp c on c.kode_supp = b.kode_supp
     left outer join tb_m_relasi d on d.kode_relasi = c.kode_relasi
     left outer join tb_m_termin t on t.kode_termin = b.kode_termin
     left outer join tb_m_item i on i.kode_item = a.kode_item
     left outer join tb_m_kurs k on k.kode_mu = b.kode_mu
     left outer join tb_m_lpb l on l.kode_lpb = a.kode_lpb
where b.no_fb= :no_fb
group by a.kode_fb,a.id_fb`;
  selectSql = `select a.* from
(
select a.*,concat(a.no_fb," [",a.status,"]")as nofb,
       b.no_supp, b.tipe,
       b.kode_pajak,c.nama_relasi,
       concat(b.no_supp, ' - ', c.nama_relasi) as supplier,
       k.simbol,
       d.nama_termin,
       d.tempo,
       adddate(a.tgl_fb,d.tempo) as jatuh_tempo
from tb_m_fb a
     left outer join tb_m_supp b on b.kode_supp = a.kode_supp
     left outer join tb_m_relasi c on c.kode_relasi = b.kode_relasi
     left outer join tb_m_termin d on d.kode_termin = a.kode_termin
     left outer join tb_m_kurs k on k.kode_mu = a.kode_mu
group by a.kode_fb 
) a WHERE ${params.param1 !== 'all' ? '(' : ''}a.tgl_fb between "${params.param4}" AND "${params.param5} 23:59:59"${
    params.param1 !== 'all' ? ')' : ''
  }  AND a.tipe like :tipe AND `;
  if (params.param1 !== 'all') {
    if (params.param1 == 1) {
      conditions.push(`a.nama_relasi like "%${params.param2}%"`);
    }
    if (params.param1 == 2) {
      conditions.push(`a.nama_relasi not like "%${params.param2}%"`);
    }
    if (params.param1 == 3) {
      conditions.push(`a.nama_relasi = "${params.param2}"`);
    }
    if (params.param1 == 4) {
      conditions.push(`a.nama_relasi <> "${params.param2}"`);
    }
    if (params.param1 == 5) {
      conditions.push(`a.nama_relasi like "${params.param2}%"`);
    }
    if (params.param1 == 6) {
      conditions.push(`a.nama_relasi not like "${params.param2}%"`);
    }
    if (params.param1 == 7) {
      conditions.push(`a.nama_relasi like "%${params.param2}"`);
    }
    if (params.param1 == 8) {
      conditions.push(`a.nama_relasi not like "%${params.param2}"`);
    }
  }
  if (params.param3 !== 'all') {
    conditions.push(`(${peminta})`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` order by a.no_supp`;
  const [master] = await dbEnt.query(selectSql, {
    replacements: {
      tipe: '%Lokal%',
    },
  });
  const modifiedDataMaster = await Promise.all(
    master.map(async (item) => {
      const [detail] = await dbEnt.query(selectDetailQuery, {
        replacements: { no_fb: item.no_fb },
      });
      const newDetail = addLineNumbersByField(detail, 'kode_supp');
      return (modifiedItem = {
        ...item,
        detail: newDetail,
      });
    }),
  );
  return modifiedDataMaster;
};

const ShowBeliPerKlpBrg = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const akhir = `set @akhir= :akhir;`;
  const awal = `set @awal=concat(year(@akhir),"-01-01");`;
  selectSql = `
  select b.no_item,a.grp,a.kustom10,a.satuan,a.kete,
    -- ifnull(mt.grp_item,b.grp) as grp,
       ifnull(mt.qty,0) as QtyTarget,
       ifnull(mt.harga,0) as Rupiahtarget,
       ifnull(b.qty,0) as kuantitas,
       ifnull(b.berat,0) as berat,
       ifnull(b.rupiah,0) as rupiah
from
 (select grp,kustom10,satuan,
       IF(SUBSTRING(kustom10,1,LENGTH(grp))=grp,kustom10,
        IF(grp='-',kustom10,
         IF(kustom10='-',grp, CONCAT(grp,' ',kustom10)
         )
        )
       ) AS kete 
  from tb_m_item 
  group by grp,kustom10) a
left outer join
 (select 
  i.grp,i.kustom10 as kustom,left(no_item,5)as no_Item,
  sum(ifnull(a.qty,0)) as qty,
  sum(ifnull(i.berat,0) * ifnull(a.qty,0)) as Berat,
  sum(ifnull(a.jumlah_rp,0)) as Rupiah
  from tb_d_fb a
  left outer join tb_m_item i on i.kode_item=a.kode_item
  left outer join tb_m_fb mf on mf.kode_fb=a.kode_fb
  left outer join tb_m_supp s on s.kode_supp=mf.kode_supp
  where mf.tgl_fb BETWEEN @awal and @akhir
    and s.tipe like :tipe
  group by i.grp, i.kustom10
 )b on b.grp=a.grp and b.kustom=a.kustom10
left outer join tb_m_targetbeli mt on mt.grp_item=a.grp and mt.kel_item=a.kustom10 and tahun =DATE_FORMAT(@awal,"%Y")
where  (ifnull(mt.qty,0) <> 0
   or ifnull(mt.harga,0) <> 0
   or ifnull(b.qty,0) <> 0
   or ifnull(b.berat,0) <> 0
   or ifnull(b.rupiah,0) <>0)
order by a.kete`;

  return dbEnt
    .query(akhir, {
      replacements: {
        akhir: params.param1,
      },
    })
    .then(() => dbEnt.query(awal))
    .then(() =>
      dbEnt.query(selectSql, {
        replacements: {
          tipe: '%Lokal%',
        },
      }),
    );
};
const ShowBeliPerKlpBrgPerPeriod = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const awal = `set @awal= :awal `;
  const akhir = `set @akhir= :akhir;`;
  const awalTahun = `set @awalTahun=concat(year(@akhir),"-01-01");`;
  selectSql = `select a.*,
       if(a.qtyB=0,100,a.kuantitas/a.qtyB*100)as qtyB_prosen,  
       if(a.hargaB=0,100,a.rupiah/a.hargaB*100)as RpB_prosen,  
       if(a.QtyTargetTh=0,100,a.qty_real/a.QtyTargetTh*100)as qty_prosenTh,  
       if(a.RupiahtargetTh=0,100,rupiah_real/a.RupiahtargetTh*100)as Rp_prosenTh  
from(
select a.*,
       c.no_item, 
       IF(SUBSTRING(a.kustom10,1,LENGTH(a.grp))=a.grp,a.kustom10,
        IF(a.grp='-',a.kustom10,
         IF(a.kustom10='-',a.grp, CONCAT(a.grp,' ',a.kustom10)
         )
        )
       ) AS kete, 
       ifnull(mt.qty,0) as QtyTargetTh,
       ifnull(mt.harga,0) as RupiahtargetTh,
       case MONTH(@awal)
	     when 1 then ifnull(mt.b1,0)
	     when 2 then ifnull(mt.b2,0)
	     when 3 then ifnull(mt.b3,0)
	     when 4 then ifnull(mt.b4,0)
	     when 5 then ifnull(mt.b5,0)
	     when 6 then ifnull(mt.b6,0)
	     when 7 then ifnull(mt.b7,0)
	     when 8 then ifnull(mt.b8,0)
	     when 9 then ifnull(mt.b9,0)
	     when 10 then ifnull(mt.b10,0)
	     when 11 then ifnull(mt.b11,0)
	     when 12 then ifnull(mt.b12,0)
       end as qtyB,	
       cast(case MONTH(@awal)
	     when 1 then ifnull(mt.harga/cast(mt.qty as decimal (18,4)) * b1,0)
	     when 2 then ifnull(mt.harga/cast(mt.qty as decimal (18,4)) * b2,0)
	     when 3 then ifnull(mt.harga/cast(mt.qty as decimal (18,4)) * b3,0)
	     when 4 then ifnull(mt.harga/cast(mt.qty as decimal (18,4)) * b4,0)
	     when 5 then ifnull(mt.harga/cast(mt.qty as decimal (18,4)) * b5,0)
	     when 6 then ifnull(mt.harga/cast(mt.qty as decimal (18,4)) * b6,0)
	     when 7 then ifnull(mt.harga/cast(mt.qty as decimal (18,4)) * b7,0)
	     when 8 then ifnull(mt.harga/cast(mt.qty as decimal (18,4)) * b8,0)
	     when 9 then ifnull(mt.harga/cast(mt.qty as decimal (18,4)) * b9,0)
	     when 10 then ifnull(mt.harga/cast(mt.qty as decimal (18,4)) * b10,0)
	     when 11 then ifnull(mt.harga/cast(mt.qty as decimal (18,4)) * b11,0)
	     when 12 then ifnull(mt.harga/cast(mt.qty as decimal (18,4)) * b12,0)
       end as decimal (18,4))as hargaB,	
	ifnull(b.qty,0) as kuantitas,
	ifnull(b.berat,0) as berat,
	ifnull(b.rupiah,0) as rupiah,
	ifnull(c.qty,0) as qty_real,
	ifnull(c.berat,0) as berat_real,
	ifnull(c.rupiah,0) as rupiah_real
from
	(select 
		grp,kustom10,satuan
	 from tb_m_item 
	 group by grp,kustom10) a
left outer join
	(select i.grp,
		i.kustom10 as kustom,
		sum(ifnull(a.qty,0)) as qty,
		sum(ifnull(i.berat,0) * ifnull(a.qty,0)) as Berat,
		sum(ifnull(a.jumlah_rp,0)) as Rupiah
	 from tb_d_fb a
	 left outer join tb_m_item i on i.kode_item=a.kode_item
	 left outer join tb_m_fb mf on mf.kode_fb=a.kode_fb
         left outer join tb_m_supp s on s.kode_supp=mf.kode_supp
	 where mf.tgl_fb BETWEEN @awal and @akhir
	 and s.tipe like :tipe
	 group by i.grp, i.kustom10
	)b
on b.grp=a.grp and b.kustom=a.kustom10
left outer join
	(select i.grp,
		i.kustom10 as kustom,left(i.no_item,5)as No_Item,
		sum(ifnull(a.qty,0)) as qty,
		sum(ifnull(i.berat,0) * ifnull(a.qty,0)) as Berat,
		sum(ifnull(a.jumlah_rp,0)) as Rupiah
	 from tb_d_fb a
	 left outer join tb_m_item i on i.kode_item=a.kode_item
	 left outer join tb_m_fb mf on mf.kode_fb=a.kode_fb
         left outer join tb_m_supp s on s.kode_supp=mf.kode_supp
	 where mf.tgl_fb BETWEEN @awalTahun and @akhir
	 and s.tipe like :tipe
	 group by i.grp, i.kustom10
	)c
on c.grp=a.grp and c.kustom=a.kustom10
left outer join tb_m_targetbeli mt on mt.grp_item=a.grp and mt.kel_item=a.kustom10 and
tahun =DATE_FORMAT(@awal,"%Y"))a
where a.kuantitas <>0 or a.qty_real<>0 or a.qtyB <>0 or a.QtyTargetTh<>0 
order by a.kete`;

  return dbEnt
    .query(awal, {
      replacements: {
        awal: params.param1,
      },
    })
    .then(() =>
      dbEnt.query(akhir, {
        replacements: {
          akhir: params.param2 + ' 23:59:59',
        },
      }),
    )
    .then(() => dbEnt.query(awalTahun))
    .then(() =>
      dbEnt.query(selectSql, {
        replacements: {
          tipe: '%Lokal%',
        },
      }),
    );
};
const ShowBeliPerSupplier = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const pemintaField = params.param3.split(',');
  const kategoriField = params.param6.split(',');
  const kelompokField = params.param9.split(',');
  const noItemField = params.param12.split(',');
  const namaItemField = params.param15.split(',');

  const peminta = pemintaField.map((code) => `a.nama_relasi = "${code}"`).join(' OR ');
  const kategori = kelompokField.map((code) => `a.grp = "${code}"`).join(' OR ');
  const kelompok = kategoriField.map((code) => `a.kustom10 = "${code}"`).join(' OR ');
  const namaItem = namaItemField.map((code) => `a.nama_item = "${code}"`).join(' OR ');
  const noItem = noItemField.map((code) => `a.no_item = "${code}"`).join(' OR ');

  let conditions = [];
  selectSql = `select a.*
from
(
SELECT i.no_item,i.kustom10,
     left(i.no_item,3)as kode,
     i.nama_item,i.grp as grp,
     concat("[",left(i.no_item,3),"] - ",i.grp)as grup,
     pb.no_reff as NoSj,pb.no_lpb,
     pb.tgl_sj,
     a.qty,a.satuan,(i.berat*a.qty)as "Berat",a.jumlah_rp,
     fb.tgl_fb,
     sp.kode_supp,sp.no_supp,sp.tipe,
     concat("[",sp.no_supp,"] - ",r.nama_relasi) as relasi,
     r.nama_relasi
FROM tb_d_fb a
left outer join tb_m_item i on i.kode_item=a.kode_item
left outer join tb_m_fb fb on fb.kode_fb=a.kode_fb
left outer join tb_m_supp sp on sp.kode_supp=fb.kode_supp
left outer join tb_m_relasi r on r.kode_relasi=sp.kode_relasi
left outer join tb_m_lpb pb on pb.kode_lpb=a.kode_lpb
) a WHERE
`;

  // Peminta
  if (params.param1 !== 'all') {
    if (params.param1 == 1) {
      conditions.push(`a.nama_relasi like "%${params.param2}%"`);
    }
    if (params.param1 == 2) {
      conditions.push(`a.nama_relasi not like "%${params.param2}%"`);
    }
    if (params.param1 == 3) {
      conditions.push(`a.nama_relasi = "${params.param2}"`);
    }
    if (params.param1 == 4) {
      conditions.push(`a.nama_relasi <> "${params.param2}"`);
    }
    if (params.param1 == 5) {
      conditions.push(`a.nama_relasi like "${params.param2}%"`);
    }
    if (params.param1 == 6) {
      conditions.push(`a.nama_relasi not like "${params.param2}%"`);
    }
    if (params.param1 == 7) {
      conditions.push(`a.nama_relasi like "%${params.param2}"`);
    }
    if (params.param1 == 8) {
      conditions.push(`a.nama_relasi not like "%${params.param2}"`);
    }
  }

  // Kategori param4 dan param5
  if (params.param4 !== 'all') {
    if (params.param4 == 1) {
      conditions.push(`a.grp like "%${params.param5}%"`);
    }
    if (params.param4 == 2) {
      conditions.push(`a.grp not like "%${params.param5}%"`);
    }
    if (params.param4 == 3) {
      conditions.push(`a.grp = "${params.param5}"`);
    }
    if (params.param4 == 4) {
      conditions.push(`a.grp <> "${params.param5}"`);
    }
    if (params.param4 == 5) {
      conditions.push(`a.grp like "${params.param5}%"`);
    }
    if (params.param4 == 6) {
      conditions.push(`a.grp not like "${params.param5}%"`);
    }
    if (params.param4 == 7) {
      conditions.push(`a.grp like "%${params.param5}"`);
    }
    if (params.param4 == 8) {
      conditions.push(`a.grp not like "%${params.param5}"`);
    }
  }

  // Kelompok param7 dan param8
  if (params.param7 !== 'all') {
    if (params.param7 == 1) {
      conditions.push(`a.kustom10 like "%${params.param8}%"`);
    }
    if (params.param7 == 2) {
      conditions.push(`a.kustom10 not like "%${params.param8}%"`);
    }
    if (params.param7 == 3) {
      conditions.push(`a.kustom10 = "${params.param8}"`);
    }
    if (params.param7 == 4) {
      conditions.push(`a.kustom10 <> "${params.param8}"`);
    }
    if (params.param7 == 5) {
      conditions.push(`a.kustom10 like "${params.param8}%"`);
    }
    if (params.param7 == 6) {
      conditions.push(`a.kustom10 not like "${params.param8}%"`);
    }
    if (params.param7 == 7) {
      conditions.push(`a.kustom10 like "%${params.param8}"`);
    }
    if (params.param7 == 8) {
      conditions.push(`a.kustom10 not like "%${params.param8}"`);
    }
  }

  // No. Item param10 dan param11
  if (params.param10 !== 'all') {
    if (params.param10 == 1) {
      conditions.push(`a.nama_item like "%${params.param11}%"`);
    }
    if (params.param10 == 2) {
      conditions.push(`a.nama_item not like "%${params.param11}%"`);
    }
    if (params.param10 == 3) {
      conditions.push(`a.nama_item = "${params.param11}"`);
    }
    if (params.param10 == 4) {
      conditions.push(`a.nama_item <> "${params.param11}"`);
    }
    if (params.param10 == 5) {
      conditions.push(`a.nama_item like "${params.param11}%"`);
    }
    if (params.param10 == 6) {
      conditions.push(`a.nama_item not like "${params.param11}%"`);
    }
    if (params.param10 == 7) {
      conditions.push(`a.nama_item like "%${params.param11}"`);
    }
    if (params.param10 == 8) {
      conditions.push(`a.nama_item not like "%${params.param11}"`);
    }
  }

  // Nama Item param13 dan param14
  if (params.param13 !== 'all') {
    if (params.param13 == 1) {
      conditions.push(`a.no_item like "%${params.param14}%"`);
    }
    if (params.param13 == 2) {
      conditions.push(`a.no_item not like "%${params.param14}%"`);
    }
    if (params.param13 == 3) {
      conditions.push(`a.no_item = "${params.param14}"`);
    }
    if (params.param13 == 4) {
      conditions.push(`a.no_item <> "${params.param14}"`);
    }
    if (params.param13 == 5) {
      conditions.push(`a.no_item like "${params.param14}%"`);
    }
    if (params.param13 == 6) {
      conditions.push(`a.no_item not like "${params.param14}%"`);
    }
    if (params.param13 == 7) {
      conditions.push(`a.no_item like "%${params.param14}"`);
    }
    if (params.param13 == 8) {
      conditions.push(`a.no_item not like "%${params.param14}"`);
    }
  }

  if (params.param3 !== 'all') {
    conditions.push(`(${peminta})`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`(${kategori})`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`(${kelompok})`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`(${noItem})`);
  }
  if (params.param15 !== 'all') {
    conditions.push(`(${namaItem})`);
  }
  if (conditions.length > 0) {
    conditions.unshift(`a.tgl_fb between "${params.param16}" AND "${params.param17} 23:59:59"`);
  } else {
    conditions.unshift(`(a.tgl_fb between "${params.param16}" AND "${params.param17} 23:59:59") AND a.tipe LIKE :tipe`);
  }
  if (params.param18 !== 'all') {
    conditions.push(`a.noSj LIKE "${params.param18}%"`);
  }
  console.log('conditions', conditions);
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    // selectSql += '1';
  }
  selectSql += `  order by a.no_item,a.no_lpb,a.noSj`;
  return dbEnt.query(selectSql, {
    replacements: {
      tipe: '%Lokal%',
    },
  });
};
const ShowBeliPerCabang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const pemintaField = params.param3.split(',');
  const kategoriField = params.param6.split(',');
  const kelompokField = params.param9.split(',');
  const noItemField = params.param12.split(',');
  const namaItemField = params.param15.split(',');

  const peminta = pemintaField.map((code) => `a.nama_relasi = "${code}"`).join(' OR ');
  const kategori = kelompokField.map((code) => `a.grp = "${code}"`).join(' OR ');
  const kelompok = kategoriField.map((code) => `a.kustom10 = "${code}"`).join(' OR ');
  const namaItem = namaItemField.map((code) => `a.nama_item = "${code}"`).join(' OR ');
  const noItem = noItemField.map((code) => `a.no_item = "${code}"`).join(' OR ');

  let conditions = [];
  selectSql = `select a.* from
(
 select 
        i.no_item,i.nama_item,i.grp,i.kustom10,i.satuan,
        s.no_supp,r.nama_relasi,
        sum(ifnull(d.qty_std,0))as qty,
	 sum(ifnull(d.jumlah_rp,0))as nilai,
	 sum(ifnull(i.berat,0)*ifnull(d.qty_std,0)) as jmlberat,
	 concat("[",s.no_supp,"]-",r.nama_relasi)as supplier,s.tipe
  from tb_d_fb d
 left outer join tb_m_fb m on m.kode_fb=d.kode_fb
 left outer join tb_m_supp s on s.kode_supp=m.kode_supp
 left outer join tb_m_relasi r on r.kode_relasi=s.kode_relasi
 left outer join tb_m_item i on i.kode_item=d.kode_item
 where  m.tgl_fb BETWEEN :awal and :akhir
 group by d.kode_item,s.kode_supp
)a WHERE
`;

  // Peminta
  if (params.param1 !== 'all') {
    if (params.param1 == 1) {
      conditions.push(`a.nama_relasi like "%${params.param2}%"`);
    }
    if (params.param1 == 2) {
      conditions.push(`a.nama_relasi not like "%${params.param2}%"`);
    }
    if (params.param1 == 3) {
      conditions.push(`a.nama_relasi = "${params.param2}"`);
    }
    if (params.param1 == 4) {
      conditions.push(`a.nama_relasi <> "${params.param2}"`);
    }
    if (params.param1 == 5) {
      conditions.push(`a.nama_relasi like "${params.param2}%"`);
    }
    if (params.param1 == 6) {
      conditions.push(`a.nama_relasi not like "${params.param2}%"`);
    }
    if (params.param1 == 7) {
      conditions.push(`a.nama_relasi like "%${params.param2}"`);
    }
    if (params.param1 == 8) {
      conditions.push(`a.nama_relasi not like "%${params.param2}"`);
    }
  }

  // Kategori param4 dan param5
  if (params.param4 !== 'all') {
    if (params.param4 == 1) {
      conditions.push(`a.grp like "%${params.param5}%"`);
    }
    if (params.param4 == 2) {
      conditions.push(`a.grp not like "%${params.param5}%"`);
    }
    if (params.param4 == 3) {
      conditions.push(`a.grp = "${params.param5}"`);
    }
    if (params.param4 == 4) {
      conditions.push(`a.grp <> "${params.param5}"`);
    }
    if (params.param4 == 5) {
      conditions.push(`a.grp like "${params.param5}%"`);
    }
    if (params.param4 == 6) {
      conditions.push(`a.grp not like "${params.param5}%"`);
    }
    if (params.param4 == 7) {
      conditions.push(`a.grp like "%${params.param5}"`);
    }
    if (params.param4 == 8) {
      conditions.push(`a.grp not like "%${params.param5}"`);
    }
  }

  // Kelompok param7 dan param8
  if (params.param7 !== 'all') {
    if (params.param7 == 1) {
      conditions.push(`a.kustom10 like "%${params.param8}%"`);
    }
    if (params.param7 == 2) {
      conditions.push(`a.kustom10 not like "%${params.param8}%"`);
    }
    if (params.param7 == 3) {
      conditions.push(`a.kustom10 = "${params.param8}"`);
    }
    if (params.param7 == 4) {
      conditions.push(`a.kustom10 <> "${params.param8}"`);
    }
    if (params.param7 == 5) {
      conditions.push(`a.kustom10 like "${params.param8}%"`);
    }
    if (params.param7 == 6) {
      conditions.push(`a.kustom10 not like "${params.param8}%"`);
    }
    if (params.param7 == 7) {
      conditions.push(`a.kustom10 like "%${params.param8}"`);
    }
    if (params.param7 == 8) {
      conditions.push(`a.kustom10 not like "%${params.param8}"`);
    }
  }

  // No. Item param10 dan param11
  if (params.param10 !== 'all') {
    if (params.param10 == 1) {
      conditions.push(`a.nama_item like "%${params.param11}%"`);
    }
    if (params.param10 == 2) {
      conditions.push(`a.nama_item not like "%${params.param11}%"`);
    }
    if (params.param10 == 3) {
      conditions.push(`a.nama_item = "${params.param11}"`);
    }
    if (params.param10 == 4) {
      conditions.push(`a.nama_item <> "${params.param11}"`);
    }
    if (params.param10 == 5) {
      conditions.push(`a.nama_item like "${params.param11}%"`);
    }
    if (params.param10 == 6) {
      conditions.push(`a.nama_item not like "${params.param11}%"`);
    }
    if (params.param10 == 7) {
      conditions.push(`a.nama_item like "%${params.param11}"`);
    }
    if (params.param10 == 8) {
      conditions.push(`a.nama_item not like "%${params.param11}"`);
    }
  }

  // Nama Item param13 dan param14
  if (params.param13 !== 'all') {
    if (params.param13 == 1) {
      conditions.push(`a.no_item like "%${params.param14}%"`);
    }
    if (params.param13 == 2) {
      conditions.push(`a.no_item not like "%${params.param14}%"`);
    }
    if (params.param13 == 3) {
      conditions.push(`a.no_item = "${params.param14}"`);
    }
    if (params.param13 == 4) {
      conditions.push(`a.no_item <> "${params.param14}"`);
    }
    if (params.param13 == 5) {
      conditions.push(`a.no_item like "${params.param14}%"`);
    }
    if (params.param13 == 6) {
      conditions.push(`a.no_item not like "${params.param14}%"`);
    }
    if (params.param13 == 7) {
      conditions.push(`a.no_item like "%${params.param14}"`);
    }
    if (params.param13 == 8) {
      conditions.push(`a.no_item not like "%${params.param14}"`);
    }
  }

  if (params.param3 !== 'all') {
    conditions.push(`(${peminta})`);
  }

  if (params.param6 !== 'all') {
    conditions.push(`(${kategori})`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`(${kelompok})`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`(${noItem})`);
  }
  if (params.param15 !== 'all') {
    conditions.push(`(${namaItem})`);
  }
  conditions.push(`a.tipe = :tipe`);
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    // selectSql += '1';
  }
  selectSql += `   order by a.no_supp,a.no_item`;
  return dbEnt.query(selectSql, {
    replacements: {
      awal: params.param16,
      akhir: params.param17 + ' 23:59:59',
      tipe: 'Cabang',
    },
  });
};

const ShowBeliPerJnsBrg = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const pemintaField = params.param3.split(',');
  const kategoriField = params.param6.split(',');
  const kelompokField = params.param9.split(',');
  const noItemField = params.param12.split(',');
  const namaItemField = params.param15.split(',');

  const peminta = pemintaField.map((code) => `a.nama_relasi = "${code}"`).join(' OR ');
  const kategori = kelompokField.map((code) => `a.grp = "${code}"`).join(' OR ');
  const kelompok = kategoriField.map((code) => `a.kustom10 = "${code}"`).join(' OR ');
  const namaItem = namaItemField.map((code) => `a.nama_item = "${code}"`).join(' OR ');
  const noItem = noItemField.map((code) => `a.no_item = "${code}"`).join(' OR ');

  let conditions = [];
  selectSql = `select a.*
from
(
SELECT i.no_item,i.kustom10,
     left(i.no_item,3)as kode,
     i.nama_item,i.grp as grp,
     concat("[",left(i.no_item,3),"] - ",i.grp)as grup,
     pb.no_reff as NoSj,pb.no_lpb,
     pb.tgl_sj,
     a.qty,a.satuan,(i.berat*a.qty)as "Berat",a.jumlah_rp,
     fb.tgl_fb,
     sp.kode_supp,sp.no_supp,sp.tipe,
     concat("[",sp.no_supp,"] - ",r.nama_relasi) as relasi,
     r.nama_relasi
FROM tb_d_fb a
left outer join tb_m_item i on i.kode_item=a.kode_item
left outer join tb_m_fb fb on fb.kode_fb=a.kode_fb
left outer join tb_m_supp sp on sp.kode_supp=fb.kode_supp
left outer join tb_m_relasi r on r.kode_relasi=sp.kode_relasi
left outer join tb_m_lpb pb on pb.kode_lpb=a.kode_lpb
) a WHERE
`;

  // Peminta
  if (params.param1 !== 'all') {
    if (params.param1 == 1) {
      conditions.push(`a.nama_relasi like "%${params.param2}%"`);
    }
    if (params.param1 == 2) {
      conditions.push(`a.nama_relasi not like "%${params.param2}%"`);
    }
    if (params.param1 == 3) {
      conditions.push(`a.nama_relasi = "${params.param2}"`);
    }
    if (params.param1 == 4) {
      conditions.push(`a.nama_relasi <> "${params.param2}"`);
    }
    if (params.param1 == 5) {
      conditions.push(`a.nama_relasi like "${params.param2}%"`);
    }
    if (params.param1 == 6) {
      conditions.push(`a.nama_relasi not like "${params.param2}%"`);
    }
    if (params.param1 == 7) {
      conditions.push(`a.nama_relasi like "%${params.param2}"`);
    }
    if (params.param1 == 8) {
      conditions.push(`a.nama_relasi not like "%${params.param2}"`);
    }
  }

  // Kategori param4 dan param5
  if (params.param4 !== 'all') {
    if (params.param4 == 1) {
      conditions.push(`a.grp like "%${params.param5}%"`);
    }
    if (params.param4 == 2) {
      conditions.push(`a.grp not like "%${params.param5}%"`);
    }
    if (params.param4 == 3) {
      conditions.push(`a.grp = "${params.param5}"`);
    }
    if (params.param4 == 4) {
      conditions.push(`a.grp <> "${params.param5}"`);
    }
    if (params.param4 == 5) {
      conditions.push(`a.grp like "${params.param5}%"`);
    }
    if (params.param4 == 6) {
      conditions.push(`a.grp not like "${params.param5}%"`);
    }
    if (params.param4 == 7) {
      conditions.push(`a.grp like "%${params.param5}"`);
    }
    if (params.param4 == 8) {
      conditions.push(`a.grp not like "%${params.param5}"`);
    }
  }

  // Kelompok param7 dan param8
  if (params.param7 !== 'all') {
    if (params.param7 == 1) {
      conditions.push(`a.kustom10 like "%${params.param8}%"`);
    }
    if (params.param7 == 2) {
      conditions.push(`a.kustom10 not like "%${params.param8}%"`);
    }
    if (params.param7 == 3) {
      conditions.push(`a.kustom10 = "${params.param8}"`);
    }
    if (params.param7 == 4) {
      conditions.push(`a.kustom10 <> "${params.param8}"`);
    }
    if (params.param7 == 5) {
      conditions.push(`a.kustom10 like "${params.param8}%"`);
    }
    if (params.param7 == 6) {
      conditions.push(`a.kustom10 not like "${params.param8}%"`);
    }
    if (params.param7 == 7) {
      conditions.push(`a.kustom10 like "%${params.param8}"`);
    }
    if (params.param7 == 8) {
      conditions.push(`a.kustom10 not like "%${params.param8}"`);
    }
  }

  // No. Item param10 dan param11
  if (params.param10 !== 'all') {
    if (params.param10 == 1) {
      conditions.push(`a.nama_item like "%${params.param11}%"`);
    }
    if (params.param10 == 2) {
      conditions.push(`a.nama_item not like "%${params.param11}%"`);
    }
    if (params.param10 == 3) {
      conditions.push(`a.nama_item = "${params.param11}"`);
    }
    if (params.param10 == 4) {
      conditions.push(`a.nama_item <> "${params.param11}"`);
    }
    if (params.param10 == 5) {
      conditions.push(`a.nama_item like "${params.param11}%"`);
    }
    if (params.param10 == 6) {
      conditions.push(`a.nama_item not like "${params.param11}%"`);
    }
    if (params.param10 == 7) {
      conditions.push(`a.nama_item like "%${params.param11}"`);
    }
    if (params.param10 == 8) {
      conditions.push(`a.nama_item not like "%${params.param11}"`);
    }
  }

  // Nama Item param13 dan param14
  if (params.param13 !== 'all') {
    if (params.param13 == 1) {
      conditions.push(`a.no_item like "%${params.param14}%"`);
    }
    if (params.param13 == 2) {
      conditions.push(`a.no_item not like "%${params.param14}%"`);
    }
    if (params.param13 == 3) {
      conditions.push(`a.no_item = "${params.param14}"`);
    }
    if (params.param13 == 4) {
      conditions.push(`a.no_item <> "${params.param14}"`);
    }
    if (params.param13 == 5) {
      conditions.push(`a.no_item like "${params.param14}%"`);
    }
    if (params.param13 == 6) {
      conditions.push(`a.no_item not like "${params.param14}%"`);
    }
    if (params.param13 == 7) {
      conditions.push(`a.no_item like "%${params.param14}"`);
    }
    if (params.param13 == 8) {
      conditions.push(`a.no_item not like "%${params.param14}"`);
    }
  }

  if (params.param3 !== 'all') {
    conditions.push(`(${peminta})`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`(${kategori})`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`(${kelompok})`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`(${noItem})`);
  }
  if (params.param15 !== 'all') {
    conditions.push(`(${namaItem})`);
  }
  if (conditions.length > 0) {
    conditions.unshift(`a.tgl_fb between "${params.param16}" AND "${params.param17} 23:59:59"`);
  } else {
    conditions.unshift(`(a.tgl_fb between "${params.param16}" AND "${params.param17} 23:59:59") AND a.tipe LIKE :tipe`);
  }
  if (params.param18 !== 'all') {
    conditions.push(`a.noSj LIKE "${params.param18}%"`);
  }
  if (params.param19 !== 'all') {
    conditions.push(`a.no_lpb LIKE "${params.param19}%"`);
  }
  console.log('conditions', conditions);
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    // selectSql += '1';
  }
  selectSql += `  order by a.no_item,a.no_lpb,a.noSj`;
  return dbEnt.query(selectSql, {
    replacements: {
      tipe: '%Lokal%',
    },
  });
};
const ShowBeliAll = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const pemintaField = params.param3.split(',');
  const kategoriField = params.param6.split(',');
  const kelompokField = params.param9.split(',');
  const noItemField = params.param12.split(',');
  const namaItemField = params.param15.split(',');

  const peminta = pemintaField.map((code) => `a.nama_relasi = "${code}"`).join(' OR ');
  const kategori = kelompokField.map((code) => `a.grp = "${code}"`).join(' OR ');
  const kelompok = kategoriField.map((code) => `a.kustom10 = "${code}"`).join(' OR ');
  const namaItem = namaItemField.map((code) => `a.nama_item = "${code}"`).join(' OR ');
  const noItem = noItemField.map((code) => `a.no_item = "${code}"`).join(' OR ');

  let conditions = [];
  selectSql = `select a.* 
from
(select 
   i.no_item,i.nama_item,i.grp,i.kustom10,i.satuan,
   sum(ifnull(f.qty_std,0))as qty,
   sum(ifnull(f.jumlah_rp,0))as nilai,f.tipe,f.nama_relasi,
   (ifnull(i.berat,0)*ifnull(f.qty_std,0)) as jmlberat
from tb_m_item i
left outer join
 (select d.*,s.tipe,r.nama_relasi from tb_d_fb d
  left outer join tb_m_fb m on m.kode_fb=d.kode_fb
  left outer join tb_m_supp s on s.kode_supp=m.kode_supp
  left outer join tb_m_relasi r on r.kode_relasi=s.kode_relasi
  where  m.tgl_fb BETWEEN :awal and :akhir) f
  on f.kode_item=i.kode_item 
  group by i.no_item
)a WHERE
`;

  // Peminta
  if (params.param1 !== 'all') {
    if (params.param1 == 1) {
      conditions.push(`a.nama_relasi like "%${params.param2}%"`);
    }
    if (params.param1 == 2) {
      conditions.push(`a.nama_relasi not like "%${params.param2}%"`);
    }
    if (params.param1 == 3) {
      conditions.push(`a.nama_relasi = "${params.param2}"`);
    }
    if (params.param1 == 4) {
      conditions.push(`a.nama_relasi <> "${params.param2}"`);
    }
    if (params.param1 == 5) {
      conditions.push(`a.nama_relasi like "${params.param2}%"`);
    }
    if (params.param1 == 6) {
      conditions.push(`a.nama_relasi not like "${params.param2}%"`);
    }
    if (params.param1 == 7) {
      conditions.push(`a.nama_relasi like "%${params.param2}"`);
    }
    if (params.param1 == 8) {
      conditions.push(`a.nama_relasi not like "%${params.param2}"`);
    }
  }

  // Kategori param4 dan param5
  if (params.param4 !== 'all') {
    if (params.param4 == 1) {
      conditions.push(`a.grp like "%${params.param5}%"`);
    }
    if (params.param4 == 2) {
      conditions.push(`a.grp not like "%${params.param5}%"`);
    }
    if (params.param4 == 3) {
      conditions.push(`a.grp = "${params.param5}"`);
    }
    if (params.param4 == 4) {
      conditions.push(`a.grp <> "${params.param5}"`);
    }
    if (params.param4 == 5) {
      conditions.push(`a.grp like "${params.param5}%"`);
    }
    if (params.param4 == 6) {
      conditions.push(`a.grp not like "${params.param5}%"`);
    }
    if (params.param4 == 7) {
      conditions.push(`a.grp like "%${params.param5}"`);
    }
    if (params.param4 == 8) {
      conditions.push(`a.grp not like "%${params.param5}"`);
    }
  }

  // Kelompok param7 dan param8
  if (params.param7 !== 'all') {
    if (params.param7 == 1) {
      conditions.push(`a.kustom10 like "%${params.param8}%"`);
    }
    if (params.param7 == 2) {
      conditions.push(`a.kustom10 not like "%${params.param8}%"`);
    }
    if (params.param7 == 3) {
      conditions.push(`a.kustom10 = "${params.param8}"`);
    }
    if (params.param7 == 4) {
      conditions.push(`a.kustom10 <> "${params.param8}"`);
    }
    if (params.param7 == 5) {
      conditions.push(`a.kustom10 like "${params.param8}%"`);
    }
    if (params.param7 == 6) {
      conditions.push(`a.kustom10 not like "${params.param8}%"`);
    }
    if (params.param7 == 7) {
      conditions.push(`a.kustom10 like "%${params.param8}"`);
    }
    if (params.param7 == 8) {
      conditions.push(`a.kustom10 not like "%${params.param8}"`);
    }
  }

  // No. Item param10 dan param11
  if (params.param10 !== 'all') {
    if (params.param10 == 1) {
      conditions.push(`a.nama_item like "%${params.param11}%"`);
    }
    if (params.param10 == 2) {
      conditions.push(`a.nama_item not like "%${params.param11}%"`);
    }
    if (params.param10 == 3) {
      conditions.push(`a.nama_item = "${params.param11}"`);
    }
    if (params.param10 == 4) {
      conditions.push(`a.nama_item <> "${params.param11}"`);
    }
    if (params.param10 == 5) {
      conditions.push(`a.nama_item like "${params.param11}%"`);
    }
    if (params.param10 == 6) {
      conditions.push(`a.nama_item not like "${params.param11}%"`);
    }
    if (params.param10 == 7) {
      conditions.push(`a.nama_item like "%${params.param11}"`);
    }
    if (params.param10 == 8) {
      conditions.push(`a.nama_item not like "%${params.param11}"`);
    }
  }

  // Nama Item param13 dan param14
  if (params.param13 !== 'all') {
    if (params.param13 == 1) {
      conditions.push(`a.no_item like "%${params.param14}%"`);
    }
    if (params.param13 == 2) {
      conditions.push(`a.no_item not like "%${params.param14}%"`);
    }
    if (params.param13 == 3) {
      conditions.push(`a.no_item = "${params.param14}"`);
    }
    if (params.param13 == 4) {
      conditions.push(`a.no_item <> "${params.param14}"`);
    }
    if (params.param13 == 5) {
      conditions.push(`a.no_item like "${params.param14}%"`);
    }
    if (params.param13 == 6) {
      conditions.push(`a.no_item not like "${params.param14}%"`);
    }
    if (params.param13 == 7) {
      conditions.push(`a.no_item like "%${params.param14}"`);
    }
    if (params.param13 == 8) {
      conditions.push(`a.no_item not like "%${params.param14}"`);
    }
  }

  if (params.param3 !== 'all') {
    conditions.push(`(${peminta})`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`(${kategori})`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`(${kelompok})`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`(${noItem})`);
  }
  if (params.param15 !== 'all') {
    conditions.push(`(${namaItem})`);
  }
  if (conditions.length > 0) {
    if (params.param18 == 1) {
      conditions.push('a.qty =0');
    } else if (params.param18 == 2) {
      conditions.push('a.qty >0');
    } else if (params.param18 == 3) {
      conditions.push('a.qty <> 0');
    } else if (params.param18 == 4) {
      conditions.push('a.qty <0');
    }
  } else {
    if (params.param18 == 1) {
      conditions.push('a.qty =0 AND tipe LIKE :tipe');
    } else if (params.param18 == 2) {
      conditions.push('a.qty >0 AND tipe LIKE :tipe');
    } else if (params.param18 == 3) {
      conditions.push('a.qty <> 0 AND tipe LIKE :tipe');
    } else if (params.param18 == 4) {
      conditions.push('a.qty <0 AND tipe LIKE :tipe');
    }
  }

  console.log('conditions', conditions);

  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` order by a.no_item`;
  return dbEnt.query(selectSql, {
    replacements: {
      awal: params.param16,
      akhir: params.param17 + ' 23:59:59',
      tipe: '%Lokal%',
    },
  });
};
const ShowBeliPerBrgPerSupplier = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const pemintaField = params.param3.split(',');
  const kategoriField = params.param6.split(',');
  const kelompokField = params.param9.split(',');
  const noItemField = params.param12.split(',');
  const namaItemField = params.param15.split(',');

  const peminta = pemintaField.map((code) => `a.nama_relasi = "${code}"`).join(' OR ');
  const kategori = kelompokField.map((code) => `a.grp = "${code}"`).join(' OR ');
  const kelompok = kategoriField.map((code) => `a.kustom10 = "${code}"`).join(' OR ');
  const namaItem = namaItemField.map((code) => `a.nama_item = "${code}"`).join(' OR ');
  const noItem = noItemField.map((code) => `a.no_item = "${code}"`).join(' OR ');

  let conditions = [];
  selectSql = `select a.* from
(
 select 
        i.no_item,i.nama_item,i.grp,i.kustom10,i.satuan,
        s.no_supp,r.nama_relasi,
        sum(ifnull(d.qty_std,0))as qty,
	 sum(ifnull(d.jumlah_rp,0))as nilai,
	 sum(ifnull(i.berat,0)*ifnull(d.qty_std,0)) as jmlberat,
	 concat("[",s.no_supp,"]-",r.nama_relasi)as supplier,s.tipe
  from tb_d_fb d
 left outer join tb_m_fb m on m.kode_fb=d.kode_fb
 left outer join tb_m_supp s on s.kode_supp=m.kode_supp
 left outer join tb_m_relasi r on r.kode_relasi=s.kode_relasi
 left outer join tb_m_item i on i.kode_item=d.kode_item
 where  m.tgl_fb BETWEEN :awal and :akhir
 group by d.kode_item,s.kode_supp
)a WHERE
`;

  // Peminta
  if (params.param1 !== 'all') {
    if (params.param1 == 1) {
      conditions.push(`a.nama_relasi like "%${params.param2}%"`);
    }
    if (params.param1 == 2) {
      conditions.push(`a.nama_relasi not like "%${params.param2}%"`);
    }
    if (params.param1 == 3) {
      conditions.push(`a.nama_relasi = "${params.param2}"`);
    }
    if (params.param1 == 4) {
      conditions.push(`a.nama_relasi <> "${params.param2}"`);
    }
    if (params.param1 == 5) {
      conditions.push(`a.nama_relasi like "${params.param2}%"`);
    }
    if (params.param1 == 6) {
      conditions.push(`a.nama_relasi not like "${params.param2}%"`);
    }
    if (params.param1 == 7) {
      conditions.push(`a.nama_relasi like "%${params.param2}"`);
    }
    if (params.param1 == 8) {
      conditions.push(`a.nama_relasi not like "%${params.param2}"`);
    }
  }

  // Kategori param4 dan param5
  if (params.param4 !== 'all') {
    if (params.param4 == 1) {
      conditions.push(`a.grp like "%${params.param5}%"`);
    }
    if (params.param4 == 2) {
      conditions.push(`a.grp not like "%${params.param5}%"`);
    }
    if (params.param4 == 3) {
      conditions.push(`a.grp = "${params.param5}"`);
    }
    if (params.param4 == 4) {
      conditions.push(`a.grp <> "${params.param5}"`);
    }
    if (params.param4 == 5) {
      conditions.push(`a.grp like "${params.param5}%"`);
    }
    if (params.param4 == 6) {
      conditions.push(`a.grp not like "${params.param5}%"`);
    }
    if (params.param4 == 7) {
      conditions.push(`a.grp like "%${params.param5}"`);
    }
    if (params.param4 == 8) {
      conditions.push(`a.grp not like "%${params.param5}"`);
    }
  }

  // Kelompok param7 dan param8
  if (params.param7 !== 'all') {
    if (params.param7 == 1) {
      conditions.push(`a.kustom10 like "%${params.param8}%"`);
    }
    if (params.param7 == 2) {
      conditions.push(`a.kustom10 not like "%${params.param8}%"`);
    }
    if (params.param7 == 3) {
      conditions.push(`a.kustom10 = "${params.param8}"`);
    }
    if (params.param7 == 4) {
      conditions.push(`a.kustom10 <> "${params.param8}"`);
    }
    if (params.param7 == 5) {
      conditions.push(`a.kustom10 like "${params.param8}%"`);
    }
    if (params.param7 == 6) {
      conditions.push(`a.kustom10 not like "${params.param8}%"`);
    }
    if (params.param7 == 7) {
      conditions.push(`a.kustom10 like "%${params.param8}"`);
    }
    if (params.param7 == 8) {
      conditions.push(`a.kustom10 not like "%${params.param8}"`);
    }
  }

  // No. Item param10 dan param11
  if (params.param10 !== 'all') {
    if (params.param10 == 1) {
      conditions.push(`a.nama_item like "%${params.param11}%"`);
    }
    if (params.param10 == 2) {
      conditions.push(`a.nama_item not like "%${params.param11}%"`);
    }
    if (params.param10 == 3) {
      conditions.push(`a.nama_item = "${params.param11}"`);
    }
    if (params.param10 == 4) {
      conditions.push(`a.nama_item <> "${params.param11}"`);
    }
    if (params.param10 == 5) {
      conditions.push(`a.nama_item like "${params.param11}%"`);
    }
    if (params.param10 == 6) {
      conditions.push(`a.nama_item not like "${params.param11}%"`);
    }
    if (params.param10 == 7) {
      conditions.push(`a.nama_item like "%${params.param11}"`);
    }
    if (params.param10 == 8) {
      conditions.push(`a.nama_item not like "%${params.param11}"`);
    }
  }

  // Nama Item param13 dan param14
  if (params.param13 !== 'all') {
    if (params.param13 == 1) {
      conditions.push(`a.no_item like "%${params.param14}%"`);
    }
    if (params.param13 == 2) {
      conditions.push(`a.no_item not like "%${params.param14}%"`);
    }
    if (params.param13 == 3) {
      conditions.push(`a.no_item = "${params.param14}"`);
    }
    if (params.param13 == 4) {
      conditions.push(`a.no_item <> "${params.param14}"`);
    }
    if (params.param13 == 5) {
      conditions.push(`a.no_item like "${params.param14}%"`);
    }
    if (params.param13 == 6) {
      conditions.push(`a.no_item not like "${params.param14}%"`);
    }
    if (params.param13 == 7) {
      conditions.push(`a.no_item like "%${params.param14}"`);
    }
    if (params.param13 == 8) {
      conditions.push(`a.no_item not like "%${params.param14}"`);
    }
  }

  if (params.param3 !== 'all') {
    conditions.push(`(${peminta})`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`(${kategori})`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`(${kelompok})`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`(${noItem})`);
  }
  if (params.param15 !== 'all') {
    conditions.push(`(${namaItem})`);
  }
  if (!conditions.length > 0) {
    conditions.push(`a.tipe LIKE :tipe`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` order by a.no_supp,a.no_item`;
  return dbEnt.query(selectSql, {
    replacements: {
      awal: params.param16,
      akhir: params.param17 + ' 23:59:59',
      tipe: '%Lokal%',
    },
  });
};

module.exports = {
  quPerBrgPerSupp,
  quPPSTD,
  quRincianSpp,
  quMPo,
  quMpostd,
  quRincianPo,
  quMLpb,
  SQLRcLPB,
  ShowLpbPerSupplier,
  ShowMmpbAll,
  quDMPB,
  ShowMpbPerSupp,
  ShowMpbPerSupp,
  ShowMfbAll,
  ShowMfbStd,
  ShowRincianFb,
  ShowFbPerSupplier,
  ShowBeliPerKlpBrg,
  ShowBeliPerKlpBrgPerPeriod,
  ShowBeliPerSupplier,
  ShowBeliPerSupplier,
  ShowBeliPerCabang,
  ShowBeliPerJnsBrg,
  ShowBeliAll,
  ShowBeliPerBrgPerSupplier,
};
