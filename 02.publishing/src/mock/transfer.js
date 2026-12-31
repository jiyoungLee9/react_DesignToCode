import { deposits, savings } from './accounts.js';

// 이체 화면의 가상 정보. 값은 디자인명세 7절 목업 대응표를 따른다.
export const limit = 1000000;
export const customer = '이데모';
export const banks = ['데모은행', '가상은행', '예시은행'];

// 받을 수 있는 계좌. label은 최근 보낸 계좌의 버튼 이름, name은 받는 분, recent는 최근 보낸 계좌다.
// 내 계좌 중 정기예금은 더 넣을 수 없어 빠진다
export const recipients = [
  { label: '김가상', name: '김가상', bank: '가상은행', number: '000-00-000301', recent: true },
  ...[...deposits, ...savings]
    .filter(({ transferable, payable }) => transferable || payable)
    .map(({ id, name, number }) => ({
      label: name,
      name: customer,
      bank: '데모은행',
      number,
      recent: id !== '101',
    })),
];
