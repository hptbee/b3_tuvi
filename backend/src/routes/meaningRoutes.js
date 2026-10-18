import express from 'express';
import { findPalaceByName, findStarByName } from '../db/repositories.js';
import { logSafeError } from '../http/safeErrorLog.js';
import { listFunctionPalaces } from '../engine/palaceCatalog.js';

/** Quy tắc tra cứu cũ: viết hoa chữ đầu, phần còn lại viết thường ("PHỤ MẪU" → "Phụ mẫu"). */
function legacyCapitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

// "Phụ mẫu" → "Phụ Mẫu" (khóa palace_meanings), suy ra từ palaceCatalog thay cho bảng viết tay.
const STAR_PALACE_KEY = new Map(listFunctionPalaces().map((p) => [legacyCapitalize(p.canonicalName), p.canonicalName]));

const router = express.Router();

/**
 * GET /api/meanings/star/:name?palace=MenhPalaceName
 * Tra cứu ý nghĩa của một ngôi sao tại một cung cụ thể.
 */
router.get('/star/:name', async (req, res) => {
    try {
        if (req.query.palace !== undefined && typeof req.query.palace !== 'string') {
            return res.status(400).json({ error: 'Tên cung phải là một chuỗi.', code: 'INVALID_PALACE' });
        }
        const cleanName = req.params.name
            .replace(/\s*\([a-zA-ZĐđ]\)/g, '').trim();
        const cungName = req.query.palace || '';

        const doc = findStarByName(cleanName);
        if (!doc) {
            return res.json({ text: `Chưa có dữ liệu hồ sơ cho sao ${cleanName}.` });
        }

        // Chuẩn hóa tên cung ("Mệnh / Thân" lấy phần đầu) rồi map về khóa palace_meanings legacy.
        const mainCung = legacyCapitalize(cungName.includes('/') ? cungName.split('/')[0].trim() : cungName);
        const searchKey = STAR_PALACE_KEY.get(mainCung) || mainCung;

        const palaceMeanings = doc.palace_meanings || {};
        const specific = Object.hasOwn(palaceMeanings, searchKey) ? palaceMeanings[searchKey] : undefined;

        if (specific) {
            return res.json({ text: specific });
        }

        const fallback = palaceMeanings.default || doc.basic_meaning;
        if (fallback) {
            return res.json({ text: `Tại cung ${cungName}: ${fallback}` });
        }

        return res.json({ text: `Hiện chưa có giải nghĩa chi tiết cho sao ${cleanName} tại cung ${cungName}.` });
    } catch (error) {
        logSafeError('Meaning Fetch Error (Star)', error);
        res.status(500).json({ error: 'Lỗi tra cứu dữ liệu sao' });
    }
});

/**
 * GET /api/meanings/palace/:name
 * Tra cứu ý nghĩa cốt lõi của cung chức năng.
 */
router.get('/palace/:name', async (req, res) => {
    try {
        const cungName = req.params.name;
        // Hỗ trợ cung kép (ví dụ: "Mệnh / Thân")
        const parts = cungName.split('/').map(c => c.trim().toUpperCase());

        const results = [];
        for (const part of parts) {
            const doc = findPalaceByName(part);
            if (doc) {
                results.push({
                    title: doc.short_name || part,
                    desc: doc.core_meaning || 'Chưa có thông tin.'
                });
            }
        }

        if (results.length === 0) {
            return res.json([{ title: cungName, desc: 'Chưa có thông tin luận giải.' }]);
        }
        return res.json(results);
    } catch (error) {
        logSafeError('Meaning Fetch Error (Palace)', error);
        res.status(500).json({ error: 'Lỗi tra cứu dữ liệu cung' });
    }
});

export default router;
