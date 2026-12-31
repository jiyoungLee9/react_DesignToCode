import { deposits } from '../../mock/accounts.js';
import { limit, recipients } from '../../mock/transfer.js';
import { formatNumber } from '../../utils/format.js';

export const accounts = deposits.filter(({ transferable }) => transferable);

const digitsOf = (value) => value.replace(/\D/g, '');

export const describeAccount = ({ name, number }) => `${name} (${number})`;

// 금액은 쉼표를 넣은 글자로 다룬다
export const toAmount = (value) => Number(digitsOf(value));
export const formatAmount = (value) => (digitsOf(value) ? formatNumber(toAmount(value)) : '');

// 계좌번호는 하이픈 없이 넣어도 찾는다
const isSameNumber = (a, b) => digitsOf(a) === digitsOf(b);
export const findRecipient = ({ bank, number }) =>
  recipients.find((item) => item.bank === bank && isSameNumber(item.number, number));

const accountError = ({ from, bank, number }) => {
  if (!digitsOf(number)) return '계좌번호를 입력해 주세요.';
  // 은행을 고르기 전에는 계좌를 찾을 수 없으므로 은행 오류만 알린다
  if (!bank) return undefined;
  const recipient = findRecipient({ bank, number });
  if (!recipient) return '계좌를 찾을 수 없습니다. 은행과 계좌번호를 확인해 주세요.';
  const account = accounts.find(({ id }) => id === from);
  if (account && recipient.number === account.number) {
    return '출금 계좌와 같은 계좌로는 보낼 수 없습니다.';
  }
  return undefined;
};

const amountError = ({ from, amount }) => {
  const value = toAmount(amount);
  if (!value) return '이체할 금액을 입력해 주세요.';
  if (value > limit) return `한 번에 ${formatNumber(limit)}원까지 보낼 수 있습니다.`;
  const account = accounts.find(({ id }) => id === from);
  if (account && value > account.balance) {
    return `출금 가능 금액 ${formatNumber(account.balance)}원보다 많습니다.`;
  }
  return undefined;
};

// 확인 창과 완료 화면이 함께 쓰는 이체 내용
export const summarize = ({ recipient, amount, from }) => [
  { label: '받는 분', value: recipient.name },
  { label: '받는 계좌', value: `${recipient.bank} ${recipient.number}` },
  { label: '이체 금액', value: `${formatNumber(amount)}원` },
  { label: '출금 계좌', value: from },
];

// 화면 순서와 같아야 첫 오류로 초점이 간다
export const fields = ['from', 'bank', 'number', 'amount'];

export const validate = (values) => ({
  from: values.from ? undefined : '출금 계좌를 선택해 주세요.',
  bank: values.bank ? undefined : '은행을 선택해 주세요.',
  number: accountError(values),
  amount: amountError(values),
});
