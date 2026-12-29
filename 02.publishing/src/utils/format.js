// 1250000 → 1,250,000
export const formatNumber = (value) => value.toLocaleString('ko-KR');

// 3 → 3.00%
export const formatRate = (value) => `${value.toFixed(2)}%`;
