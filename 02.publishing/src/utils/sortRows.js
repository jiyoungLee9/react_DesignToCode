const compare = (a, b) => (typeof a === 'number' ? a - b : a.localeCompare(b, 'ko'));

// Table의 sort({ key, direction })대로 순서를 바꾼 새 배열. sort가 없으면 그대로 돌려준다.
export default function sortRows(rows, sort) {
  if (!sort) return rows;
  const sign = sort.direction === 'ascending' ? 1 : -1;
  return rows.toSorted((a, b) => compare(a[sort.key], b[sort.key]) * sign);
}
