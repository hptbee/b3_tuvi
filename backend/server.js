import dotenv from 'dotenv';
import connectDB from './src/config/db.js';
import { createApp } from './src/app.js';
import { defaultV3Release } from './src/knowledge/v3Release/v3Runtime.js';

dotenv.config();
connectDB();

const app = createApp();
const PORT = process.env.PORT || 5000;
try {
    defaultV3Release.warm();
} catch {
    console.error('V3_BOOT_ERROR:EXECUTOR_UNAVAILABLE');
}
app.listen(PORT, () => {
    console.log(`Tuvi Backend Server running on port ${PORT}`);
});
