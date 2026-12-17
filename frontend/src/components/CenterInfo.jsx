import React from 'react';
import CalendarNotice from './CalendarNotice';
import { STATE_TEXT } from '../tuvi/vocabulary';

const presentText = value => typeof value === 'string' && value.trim() ? value : STATE_TEXT.missing;
const placeOf = palace => palace && [palace.branchName, palace.functionLabel].filter(value => typeof value === 'string' && value.trim()).join(' · ');
const inRange = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const dateText = (day, month, year, leap = false, maxDay = 31) => inRange(day, 1, maxDay) && inRange(month, 1, 12) && Number.isInteger(year) && year > 0
    ? `${day}/${month}${leap ? ' nhuận' : ''}/${year}` : STATE_TEXT.missing;

function CenterInfo({ lunarInfo, tuviInfo, userInfo = {}, birthHourLabel, chart = null, calendar = null }) {
    if (!lunarInfo || !tuviInfo) return null;

    const mapCanh = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
    const validHour = inRange(userInfo.hour, 0, 23);
    const canhGio = validHour ? Math.floor((userInfo.hour + 1) / 2) % 12 : null;
    const solarDate = dateText(userInfo.day, userInfo.month, userInfo.year);
    const lunarDate = typeof lunarInfo.isLeapMonth === 'boolean'
        ? dateText(lunarInfo.lunarDay, lunarInfo.lunarMonth, lunarInfo.lunarYear, lunarInfo.isLeapMonth, 30) : STATE_TEXT.missing;
    const lunarYearName = typeof lunarInfo.canName === 'string' && lunarInfo.canName.trim()
        && typeof lunarInfo.chiName === 'string' && lunarInfo.chiName.trim() ? `${lunarInfo.canName} ${lunarInfo.chiName}` : STATE_TEXT.missing;

    return (
        <div className="center-info">
            <p className="chart-eyebrow">Tử Vi · Nguyên cục</p>
            <h2 className="chart-title">Lá số Tử Vi</h2>
            <p className="chart-person-name">{typeof userInfo.name === 'string' && userInfo.name.trim() ? userInfo.name : 'Vô Danh'}</p>
            <dl className="info-grid">
                <div className="info-row"><dt className="label">Dương lịch</dt><dd className="value">{solarDate}</dd></div>
                <div className="info-row"><dt className="label">Âm lịch</dt><dd className="value">{lunarDate}</dd></div>
                <div className="info-row"><dt className="label">Năm âm lịch</dt><dd className="value">{lunarYearName}</dd></div>
                <div className="info-row"><dt className="label">Giờ sinh</dt><dd className="value">{birthHourLabel ?? (validHour ? `${String(userInfo.hour).padStart(2, '0')}:00 · ${mapCanh[canhGio]}` : STATE_TEXT.missing)}</dd></div>
                <div className="info-row"><dt className="label">Giờ nhập</dt><dd className="value">Việt Nam · UTC+7</dd></div>
                {inRange(tuviInfo.anSaoMonth, 1, 12) && tuviInfo.anSaoMonth !== lunarInfo.lunarMonth ? <div className="info-row"><dt className="label">Tháng an sao</dt><dd className="value">{tuviInfo.anSaoMonth}</dd></div> : null}
                <div className="info-row info-row-divider"><dt className="label">Âm dương</dt><dd className="value">{presentText(tuviInfo.textAmDuong)}</dd></div>
                <div className="info-row"><dt className="label">Bản mệnh</dt><dd className="value">{presentText(tuviInfo.nguHanhBanMenh)}</dd></div>
                <div className="info-row"><dt className="label">Cục</dt><dd className="value">{presentText(tuviInfo.cucInfo)}</dd></div>
                {placeOf(chart?.palaces?.[chart.menhId]) && <div className="info-row"><dt className="label">Cung Mệnh</dt><dd className="value">{placeOf(chart.palaces[chart.menhId])}</dd></div>}
                {placeOf(chart?.palaces?.[chart.thanId]) && <div className="info-row"><dt className="label">Thân cư</dt><dd className="value">{placeOf(chart.palaces[chart.thanId])}</dd></div>}
                <div className="info-row"><dt className="label">Chủ Mệnh</dt><dd className="value">{presentText(tuviInfo.chuMenh)}</dd></div>
                <div className="info-row"><dt className="label">Chủ Thân</dt><dd className="value">{presentText(tuviInfo.chuThan)}</dd></div>
            </dl>
            <CalendarNotice calendar={calendar} compact />
            <div className="chart-balance"><p>{presentText(tuviInfo.thuanLy)}</p><p>{presentText(tuviInfo.cucKhacMenh)}</p></div>
            <p className="chart-source-note">Tử Vi Nam Phái · Thông tin lá số nguyên cục</p>
        </div>
    );
}

export default CenterInfo;
