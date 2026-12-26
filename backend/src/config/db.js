import { initDatabase } from '../db/sqlite.js';

const connectDB = () => {
    try {
        initDatabase();
        return true;
    } catch {
        console.error('SQLITE_BOOT_ERROR:UNAVAILABLE');
        return false;
    }
};

export default connectDB;
