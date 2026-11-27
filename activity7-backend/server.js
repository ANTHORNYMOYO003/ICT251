require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { init, get } = require('./db');
const app = express();
const origins = (process.env.CLIENT_ORIGINS || '').split(',').map(x => x.trim()).filter(Boolean);
app.use(cors({ origin: origins.length ? origins : true }));
app.use(express.json());

const base = () => process.env.RENDER_EXTERNAL_URL || `http://localhost:${process.env.PORT || 3000}`;
app.get('/', (req, res) => res.type('html').send(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Activity 7 Records API</title><style>body{font:16px Arial;max-width:900px;margin:40px auto;padding:0 18px;color:#172033}h1{color:#3730a3}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccd2df;padding:9px;text-align:left}th{background:#eef2ff}code,pre{background:#f3f4f6;padding:3px}a{color:#3730a3}</style></head><body><h1>Activity 7 Backend API</h1><p><b>Project:</b> Campus Maintenance Records API<br><b>Student:</b>ANTHORNY MOYO<br><b>Student number:</b> 202502883</p><p>An independent REST API for creating, reading, updating and deleting campus maintenance records. Data is stored in SQLite.</p><p><b>API base URL:</b> <code>${base()}</code><br><a href="/health">Health check</a> · <a href="/api/records">All records</a></p><h2>Routes</h2><table><tr><th>Method</th><th>Route</th><th>Purpose</th></tr><tr><td>GET</td><td>/</td><td>API guide</td></tr><tr><td>GET</td><td>/health</td><td>Check server/database</td></tr><tr><td>GET</td><td>/api/records</td><td>List records</td></tr><tr><td>GET</td><td>/api/records/:id</td><td>Read one record</td></tr><tr><td>POST</td><td>/api/records</td><td>Create</td></tr><tr><td>PUT</td><td>/api/records/:id</td><td>Replace all editable fields</td></tr><tr><td>DELETE</td><td>/api/records/:id</td><td>Delete</td></tr></table><h2>POST/PUT JSON body</h2><pre>{"title":"Broken classroom light","category":"Electrical","description":"The light in Room B12 does not switch on.","status":"Pending"}</pre><p>Fields: title (3–80 chars), category (2–40), description (5–300), status (Pending, In progress, Completed). Do not send id; it is generated.</p><p>Success: GET/PUT/DELETE 200, POST 201. Errors: invalid input 400, missing record/route 404, server error 500. An idle hosted service may take a moment to start.</p></body></html>`));
app.get('/health', async (req, res) => {
  try { await get('SELECT 1 AS ok'); res.status(200).json({ status: 'ok', database: 'connected' }); }
  catch (e) { res.status(503).json({ status: 'error', message: 'Database unavailable.' }); }
});
app.use('/api/records', require('./routes/records'));
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));
app.use((err, req, res, next) => {
  console.error(err);
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) return res.status(400).json({ message: 'Malformed JSON.' });
  res.status(500).json({ message: 'Unexpected server failure.' });
});
const port = process.env.PORT || 3000;
init().then(() => app.listen(port, '0.0.0.0', () => console.log(`API listening on port ${port}`))).catch(err => { console.error('Database initialization failed:', err); process.exit(1); });
