import { useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import usePageTitle from '../../hooks/usePageTitle.js';
import PageHeader from '../../layouts/PageHeader/PageHeader.jsx';
import TransferForm from './TransferForm.jsx';
import TransferResult from './TransferResult.jsx';
import { accounts } from './transfer.js';
import './Transfer.scss';

// 주소의 계좌를 미리 고른다. 이체할 수 없는 계좌면 비워 두어 다른 계좌에서 보내지 않게 한다
const findFrom = (id) =>
  id === null ? accounts[0].id : (accounts.find((account) => account.id === id)?.id ?? '');

// 입력과 완료를 같은 주소에서 보여 준다. 이체 메뉴를 다시 눌러 key가 바뀌면 입력부터 시작한다.
export default function Transfer() {
  const { key } = useLocation();
  const [params] = useSearchParams();
  const initial = { key, round: 0, from: findFrom(params.get('from')), result: null };
  const [saved, setSaved] = useState(initial);
  const step = saved.key === key ? saved : initial;
  const title = step.result ? '이체 완료' : '이체';
  usePageTitle(title);

  // 주소가 그대로라 RootLayout이 초점을 옮기지 않으므로 여기서 옮긴다. 처음 열 때는 옮기지 않는다
  const viewId = `${step.key}-${step.round}`;
  const prevViewId = useRef(viewId);
  useEffect(() => {
    if (prevViewId.current === viewId) return;
    prevViewId.current = viewId;
    document.getElementById('main').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [viewId]);

  const move = (changes) => setSaved({ ...step, round: step.round + 1, ...changes });

  return (
    <div className="transfer">
      <PageHeader title={title} tools={false} />
      {step.result ? (
        <TransferResult {...step.result} onRestart={() => move({ result: null })} />
      ) : (
        <TransferForm
          key={viewId}
          initialFrom={step.from}
          onComplete={(result) => move({ from: result.account.id, result })}
        />
      )}
    </div>
  );
}
