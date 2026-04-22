const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connect
mongoose.connect("mongodb://127.0.0.1:27017/contactDB")
.then(()=> console.log("MongoDB Connected"))
.catch(err => console.log(err));

/* ================= USER SCHEMA ================= */
const userSchema = new mongoose.Schema({
  username: String,
  email: String,
  password: String,
  role: {
    type: String,
    default: "user"
  }
});

const User = mongoose.model("User", userSchema);

/* ================= CONTACT SCHEMA ================= */
const contactSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: String,
  message: String,
  date: { type: Date, default: Date.now }
});

const Contact = mongoose.model("Contact", contactSchema);

/* ================= CREATE ADMIN ================= */
app.get("/create-admin", async (req, res) => {
  try {
    const admin = new User({
      username: "admin",
      email: "admin@gmail.com",
      password: "123456",
      role: "admin"
    });

    await admin.save();
    res.send("Admin Created ✅");

  } catch (err) {
    console.error(err);
    res.status(500).send("Error creating admin");
  }
});

/* ================= REGISTER ================= */
app.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const user = new User({ username, email, password });
    await user.save();

    res.json({ message: "User Registered Successfully ✅" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Register error ❌" });
  }
});

/* ================= LOGIN (IMPORTANT) ================= */
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log(req.body); // debug

    const user = await User.findOne({ email, password });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials ❌" });
    }

    res.json({
      message: "Login successful ✅",
      role: user.role
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error ❌" });
  }
});

/* ================= CONTACT ================= */
app.post("/contact", async (req, res) => {
  try {
    const newMessage = new Contact(req.body);
    await newMessage.save();

    res.json({ message: "Message Sent Successfully ✅" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error saving data ❌" });
  }
});

/* ================= GET MESSAGES (ADMIN) ================= */
app.get("/messages", async (req, res) => {
  const role = req.headers["role"];

  if(role !== "admin"){
    return res.status(403).json({ message: "Access Denied ❌" });
  }

  const messages = await Contact.find().sort({ date: -1 });
  res.json(messages);
});

/* ================= DELETE MESSAGE ================= */
app.delete("/messages/:id", async (req, res) => {
  try {
    await Contact.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted ✅" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Delete failed ❌" });
  }
});

/* ================= SERVER ================= */
app.listen(5000, () => {
  console.log("Server running on port 5000");
});