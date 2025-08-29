import mongoose from 'mongoose';

const quizSchema = new mongoose.Schema({
  question: String,
  options: [String],
  answer: String
}, { _id: false });

const noteSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  originalFileName: String,
  summary: String,
  quiz: [quizSchema],
  audioUrl: String,
  shareId: { type: String, unique: true },
}, { timestamps: true });

export default mongoose.model('Note', noteSchema); 