const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  ListPembebenanSelisihBarang,
  SimpanProsesPembebenanSelisihBarang,
  MasterDetailRPS,
  UpdatePembebenanSelisihBarang,
  PembatalanPSRPS,
} = require('../../../../../models/erp/finance/lain_lain/RPS');
const { execCMD } = require('../../../../../models/erp/global');

const getListPembebenanSelisihBarang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: `Invalid 'ent' Value`,
    });
  }

  let data;
  try {
    if (params.param1 == 0) {
      [data] = await ListPembebenanSelisihBarang(dbEnt, {
        param1: params.param2,
        param2: params.param3,
        param3: params.param4,
        param4: params.param5,
      });
    } else if (params.param1 == 1) {
      data = await execCMD(
        dbEnt,
        `SELECT
  IF(d.kode_sumber="PS","PS", 
  IF(IFNULL(a.kode_opname,"")<>"","OPN","FBM")) AS dok,
  m.no_ps,m.tgl_ps,i.nama_item,g.nama_gudang,
  d.qty_std*-1 AS qty_std,
  IFNULL(d.catatan,"Manual pembebanan") AS alasan,
  ROUND(d.jumlah_rp,0)*-1 AS nominal,
  d.kode_ps,d.id_ps,
  IF(d.beban IS NULL,"N","Y") AS pilih,
  o.keterangan
FROM tb_d_ps d
LEFT JOIN tb_m_ps m ON m.kode_ps=d.kode_ps 
LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
LEFT JOIN tb_opname a ON a.kode_opname=d.kode_sumber
LEFT JOIN tb_m_fbm b ON b.kode_fbm=d.kode_sumber
LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
LEFT JOIN tb_opname_mutasi o ON o.dokumen="PS" AND o.kode_ref=d.kode_ps
WHERE 
  d.kode_sumber IS NOT NULL
  AND d.kode_rps IS NULL
  AND NOT(
     
     (LOWER(IFNULL(d.catatan,""))="selisih barang patah") OR
     
     (LOWER(IFNULL(d.catatan,""))="barang lebih") 
     )
  AND b.kode_fbm IS NULL 
  and d.batal_beban<>"Y"
ORDER BY m.tgl_ps DESC`,
      );
    } else if (params.param1 == 2) {
      data = await execCMD(
        dbEnt,
        `SELECT
  IF(d.kode_sumber="PS","PS", 
  IF(IFNULL(a.kode_opname,"")<>"","OPN","FBM")) AS dok,
  m.no_ps,m.tgl_ps,i.nama_item,g.nama_gudang,
  d.qty_std*-1 AS qty_std,
  IFNULL(d.catatan,"Manual pembebanan") AS alasan,
  ROUND(d.jumlah_rp,0)*-1 AS nominal,
  d.kode_ps,d.id_ps,
  IF(d.beban IS NULL,"N","Y") AS pilih,
  d.batal_alasan,
  d.batal_userid,
  d.batal_tanggal
FROM tb_d_ps d
LEFT JOIN tb_m_ps m ON m.kode_ps=d.kode_ps 
LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
LEFT JOIN tb_opname a ON a.kode_opname=d.kode_sumber
LEFT JOIN tb_m_fbm b ON b.kode_fbm=d.kode_sumber
LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
WHERE #d.qty_std<0 AND
  d.kode_sumber IS NOT NULL
  AND d.kode_rps IS NULL
  #AND d.beban IS NULL
  AND NOT(
     #(LOWER(IFNULL(d.catatan,""))="barang hilang") OR
     (LOWER(IFNULL(d.catatan,""))="selisih barang patah") OR
     #(LOWER(IFNULL(d.catatan,""))="tertukar dengan barang lain") OR
     (LOWER(IFNULL(d.catatan,""))="barang lebih") #OR
     #(LOWER(IFNULL(d.catatan,""))="tertukar dengan barang lain") OR
     #(LOWER(IFNULL(d.catatan,""))="manual pembebanan")
     )
  AND b.kode_fbm IS NULL #Exclude transaksi FBM
  and d.batal_beban="Y"
ORDER BY m.tgl_ps DESC`,
      );
    }
    res.json({
      status: true,
      message: 'Get getListPembebenanSelisihBarang Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanProsesPembebenanSelisihBarang = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;
  let result;
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    result = await dbEnt.transaction(async (t) => {
      const resPost = await SimpanProsesPembebenanSelisihBarang(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Proses Pembebanan Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Proses Pembebanan Gagal',
      error: error.message,
    });
  }
};
const patchUpdatePembebenanSelisihBarang = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;
  let result;
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    result = await dbEnt.transaction(async (t) => {
      const resPost = await UpdatePembebenanSelisihBarang(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Proses Pembebanan Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Proses Pembebanan Gagal',
      error: error.message,
    });
  }
};
const postPembatalanPSRPS = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;
  let result;
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    result = await dbEnt.transaction(async (t) => {
      const resPost = await PembatalanPSRPS(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Pembatalan PS Proses Pembebanan Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Pembatalan PS Proses Pembebanan Gagal',
      error: error.message,
    });
  }
};
const getMasterDetailRPS = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const data = await MasterDetailRPS(ent, params);

    res.json({
      status: true,
      message: 'Get MasterDetailRPS Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = {
  getListPembebenanSelisihBarang,
  postSimpanProsesPembebenanSelisihBarang,
  getMasterDetailRPS,
  patchUpdatePembebenanSelisihBarang,
  postPembatalanPSRPS,
};
