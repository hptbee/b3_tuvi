// Synthetic public transport fixtures, never research text or release grants.
export const provenanceNote = 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.';
export const contextualItem = (patch = {}) => ({ starId: 'tu_vi', palace: 'menh', polarity: 'mixed',
  paragraphs: ['Đoạn diễn giải kiểm thử đầy đủ.', 'Mệnh đề bất lợi kiểm thử giữ nguyên.'],
  conditionVi: 'Điều kiện kiểm thử phải có đủ.', cautionVi: 'Đối cách bất lợi kiểm thử không được giấu.',
  provenance: { sourceAuthentication: 'unverified', noteVi: provenanceNote }, ...patch });
export const contextualPayload = (...items) => ({ schema: 'b3.public-contextual/1', availability: 'released', interpretations: items });
export const birthFixture = { name: 'Tên kiểm thử', day: 15, month: 6, year: 1990, hour: 23, gender: -1 };
