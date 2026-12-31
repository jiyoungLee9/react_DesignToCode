import { useState } from 'react';
import { flushSync } from 'react-dom';
import Button from '../../components/Button/Button.jsx';
import Dialog from '../../components/Dialog/Dialog.jsx';
import Notice from '../../components/Notice/Notice.jsx';
import Select from '../../components/Select/Select.jsx';
import TextField from '../../components/TextField/TextField.jsx';
import { asOf } from '../../mock/accounts.js';
import { banks, customer, limit, recipients } from '../../mock/transfer.js';
import { formatNumber } from '../../utils/format.js';
import {
  accounts,
  describeAccount,
  fields,
  findRecipient,
  formatAmount,
  summarize,
  toAmount,
  validate,
} from './transfer.js';
import './TransferForm.scss';

const additions = [
  { label: '+1만', value: 10000 },
  { label: '+10만', value: 100000 },
  { label: '+50만', value: 500000 },
];

const notes = [
  `한 번에 ${formatNumber(limit)}원까지 보낼 수 있습니다.`,
  '받는 분 이름은 이체하기를 누른 뒤 확인할 수 있습니다.',
  '가상 화면이라 실제로 이체되지 않으며 잔액과 거래내역은 바뀌지 않습니다.',
];

function Section({ title, children }) {
  return (
    <fieldset className="transfer-form__section">
      <legend className="transfer-form__legend">
        <h2 className="transfer-form__title">{title}</h2>
      </legend>
      {children}
    </fieldset>
  );
}

// 이체 입력과 확인 창. 확인 창에서 이체를 누르면 onComplete에 이체 내용을 넘긴다.
export default function TransferForm({ initialFrom, onComplete }) {
  const [values, setValues] = useState({
    from: initialFrom,
    bank: '',
    number: '',
    amount: '',
    toMemo: '',
    fromMemo: '',
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('');
  const [confirming, setConfirming] = useState(false);

  const account = accounts.find(({ id }) => id === values.from);
  const recipient = findRecipient(values);

  // 고친 칸과, 그 값으로 판단한 다른 칸의 오류를 지운다. 알림도 비워야 같은 문구를 다시 알릴 수 있다
  const update = (changes, related = []) => {
    setValues({ ...values, ...changes });
    const cleared = [...Object.keys(changes), ...related].map((field) => [field, undefined]);
    setErrors({ ...errors, ...Object.fromEntries(cleared) });
    setStatus('');
  };

  const fieldProps = (name, related) => ({
    name,
    value: values[name],
    errorMessage: errors[name],
    onChange: (event) => update({ [name]: event.target.value }, related),
  });

  const fillRecipient = ({ bank, number }) => {
    update({ bank, number });
    setStatus(`${bank} ${number}, 받는 계좌를 입력했습니다.`);
  };

  const changeAmount = (amount) => {
    update({ amount });
    setStatus(amount ? `이체 금액 ${amount}원` : '이체 금액을 지웠습니다.');
  };

  const submit = (event) => {
    event.preventDefault();
    const { elements } = event.currentTarget;
    const found = validate(values);
    // 오류 문구를 화면에 그린 뒤 초점을 옮겨야 스크린리더가 새 문구를 읽는다
    flushSync(() => {
      setErrors(found);
      setValues({ ...values, amount: formatAmount(values.amount) });
    });
    const first = fields.find((field) => found[field]);
    if (first) {
      elements[first].focus();
      return;
    }
    setConfirming(true);
  };

  const complete = () =>
    onComplete({
      account,
      recipient,
      amount: toAmount(values.amount),
      toMemo: values.toMemo.trim() || customer,
      fromMemo: values.fromMemo.trim() || recipient.name,
      transferredAt: asOf,
    });

  return (
    <>
      <form className="transfer-form" aria-label="이체 정보" noValidate onSubmit={submit}>
        <div className="transfer-form__fields">
          <Section title="출금 계좌">
            <Select
              label="계좌"
              placeholder="계좌를 선택하세요"
              options={accounts.map((item) => ({ value: item.id, label: describeAccount(item) }))}
              helperText={account && `출금 가능 금액 ${formatNumber(account.balance)}원`}
              required
              {...fieldProps('from', ['number', 'amount'])}
            />
          </Section>
          <Section title="받는 분">
            <fieldset>
              <legend className="transfer-form__label">최근 보낸 계좌</legend>
              <div className="transfer-form__buttons">
                {recipients
                  .filter(({ recent, number }) => recent && number !== account?.number)
                  .map((item) => (
                    <Button
                      key={item.number}
                      variant="secondary"
                      size="s"
                      onClick={() => fillRecipient(item)}
                    >
                      {item.label}
                    </Button>
                  ))}
              </div>
            </fieldset>
            <div className="transfer-form__row transfer-form__row--account">
              <Select
                label="은행"
                placeholder="은행 선택"
                options={banks.map((bank) => ({ value: bank, label: bank }))}
                required
                {...fieldProps('bank', ['number'])}
              />
              <TextField
                label="계좌번호"
                inputMode="numeric"
                autoComplete="off"
                maxLength={20}
                required
                {...fieldProps('number')}
              />
            </div>
          </Section>
          <Section title="이체 금액">
            <TextField
              label="금액(원)"
              inputMode="numeric"
              autoComplete="off"
              maxLength={13}
              helperText={`1회 한도 ${formatNumber(limit)}원`}
              required
              {...fieldProps('amount')}
              onChange={(event) => update({ amount: event.target.value.replace(/[^\d,]/g, '') })}
              // 입력하는 중에 쉼표를 넣으면 커서가 움직이므로 칸을 벗어날 때 넣는다
              onBlur={() => setValues({ ...values, amount: formatAmount(values.amount) })}
            />
            <fieldset className="transfer-form__buttons">
              <legend className="visually-hidden">금액 바꾸기</legend>
              {additions.map(({ label, value }) => (
                <Button
                  key={value}
                  variant="secondary"
                  size="s"
                  onClick={() => changeAmount(formatNumber(toAmount(values.amount) + value))}
                >
                  {label}
                  <span className="visually-hidden"> 원 더하기</span>
                </Button>
              ))}
              <Button variant="text" size="s" onClick={() => changeAmount('')}>
                <span className="visually-hidden">금액 </span>지우기
              </Button>
            </fieldset>
          </Section>
          <Section title="통장 표시">
            <div className="transfer-form__row">
              <TextField
                label="받는 분 통장 표시 (선택)"
                autoComplete="off"
                maxLength={10}
                helperText={`비워 두면 ${customer}로 표시됩니다.`}
                {...fieldProps('toMemo')}
              />
              <TextField
                label="내 통장 표시 (선택)"
                autoComplete="off"
                maxLength={10}
                helperText="비워 두면 받는 분 이름으로 표시됩니다."
                {...fieldProps('fromMemo')}
              />
            </div>
          </Section>
        </div>
        <Notice title="이체 전에 확인해 주세요" items={notes} className="transfer-form__notice" />
        <Button type="submit" className="transfer-form__submit">
          이체하기
        </Button>
        <p role="status" className="visually-hidden">
          {status}
        </p>
      </form>
      <Dialog
        open={confirming}
        title="이체하시겠어요?"
        confirmLabel="이체"
        details={
          confirming
            ? summarize({ recipient, amount: toAmount(values.amount), from: account.name })
            : undefined
        }
        onConfirm={complete}
        onClose={() => setConfirming(false)}
      >
        이체 후에는 취소할 수 없습니다.
      </Dialog>
    </>
  );
}
