import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import compression from 'compression';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { Room, Resident, Complaint } from './models.js';

const { MONGO_URI, JWT_SECRET, ADMIN_USER, ADMIN_PASS, PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error('server/.env file banao (.env.example dekho)');

const app = express();
app.use(cors(), compression(), express.json());
const wrap = fn => (req, res, next) => fn(req, res).catch(next);
const fail = (res, message, code = 400) => res.status(code).json({ message });
const cache = new Map();

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username !== ADMIN_USER || password !== ADMIN_PASS) return fail(res, 'Wrong username or password', 401);
  res.json({ token: jwt.sign({ username }, JWT_SECRET, { expiresIn: '8h' }) });
});

app.use('/api', (req, res, next) => {
  try {
    jwt.verify(req.headers.authorization?.split(' ')[1], JWT_SECRET);
    if (req.method !== 'GET') res.on('finish', () => cache.clear()); // data changed
    next();
  } catch {
    fail(res, 'Please log in again', 401);
  }
});

// Shared paginated + cached list
function list(path, Model, sort, filterFor = () => ({})) {
  app.get(path, wrap(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const q = String(req.query.q || '').trim();
    const key = JSON.stringify([path, q.toLowerCase(), page]);
    const hit = cache.get(key);
    if (hit && Date.now() - hit.time < 30000) return res.json(hit.data);
    const filter = q ? filterFor(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) : {};
    const [items, count] = await Promise.all([
      Model.find(filter).sort(sort).skip((page - 1) * 15).limit(15).lean(),
      Model.countDocuments(filter)
    ]);
    const data = { items, count, pages: Math.max(1, Math.ceil(count / 15)) };
    if (cache.size > 200) cache.clear();
    cache.set(key, { time: Date.now(), data });
    res.json(data);
  }));
}
list('/api/residents', Resident, { nameLower: 1 }, q => ({ $or: [{ nameLower: new RegExp('^' + q.toLowerCase()) }, { roll: new RegExp('^' + q) }] }));
list('/api/rooms', Room, { number: 1 });
list('/api/complaints', Complaint, { resolved: 1, _id: -1 });

app.post('/api/residents', wrap(async (req, res) => {
  const { roll, name, room } = req.body;
  // Atomic: a full room cannot be allotted
  const free = await Room.findOneAndUpdate({ number: room, $expr: { $lt: ['$occupied', '$capacity'] } }, { $inc: { occupied: 1 } });
  if (!free) return fail(res, 'Room is full or does not exist');
  try {
    await Resident.create({ roll, name, room });
  } catch (err) {
    await Room.updateOne({ number: room }, { $inc: { occupied: -1 } });
    throw err;
  }
  res.json({ ok: true });
}));

app.post('/api/residents/:id/fee', wrap(async (req, res) => {
  await Resident.findByIdAndUpdate(req.params.id, { feePaid: Boolean(req.body.feePaid) });
  res.json({ ok: true });
}));

app.delete('/api/residents/:id', wrap(async (req, res) => {
  const r = await Resident.findByIdAndDelete(req.params.id);
  if (r) await Room.updateOne({ number: r.room }, { $inc: { occupied: -1 } });
  res.json({ ok: true });
}));

app.post('/api/rooms', wrap(async (req, res) => {
  await Room.create({ number: req.body.number, capacity: req.body.capacity });
  res.json({ ok: true });
}));

app.post('/api/complaints', wrap(async (req, res) => {
  if (!await Room.exists({ number: req.body.room })) return fail(res, 'Room does not exist');
  await Complaint.create({ room: req.body.room, text: req.body.text });
  res.json({ ok: true });
}));

app.post('/api/complaints/:id/resolve', wrap(async (req, res) => {
  await Complaint.findByIdAndUpdate(req.params.id, { resolved: true });
  res.json({ ok: true });
}));

app.use((err, req, res, next) => fail(res, err.code === 11000 ? 'This roll or room number already exists' : err.message));

await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
