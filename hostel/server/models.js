import mongoose from 'mongoose';
const { Schema, model } = mongoose;

export const Room = model('Room', new Schema({
  number: { type: Number, required: true, unique: true },
  capacity: { type: Number, required: true, min: 1 },
  occupied: { type: Number, default: 0 }
}));

export const Resident = model('Resident', new Schema({
  roll: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true },
  nameLower: { type: String, index: true },
  room: { type: Number, required: true, index: true },
  feePaid: { type: Boolean, default: false }
}).pre('validate', function () { this.nameLower = this.name?.toLowerCase(); }));

export const Complaint = model('Complaint', new Schema({
  room: { type: Number, required: true },
  text: { type: String, required: true, trim: true, maxlength: 300 },
  resolved: { type: Boolean, default: false }
}).index({ resolved: 1, _id: -1 }));
