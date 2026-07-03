const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ── Hardcoded connection (avoids .env % issues on Windows) ──
const MONGO_URI = "mongodb+srv://jcbwork:Kapish%403657@rentalappclutser1.rqv5pe8.mongodb.net/renttrack?retryWrites=true&w=majority&appName=rentalappclutser1";

mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB Atlas!"))
  .catch(err => console.error("❌ MongoDB error:", err.message));

const operatorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now }
});

const workLogSchema = new mongoose.Schema({
  operatorId: String,
  date: String, location: String, clientPhone: String,
  startTime: String, endTime: String,
  startTime2: String, endTime2: String,
  ratePerHour: Number, minutes: Number, pay: Number,
  notes: String, paid: { type: Boolean, default: false },
  attendanceOnly: { type: Boolean, default: false },
  attendance: String,
  createdAt: { type: Date, default: Date.now }
});

const expenseSchema = new mongoose.Schema({
  operatorId: String, date: String,
  amount: Number, category: { type: String, default: "general" },
  description: String,
  createdAt: { type: Date, default: Date.now }
});

const Operator = mongoose.model("Operator", operatorSchema);
const WorkLog  = mongoose.model("WorkLog", workLogSchema);
const Expense  = mongoose.model("Expense", expenseSchema);

// Health check
app.get("/api/health", (req, res) => res.json({
  status: "✅ RentTrack API running!",
  db: mongoose.connection.readyState === 1 ? "✅ MongoDB Connected" : "❌ Disconnected"
}));

// Operators
app.get("/api/operators", async (req, res) => { try { res.json(await Operator.find().sort({ name: 1 })); } catch (e) { res.status(500).json({ error: e.message }); } });
app.post("/api/operators", async (req, res) => { try { res.json(await new Operator(req.body).save()); } catch (e) { res.status(500).json({ error: e.message }); } });
app.delete("/api/operators/:id", async (req, res) => { try { await Operator.findByIdAndDelete(req.params.id); res.json({ success: true }); } catch (e) { res.status(500).json({ error: e.message }); } });

// Work Logs
app.get("/api/worklogs", async (req, res) => { try { res.json(await WorkLog.find().sort({ date: -1 })); } catch (e) { res.status(500).json({ error: e.message }); } });
app.post("/api/worklogs", async (req, res) => { try { res.json(await new WorkLog(req.body).save()); } catch (e) { res.status(500).json({ error: e.message }); } });
app.patch("/api/worklogs/:id/paid", async (req, res) => { try { res.json(await WorkLog.findByIdAndUpdate(req.params.id, { paid: true }, { new: true })); } catch (e) { res.status(500).json({ error: e.message }); } });
app.delete("/api/worklogs/:id", async (req, res) => { try { await WorkLog.findByIdAndDelete(req.params.id); res.json({ success: true }); } catch (e) { res.status(500).json({ error: e.message }); } });

// Expenses
app.get("/api/expenses", async (req, res) => { try { res.json(await Expense.find().sort({ date: -1 })); } catch (e) { res.status(500).json({ error: e.message }); } });
app.post("/api/expenses", async (req, res) => { try { res.json(await new Expense(req.body).save()); } catch (e) { res.status(500).json({ error: e.message }); } });
app.delete("/api/expenses/:id", async (req, res) => { try { await Expense.findByIdAndDelete(req.params.id); res.json({ success: true }); } catch (e) { res.status(500).json({ error: e.message }); } });

app.listen(3001, () => console.log("🚀 Server running on http://localhost:3001"));
