const router = require('express').Router();
const { all, get, run } = require('../db');
const fields = ['title', 'category', 'description', 'status'];
const limits = { title: [3, 80], category: [2, 40], description: [5, 300] };
const statuses = ['Pending', 'In progress', 'Completed'];

function validId(value) { return /^\d+$/.test(String(value)) && Number(value) > 0 && Number.isSafeInteger(Number(value)); }
function validate(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return 'Request body must be a JSON object.';
  for (const field of fields) {
    if (typeof body[field] !== 'string') return `${field} must be a string.`;
    const value = body[field].trim();
    if (!value) return `${field} cannot be empty.`;
    if (limits[field] && (value.length < limits[field][0] || value.length > limits[field][1])) return `${field} must have ${limits[field][0]} to ${limits[field][1]} characters.`;
    if (field === 'status' && !statuses.includes(value)) return 'Status must be Pending, In progress, or Completed.';
  }
  return null;
}
const values = body => fields.map(field => body[field].trim());

router.get('/', async (req, res, next) => {
  try { res.status(200).json(await all('SELECT id,title,category,description,status FROM records ORDER BY id')); }
  catch (e) { next(e); }
});
router.get('/:id', async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Id must be a positive whole number.' });
    const record = await get('SELECT id,title,category,description,status FROM records WHERE id=?', [Number(req.params.id)]);
    if (!record) return res.status(404).json({ message: 'Record not found.' });
    res.status(200).json(record);
  } catch (e) { next(e); }
});
router.post('/', async (req, res, next) => {
  try {
    const error = validate(req.body); if (error) return res.status(400).json({ message: error });
    const result = await run('INSERT INTO records(title,category,description,status) VALUES(?,?,?,?)', values(req.body));
    res.status(201).json(await get('SELECT id,title,category,description,status FROM records WHERE id=?', [result.lastID]));
  } catch (e) { next(e); }
});
router.put('/:id', async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Id must be a positive whole number.' });
    const error = validate(req.body); if (error) return res.status(400).json({ message: error });
    const result = await run('UPDATE records SET title=?,category=?,description=?,status=? WHERE id=?', [...values(req.body), Number(req.params.id)]);
    if (!result.changes) return res.status(404).json({ message: 'Record not found.' });
    res.status(200).json(await get('SELECT id,title,category,description,status FROM records WHERE id=?', [Number(req.params.id)]));
  } catch (e) { next(e); }
});
router.delete('/:id', async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Id must be a positive whole number.' });
    const result = await run('DELETE FROM records WHERE id=?', [Number(req.params.id)]);
    if (!result.changes) return res.status(404).json({ message: 'Record not found.' });
    res.status(200).json({ message: 'Record deleted.' });
  } catch (e) { next(e); }
});
module.exports = router;
