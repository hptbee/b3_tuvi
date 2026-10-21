import React from 'react';

const placeOf = palace => palace && [palace.branchName, palace.functionLabel].filter(Boolean).join(' · ');

function CenterInfo({ lunarInfo, tuviInfo, userInfo = {}, chart = null }) {
    if (!lunarInfo || !tuviInfo) return null;

    const mapCanh = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
    const canhGio = Math.floor((userInfo.hour + 1) / 2) % 12;
    const solarDate = `${userInfo.day}/${userInfo.month}/${userInfo.year}`;
    const lunarDate = `${lunarInfo.lunarDay}/${lunarInfo.lunarMonth}${lunarInfo.isLeapMonth ? ' nhuận' : ''}/${lunarInfo.lunarYear}`;

    return (
        <div className="center-info">
            <p className="chart-eyebrow">Tử Vi · Nguyên cục</p>
            <h2 className="chart-title">Lá số Tử Vi</h2>
            <p className="chart-person-name">{userInfo.name || 'Vô Danh'}</p>
            <dl className="info-grid">
                <div className="info-row"><dt className="label">Dương lịch</dt><dd className="value">{solarDate}</dd></div>
                <div className="info-row"><dt className="label">Âm lịch</dt><dd className="value">{lunarDate}</dd></div>
                <div className="info-row"><dt className="label">Năm âm lịch</dt><dd className="value">{lunarInfo.canName} {lunarInfo.chiName}</dd></div>
                <div className="info-row"><dt className="label">Giờ sinh</dt><dd className="value">{userInfo.hour}:00 · {mapCanh[canhGio]}</dd></div>
                {tuviInfo.anSaoMonth && tuviInfo.anSaoMonth !== lunarInfo.lunarMonth ? <div className="info-row"><dt className="label">Tháng an sao</dt><dd className="value">{tuviInfo.anSaoMonth}</dd></div> : null}
                <div className="info-row info-row-divider"><dt className="label">Âm dương</dt><dd className="value">{tuviInfo.textAmDuong}</dd></div>
                <div className="info-row"><dt className="label">Bản mệnh</dt><dd className="value">{tuviInfo.nguHanhBanMenh}</dd></div>
                <div className="info-row"><dt className="label">Cục</dt><dd className="value">{tuviInfo.cucInfo}</dd></div>
                {placeOf(chart?.palaces[chart.menhId]) && <div className="info-row"><dt className="label">Cung Mệnh</dt><dd className="value">{placeOf(chart.palaces[chart.menhId])}</dd></div>}
                {placeOf(chart?.palaces[chart.thanId]) && <div className="info-row"><dt className="label">Thân cư</dt><dd className="value">{placeOf(chart.palaces[chart.thanId])}</dd></div>}
                <div className="info-row"><dt className="label">Chủ Mệnh</dt><dd className="value">{tuviInfo.chuMenh}</dd></div>
                <div className="info-row"><dt className="label">Chủ Thân</dt><dd className="value">{tuviInfo.chuThan}</dd></div>
            </dl>
            <div className="chart-balance"><p>{tuviInfo.thuanLy}</p><p>{tuviInfo.cucKhacMenh}</p></div>
            <p className="chart-source-note">Tử Vi Nam Phái · Thông tin lá số nguyên cục</p>
        </div>
    );
}

export default CenterInfo;
