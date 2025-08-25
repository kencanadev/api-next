const { dbMysqlHRIS } = require('../../../config/fasdbs');
const moment = require('moment');
const { hrisConnection } = require('../../../config/orm');
const getListEmployeeHRIS = async (param1, param2, param3, param4, param5, param6) => {
  if (!hrisConnection) {
    throw new Error('Database Tidak Valid');
  }
  let conditions = [];
  selectSql = `SELECT
            IFNULL( d.pos_name_th, '' ) AS pos_name_th,
            DATE_FORMAT( d.curpos_effectivedt, '%Y-%m-%d' ) AS curpos_effectivedt,
            DATE_FORMAT( d.curpos_enddt, '%Y-%m-%d' ) AS curpos_enddt,
            b.id_finger,
            b.nomor_whatsapp,
            a.*
        FROM
            view_employee a
            LEFT JOIN view_customfield b ON b.emp_id = a.emp_id
            LEFT JOIN view_employee_custom d ON d.emp_id = a.emp_id
        WHERE `;
  if (param1 !== 'all') {
    conditions.push(`a.emp_id REGEXP '${param1}'`);
  }
  if (param2 !== 'all') {
    conditions.push(`a.worklocation_code REGEXP '${param2}'`);
  }
  if (param3 !== 'all') {
    conditions.push(`a.start_date BETWEEN '${param3}'`);
    if (param4 !== 'all') {
      conditions.push(`'${param4}'`);
    } else {
      conditions.push(`'${moment().format('YYYY-MM-DD')}'`);
    }
  }
  if (param5 !== 'all') {
    conditions.push(`a.end_date BETWEEN '${param5}'`);
    if (param6 !== 'all') {
      conditions.push(`'${param6}'`);
    } else {
      conditions.push(`'${moment().format('YYYY-MM-DD')}'`);
    }
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }

  return await hrisConnection.query(selectSql);
};
const getMasterGradeHRIS = async () => {
  if (!hrisConnection) {
    throw new Error('Database Tidak Valid');
  }
  const results = await hrisConnection.query(`
    SELECT DISTINCT
        grade_code,
        grade_order,
        grade_category,
        grade_name 
    FROM
        view_employee 
    GROUP BY
        grade_code
       `);
  return results;
};
const getMasterLocationsHRIS = async () => {
  if (!hrisConnection) {
    throw new Error('Database Tidak Valid');
  }
  const results = await hrisConnection.query(`SELECT * FROM view_masterlocation `);
  return results;
};
const getMasterPositionsHRIS = async () => {
  if (!hrisConnection) {
    throw new Error('Database Tidak Valid');
  }
  const results = await hrisConnection.query(`SELECT
	z.grade_order,
	z.grade_code,
	z.grade_category,
	x.* 
FROM
	viewo_position X
	LEFT OUTER JOIN (
	SELECT
		b.grade_category,
		b.grade_code,
		a.* 
	FROM
		( SELECT MAX( grade_order ) AS grade_order, pos_code, pos_name_id FROM view_employee GROUP BY pos_code ) a
		LEFT OUTER JOIN ( SELECT DISTINCT grade_order, grade_code, grade_category, pos_code, pos_name_id FROM view_employee GROUP BY pos_code, grade_order ) b ON b.grade_order = a.grade_order 
	AND b.pos_code = a.pos_code 
	) z ON z.pos_code = x.pos_code`);
  return results;
};

module.exports = {
  getListEmployeeHRIS,
  getMasterGradeHRIS,
  getMasterLocationsHRIS,
  getMasterPositionsHRIS,
};
