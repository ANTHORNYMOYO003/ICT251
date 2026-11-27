const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const dbPath = process.env.DB_PATH || path.join(__dirname, 'records.db');
const db = new sqlite3.Database(dbPath);

const run = (sql, params = []) => new Promise((resolve, reject) => {
  db.run(sql, params, function (err) { if (err) reject(err); else resolve({ lastID: this.lastID, changes: this.changes }); });
});
const all = (sql, params = []) => new Promise((resolve, reject) => {
  db.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows));
});
const get = (sql, params = []) => new Promise((resolve, reject) => {
  db.get(sql, params, (err, row) => err ? reject(err) : resolve(row));
});
const init = async () => {
  await run(`CREATE TABLE IF NOT EXISTS records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('Pending','In progress','Completed'))
  )`);
  const row = await get('SELECT COUNT(*) AS count FROM records');
  if (row.count === 0) {
    const samples = [
      ['Broken classroom light','Electrical','The light in Room B12 does not switch on.','Pending'],
      ['Repair library computer','ICT','The library computer needs a keyboard replacement.','In progress'],
      ['Clean lecture room','Maintenance','Room A03 needs cleaning before the next lecture.','Pending'],
      ['Update student records','Administration','Correct the contact details in the student records.','Completed'],
      ['Fix water tap','Plumbing','The tap near the laboratory is leaking.','Pending'],
      ['Install projector','ICT','Install a projector in Lecture Room 2.','In progress'],
      ['Replace corridor bulb','Electrical','Replace the faulty bulb in the main corridor.','Completed'],
      ['Repair desk','Maintenance','Repair the damaged desk in Room C14.','Pending']
    ];
    for (const sample of samples) await run('INSERT INTO records(title,category,description,status) VALUES(?,?,?,?)', sample);
  }
};
module.exports = { db, run, all, get, init };
