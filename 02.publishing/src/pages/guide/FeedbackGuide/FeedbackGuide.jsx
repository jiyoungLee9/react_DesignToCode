import { useState } from 'react';
import Badge from '../../../components/Badge/Badge.jsx';
import Button from '../../../components/Button/Button.jsx';
import Dialog from '../../../components/Dialog/Dialog.jsx';
import Notice from '../../../components/Notice/Notice.jsx';
import TableState from '../../../components/TableState/TableState.jsx';
import ComponentDoc from '../ComponentDoc/ComponentDoc.jsx';
import Example from '../Example/Example.jsx';
import GuidePage from '../GuidePage/GuidePage.jsx';
import './FeedbackGuide.scss';

const badges = [
  ['brand', '모바일'],
  ['neutral', '영업점'],
  ['danger', '오류'],
  ['success', '완료'],
  ['warning', '주의'],
  ['rise', '+5.00%'],
  ['fall', '-2.00%'],
];

const notices = [
  ['info', '알아두세요', '표시된 정보는 모두 가상 데이터입니다.'],
  ['neutral', '예금자보호', '이 서비스의 상품은 가상이며 실제 예금자보호 대상이 아닙니다.'],
  ['success', '이체 완료', '가상마트에 50,000원을 보냈습니다.'],
  ['warning', '이체 한도 확인', '오늘 남은 이체 한도가 100,000원입니다.'],
];

// 컴포넌트 예제: Badge·Notice·Dialog·TableState
export default function FeedbackGuide() {
  const [openType, setOpenType] = useState(null);
  const [result, setResult] = useState('');
  const [failed, setFailed] = useState(false);
  const [state, setState] = useState('empty');

  const close = () => setOpenType(null);
  const transfer = () => {
    setResult('이체를 확인했습니다.');
    close();
  };

  return (
    <GuidePage title="알림·상태 컴포넌트 예제">
      <ComponentDoc
        name="Badge"
        description="상태나 분류를 보여 주는 짧은 글자입니다."
        code={`<Badge tone="success">완료</Badge>
<Badge tone="rise" variant="outline">+5.00%</Badge>`}
        props={[
          ['children', '글자', '필수', '배지에 보이는 글자'],
          [
            'tone',
            'brand · neutral · danger · success · warning · rise · fall',
            'brand',
            '색. rise는 상승(빨강), fall은 하락(파랑)입니다.',
          ],
          [
            'variant',
            'subtle · outline · solid',
            'subtle',
            '모양. Figma의 Style 속성입니다. React의 style과 겹쳐 이름을 바꿨습니다.',
          ],
          ['그 밖', 'span 속성', '없음', 'id, className 등을 그대로 전달합니다.'],
        ]}
        notes={[
          '색만으로 뜻을 전하지 않습니다. 등락률에는 +나 -를, 상태에는 "완료" 같은 글자를 씁니다.',
          '누르는 요소가 아닙니다. 조건을 고르는 용도에는 Chip을 씁니다.',
          '줄바꿈되지 않으므로 짧게 씁니다.',
        ]}
      >
        {['subtle', 'outline', 'solid'].map((variant) => (
          <Example key={variant} title={variant}>
            {badges.map(([tone, label]) => (
              <Badge key={tone} tone={tone} variant={variant}>
                {label}
              </Badge>
            ))}
          </Example>
        ))}
      </ComponentDoc>

      <ComponentDoc
        name="Notice"
        description="안내, 유의사항, 처리 결과를 알리는 박스입니다."
        code={`<Notice title="알아두세요" items={['해지한 계좌는 목록에 표시되지 않습니다.']} />
{failed && <Notice tone="error" title="이체하지 못했습니다">잔액이 부족합니다.</Notice>}`}
        props={[
          ['tone', 'info · neutral · success · warning · error', 'info', '배경색과 아이콘'],
          ['title', '글자', '없음', '굵은 제목'],
          ['children', '글자·요소', '없음', '본문 문장'],
          [
            'items',
            '글자 배열',
            '없음',
            '본문이 여러 항목일 때. 목록(ul)이 됩니다. 같은 문구를 두 번 넣지 않습니다.',
          ],
          ['그 밖', 'div 속성', '없음', 'role, id 등을 그대로 전달합니다.'],
        ]}
        notes={[
          '아이콘은 스크린리더가 읽지 않습니다. 제목이나 본문만 읽어도 뜻을 알 수 있게 씁니다.',
          'error는 role="alert"라서 화면에 나타날 때 스크린리더가 바로 읽습니다. 필요한 때에만 렌더링합니다.',
          '처리 결과처럼 나중에 나타나는 success는 role="status"인 빈 영역을 미리 두고 그 안에 넣습니다. 화면에 늘 있는 안내에는 role을 주지 않습니다.',
        ]}
      >
        <div className="feedback-guide__stack">
          {notices.map(([tone, title, text]) => (
            <Notice key={tone} tone={tone} title={title}>
              {text}
            </Notice>
          ))}
          <Notice
            title="여러 항목"
            items={[
              '조회를 누르면 거래내역을 볼 수 있습니다.',
              '해지한 계좌는 목록에 표시되지 않습니다.',
            ]}
          />
          <Notice tone="neutral">제목 없이 본문만 쓸 수도 있습니다.</Notice>
        </div>
        <Example title="눌러 보기 (오류 알림)">
          <Button variant="secondary" size="m" onClick={() => setFailed(!failed)}>
            {failed ? '오류 지우기' : '오류 보기'}
          </Button>
        </Example>
        {failed && (
          <Notice tone="error" title="이체하지 못했습니다">
            잔액이 부족합니다. 금액을 확인해 주세요.
          </Notice>
        )}
      </ComponentDoc>

      <ComponentDoc
        name="Dialog"
        description="진행하기 전에 확인을 받거나 꼭 알려야 할 내용을 보여 주는 대화상자입니다."
        code={`<Button onClick={() => setOpen(true)}>이체</Button>
<Dialog open={open} title="이체하시겠어요?" details={[{ label: '받는 분', value: '김가상' }]}
  onConfirm={transfer} onClose={() => setOpen(false)}>
  이체 후에는 취소할 수 없습니다.
</Dialog>`}
        props={[
          ['open', 'true · false', '필수', '열림. 부모가 관리합니다.'],
          ['type', 'confirm · alert', 'confirm', '취소와 확인 · 확인만'],
          ['title', '글자', '필수', '제목이자 대화상자의 이름'],
          ['children', '글자·요소', '필수', '본문'],
          [
            'details',
            '{ label, value } 배열',
            '없음',
            '본문 아래에 보여 줄 목록. 받는 분과 금액처럼 대조할 값에 씁니다.',
          ],
          ['confirmLabel', '글자', '확인', '확인 버튼 글자'],
          ['cancelLabel', '글자', '취소', '취소 버튼 글자'],
          [
            'onConfirm',
            '함수',
            'onClose',
            '확인을 눌렀을 때. 자동으로 닫히지 않으므로 open을 false로 바꿉니다.',
          ],
          ['onClose', '함수', '필수', '취소, 닫기 버튼, Esc로 닫을 때'],
          ['그 밖', 'dialog 속성', '없음', 'id 등을 그대로 전달합니다.'],
        ]}
        notes={[
          '열리면 제목으로 초점이 가고, 닫으면 연 버튼으로 돌아갑니다.',
          '열려 있는 동안 뒤 화면은 누를 수도, 초점을 받을 수도, 스크롤할 수도 없습니다.',
          '바깥을 눌러도 닫히지 않습니다. 실수로 닫히는 것을 막기 위해서입니다.',
          '화면을 열자마자 띄우지 않습니다. 버튼을 눌렀을 때 엽니다.',
          '확인 버튼에는 "이체"처럼 하는 일을 짧게 적습니다. 두 버튼이 한 줄에 들어가지 않으면 위아래로 놓입니다.',
        ]}
      >
        <Example title="눌러 보기">
          <Button size="m" onClick={() => setOpenType('confirm')}>
            이체 확인 열기
          </Button>
          <Button variant="secondary" size="m" onClick={() => setOpenType('alert')}>
            알림 열기
          </Button>
          <span role="status">{result}</span>
        </Example>
        <Dialog
          open={openType === 'confirm'}
          title="이체하시겠어요?"
          confirmLabel="이체"
          details={[
            { label: '받는 분', value: '김가상' },
            { label: '이체 금액', value: '50,000원' },
          ]}
          onConfirm={transfer}
          onClose={close}
        >
          이체 후에는 취소할 수 없습니다.
        </Dialog>
        <Dialog
          open={openType === 'alert'}
          type="alert"
          title="이체 시간이 아닙니다"
          onClose={close}
        >
          이체는 오전 8시부터 오후 11시까지 할 수 있습니다.
        </Dialog>
      </ComponentDoc>

      <ComponentDoc
        name="TableState"
        description="표에 보여 줄 내용이 없거나, 불러오는 중이거나, 조회에 실패했을 때 표 대신 보여 줍니다."
        code={`<TableState state="loading" message="거래내역을 불러오고 있습니다." />`}
        props={[
          ['state', 'empty · loading · error', 'empty', '아이콘, 색, 기본 문구'],
          ['message', '글자', '상태별 기본 문구', '보여 줄 문구'],
          ['그 밖', 'div 속성', '없음', 'id 등을 그대로 전달합니다.'],
        ]}
        notes={[
          'empty와 loading은 role="status", error는 role="alert"입니다. 새로 렌더링하기보다 미리 두고 state만 바꾸면 더 확실하게 읽힙니다.',
          '처음부터 보이는 문구이거나 결과를 알리는 role="status"가 화면에 따로 있으면 role={undefined}로 알림을 끕니다.',
          '불러오는 동안 이전 표를 그대로 두면 그 표에만 aria-busy="true"를 줍니다. TableState는 그 밖에 둡니다. 안에 두면 문구가 읽히지 않을 수 있습니다.',
          '움직임 줄이기를 켠 사용자에게는 아이콘이 돌지 않습니다.',
        ]}
      >
        <Example title="상태 바꾸기">
          {['empty', 'loading', 'error'].map((name) => (
            <Button key={name} variant="secondary" size="m" onClick={() => setState(name)}>
              {name}
            </Button>
          ))}
        </Example>
        <TableState state={state} data-testid="table-state" />
      </ComponentDoc>
    </GuidePage>
  );
}
