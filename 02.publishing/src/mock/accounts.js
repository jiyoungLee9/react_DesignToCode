// 가상 계좌. 값은 디자인명세 7절 목업 대응표를 따른다.
export const asOf = '2027.03.15 10:00';

// transferable은 이체할 수 있는 계좌, payable은 더 넣을 수 있는 계좌(적금)다. 두 업무 화면이 이 값으로 버튼을 정한다
export const deposits = [
  {
    id: '101',
    name: '데모 생활비 통장',
    number: '000-00-000101',
    opened: '2024.03.04',
    lastUsed: '2027.03.15',
    balance: 1250000,
    transferable: true,
  },
  {
    id: '102',
    name: '데모 모임 통장',
    number: '000-00-000102',
    opened: '2025.03.04',
    lastUsed: '2027.03.10',
    balance: 300000,
    transferable: true,
  },
];

export const savings = [
  {
    id: '201',
    name: '데모 한번에 정기예금',
    number: '000-00-000201',
    opened: '2026.09.01',
    matures: '2027.09.01',
    balance: 10000000,
    payable: false,
  },
  {
    id: '202',
    name: '데모 목표 모으기 적금',
    number: '000-00-000202',
    opened: '2026.10.08',
    matures: '2027.10.08',
    balance: 3000000,
    payable: true,
  },
];
