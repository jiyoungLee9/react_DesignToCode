import { asOf } from '../../mock/accounts.js';

// 화면과 mock은 2027.03.15, 날짜 입력과 조건은 2027-03-15 형식이다
const toInput = (text) => text.replaceAll('.', '-');
const toText = (value) => value.replaceAll('-', '.');

export const today = toInput(asOf.slice(0, 10));

// today에서 days일 또는 months개월 전. 그달에 없는 날짜면 그달 마지막 날로 한다 (3월 31일의 1개월 전은 2월 28일)
const before = ({ days = 0, months = 0 }) => {
  const [year, month, day] = today.split('-').map(Number);
  const lastDay = new Date(Date.UTC(year, month - months, 0)).getUTCDate();
  const date = new Date(Date.UTC(year, month - 1 - months, Math.min(day, lastDay) - days));
  return date.toISOString().slice(0, 10);
};

export const presets = [
  { label: '1주일', start: before({ days: 7 }), end: today },
  { label: '1개월', start: before({ months: 1 }), end: today },
  { label: '3개월', start: before({ months: 3 }), end: today },
];

export const types = ['전체', '입금', '출금'];

export const isPreset = ({ start, end }, preset) => start === preset.start && end === preset.end;

export const initialConditions = { start: presets[1].start, end: today, type: '전체' };

// 2027.02.15~2027.03.15 · 전체
export const describeDates = ({ start, end, type }) => `${toText(start)}~${toText(end)} · ${type}`;

// 1개월 · 전체. 맞는 기간 칩이 없으면 날짜를 보여 준다
export const describe = (conditions) => {
  const preset = presets.find((item) => isPreset(conditions, item));
  return preset ? `${preset.label} · ${conditions.type}` : describeDates(conditions);
};

// 잘못된 첫 입력창과 안내 문구. 문제가 없으면 null.
// 일부만 입력했거나 없는 날짜여도 값은 빈 글자로 온다
export const validate = ({ start, end }) => {
  if (!start) return { field: 'start', message: '시작일을 연·월·일까지 정확히 입력해 주세요.' };
  if (!end) return { field: 'end', message: '종료일을 연·월·일까지 정확히 입력해 주세요.' };
  if (end > today) {
    return { field: 'end', message: `종료일은 ${toText(today)}까지 선택할 수 있습니다.` };
  }
  if (start > end) return { field: 'start', message: '시작일이 종료일보다 늦습니다.' };
  return null;
};

const summarize = (rows) => ({
  count: rows.length,
  amount: rows.reduce((sum, { amount }) => sum + Math.abs(amount), 0),
});

// 조건에 맞는 거래와 입금·출금 합계
export const search = (transactions, { start, end, type }) => {
  const rows = transactions.filter(({ date, amount }) => {
    const day = toInput(date);
    return day >= start && day <= end && (type === '전체' || (type === '입금') === amount > 0);
  });
  return {
    rows,
    deposit: summarize(rows.filter(({ amount }) => amount > 0)),
    withdrawal: summarize(rows.filter(({ amount }) => amount < 0)),
  };
};
