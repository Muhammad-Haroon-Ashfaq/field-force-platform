// Admin (ya kisi bhi user) ka password reset karne ki script
// Run (backend folder mein): node resetAdmin.js admin@email.com NayaPassword123
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config();

const [email, newPass] = process.argv.slice(2);
if (!email || !newPass) {
  console.log("Usage: node resetAdmin.js <email> <newPassword>");
  process.exit(1);
}
if (newPass.length < 6) {
  console.log("Password kam az kam 6 characters ka hona chahiye");
  process.exit(1);
}

try {
  await mongoose.connect(process.env.MONGO_URI);
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    console.log(`❌ ${email} wala user nahi mila`);
    const admins = await User.find({ role: { $in: ["super_admin", "company_admin"] } }).select("email role");
    if (admins.length) {
      console.log("Ye admin accounts mojood hain:");
      admins.forEach((a) => console.log(`  - ${a.email} (${a.role})`));
    }
    process.exitCode = 1;
  } else {
    user.password = await bcrypt.hash(newPass, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpiry = undefined;
    await user.save({ validateBeforeSave: false });
    console.log(`✅ ${user.email} (${user.role}) ka password reset ho gaya`);
  }
} catch (err) {
  console.error("Error:", err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
