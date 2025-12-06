console.log("Testing...");
require('dotenv').config();
console.log("PORT:", process.env.PORT);
console.log("JWT_SECRET exists:", !!process.env.JWT_SECRET);