const { ListHistoryMembershipCustomer, Wilayah, quMember } = require('../../../../../models/erp/master/Customer/HMCS');

const getListHistoryMembershipCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  const APeriode = {};
  let tgl = new Date(); // AppDate
  tgl.setMonth(tgl.getMonth() - 13); // IncMonth(AppDate, -13)

  for (let i = 1; i <= 12; i++) {
    const newDate = new Date(tgl.getFullYear(), tgl.getMonth() + i, 1);
    const year = newDate.getFullYear();
    const month = (newDate.getMonth() + 1).toString().padStart(2, '0'); // getMonth is 0-based
    APeriode[i] = `${year}${month}`;
  }
  let vtData = [];
  try {
    const [ListCustRes] = await ListHistoryMembershipCustomer(ent, params);
    console.log(ListCustRes);
    for (const ListCust of ListCustRes) {
      const newObject = {
        kode_cust: ListCust.kode_cust,
        no_cust: ListCust.no_cust,
        nama_relasi: ListCust.nama_relasi,
      };
      for (let i = 1; i <= 12; i++) {
        const periode = APeriode[i];
        const [MemberRes] = await quMember(ent, ListCust.kode_cust, periode);
        if (MemberRes.length > 0) {
          newObject[`jenis${i}`] = MemberRes[0].jenis;
        } else {
          newObject[`jenis${i}`] = 'Non Member';
        }
      }
      vtData.push(newObject);
    }
    res.json({
      status: true,
      message: 'Get ListHistoryMembershipCustomer Succes',
      data: vtData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getWilayah = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await Wilayah(ent, params);

    res.json({
      status: true,
      message: 'Get Wilayah Succes',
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
  getListHistoryMembershipCustomer,
  getWilayah,
};
