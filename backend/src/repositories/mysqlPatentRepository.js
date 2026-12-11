import { readFileSync } from 'node:fs';

function loadQuery(name) {
  return readFileSync(new URL('../queries/' + name + '.sql', import.meta.url), 'utf8');
}
const leaderQuery = loadQuery('leader');
const majorityQuery = loadQuery('majority');
const comparisonQuery = loadQuery('comparison');

const DEFAULT_YEAR = 2012;

function mapRow(row) {
  return {
    id: row.id,
    rank: row.ranking,
    country: row.country,
    totalApplications: row.total_applications,
    residentApplications: row.resident_applications,
    nonResidentApplications: row.non_resident_applications,
  };
}

async function callRows(pool, procedure, parameters = []) {
  const placeholders = parameters.map(() => '?').join(', ');
  const [resultSets] = await pool.query(
    `CALL ${procedure}(${placeholders})`,
    parameters,
  );
  return Array.isArray(resultSets?.[0]) ? resultSets[0] : [];
}

export class MySqlPatentRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async list({ sort = 'rank', direction = 'asc', search = '' } = {}) {
    const rows = await callRows(this.pool, 'sp_patent_applications_list', [
      DEFAULT_YEAR,
      search.trim() || null,
      sort,
      direction === 'desc' ? 'desc' : 'asc',
    ]);
    return rows.map(mapRow);
  }

  async analytics() {
    const connection = await this.pool.getConnection();
    try {
      await connection.beginTransaction();
      const [leaders] = await connection.query(leaderQuery);
      const [majority] = await connection.query(majorityQuery);
      const [comparisons] = await connection.query(comparisonQuery);
      const records = await callRows(connection, 'sp_patent_applications_list',
        [DEFAULT_YEAR, null, 'rank', 'asc']);
      await connection.commit();

      const sum = (rows, key) => rows.reduce((total, row) => total + Number(row[key]), 0);
      const total = sum(records, 'total_applications');
      const top = records.slice(0, 2);
      const topTotal = sum(top, 'total_applications');
      return {
        highestRanked: leaders.length ? mapRow(leaders[0]) : null,
        residentMajorityCountries: majority.map(row => ({
          ...mapRow(row), residentShare: Number(row.resident_share),
        })),
        totals: {
          countries: records.length,
          totalApplications: total,
          residentApplications: sum(records, 'resident_applications'),
          nonResidentApplications: sum(records, 'non_resident_applications'),
        },
        topTwo: {
          countries: top.map(row => row.country),
          totalApplications: topTotal,
          shareOfDataset: total ? 100 * topTotal / total : 0,
          comparisons: comparisons.map(row => ({
            country: row.country,
            totalApplications: Number(row.total_applications),
            difference: Number(row.difference),
            percentMore: row.percent_more === null ? null : Number(row.percent_more),
          })),
        },
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async findById(id) {
    const rows = await callRows(this.pool, 'sp_patent_application_get', [id]);
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async create(record) {
    const rows = await callRows(this.pool, 'sp_patent_application_create', [
      DEFAULT_YEAR,
      record.rank,
      record.country,
      record.residentApplications,
      record.nonResidentApplications,
    ]);
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async update(id, record) {
    const rows = await callRows(this.pool, 'sp_patent_application_update', [
      id,
      DEFAULT_YEAR,
      record.rank,
      record.country,
      record.residentApplications,
      record.nonResidentApplications,
    ]);
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async deleteMany(ids) {
    const rows = await callRows(
      this.pool,
      'sp_patent_applications_delete_many',
      [JSON.stringify(ids)],
    );
    return Number(rows[0]?.deleted_count ?? 0);
  }

  async ping() {
    await this.pool.query('SELECT 1');
    return true;
  }
}
