import 'dotenv/config';
import mongoose from 'mongoose';
import { Room, Resident, Complaint } from './models.js';

await mongoose.connect(process.env.MONGO_URI);
for (const M of [Room, Resident, Complaint]) { await M.deleteMany(); await M.init(); }
await Room.insertMany(Array.from({ length: 3000 }, (_, i) => ({ number: i + 1, capacity: 4, occupied: i < 2500 ? 4 : 0 })));
const names = ['Amit', 'Priya', 'Rahul', 'Neha', 'Vinit', 'Pooja', 'Karan', 'Riya'];
await Resident.insertMany(Array.from({ length: 10000 }, (_, i) => {
  const name = `${names[i % 8]} ${i + 1}`;
  return { roll: `H${String(i + 1).padStart(5, '0')}`, name, nameLower: name.toLowerCase(), room: Math.floor(i / 4) + 1, feePaid: i % 3 !== 0 };
}));
console.log('3000 rooms and 10000 residents added');
await mongoose.disconnect();
