import 'dotenv/config';
import mongoose from 'mongoose';
import { Resident } from './models.js';

await mongoose.connect(process.env.MONGO_URI);
for (const [label, hint] of [['Without index', { $natural: 1 }], ['With index', { nameLower: 1 }]]) {
  const { executionStats: s } = await Resident.find({ nameLower: /^vinit 5/ }).hint(hint).explain('executionStats');
  console.log(`${label}: ${s.totalDocsExamined} docs examined, ${s.executionTimeMillis} ms`);
}
await mongoose.disconnect();
