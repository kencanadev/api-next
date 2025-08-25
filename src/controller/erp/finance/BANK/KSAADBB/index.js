const { baseDataKSAADBB, dataFas } = require('../../../../../models/erp/finance/BANK/KSAADBB');

const getListKomparasiSaldoAkhir = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data = [];

  try {
    const [baseData] = await baseDataKSAADBB(ent, params);
    
    const promises = baseData.map(async (item) => {
      const [newData] = await dataFas(ent, params.param1, item.account_number);
      newData.forEach((newItem) => {
        const newI = {
          id: item.id,
          valuta: item.valuta,
          account_number: item.account_number,
          account_name: item.account_name,
          bank_name: item.bank_name,
          balance: item.balance,
          kode_akun: newItem.kode_akun,
          no_akun: newItem.no_akun,
          nama_akun: newItem.nama_akun,
          saldo_akhir: newItem.saldo_akhir,
          aktif: newItem.aktif,
          selisih: item.balance - newItem.saldo_akhir,
        };
        data.push(newI);
      });
    });

    await Promise.all(promises);

    res.json({
      status: true,
      message: 'Get getListKomparasiSaldoAkhir Succes',
      count: data.length,
      data: data.sort((a, b) => a.id - b.id),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

module.exports = {
  getListKomparasiSaldoAkhir,
};
