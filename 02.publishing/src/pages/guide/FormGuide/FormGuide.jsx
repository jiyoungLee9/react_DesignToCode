import { useState } from 'react';
import { flushSync } from 'react-dom';
import Button from '../../../components/Button/Button.jsx';
import DateField from '../../../components/DateField/DateField.jsx';
import SearchField from '../../../components/SearchField/SearchField.jsx';
import SearchFilter from '../../../components/SearchFilter/SearchFilter.jsx';
import Select from '../../../components/Select/Select.jsx';
import TextField from '../../../components/TextField/TextField.jsx';
import ComponentDoc from '../ComponentDoc/ComponentDoc.jsx';
import GuidePage from '../GuidePage/GuidePage.jsx';
import './FormGuide.scss';

const accounts = [
  { value: '000101', label: '000-00-000101 [데모 생활비 통장]' },
  { value: '000102', label: '000-00-000102 [데모 모임 통장]' },
  { value: '000202', label: '000-00-000202 [데모 목표 모으기 적금]' },
  { value: '000303', label: '000-00-000303 [해지된 계좌]', disabled: true },
];
const commonProps = [
  ['label', '글자', '필수', '입력창의 이름. 없으면 오류가 납니다.'],
  ['hideLabel', 'true · false', 'false', '레이블을 화면에서만 숨깁니다. 스크린리더는 읽습니다.'],
  ['helperText', '글자', '없음', '입력창 아래 도움말'],
  ['errorMessage', '글자', '없음', '주면 오류 상태가 되고 도움말 대신 보입니다.'],
];
const commonNotes = [
  '화면에 레이블이 없는 디자인이어도 label을 주고 hideLabel을 씁니다.',
  '제출할 때 오류가 있으면 오류 문구를 화면에 그린 뒤(flushSync) 첫 오류 입력창으로 초점을 옮기고, 입력한 값은 지우지 않습니다.',
];

// 컴포넌트 예제: TextField·Select·DateField·SearchField·SearchFilter
export default function FormGuide() {
  const [userId, setUserId] = useState('');
  const [error, setError] = useState('');
  const [keyword, setKeyword] = useState('');

  const checkUserId = (event) => {
    event.preventDefault();
    const valid = /^[a-z0-9_]{6,12}$/.test(userId);
    // 오류 문구를 화면에 그린 뒤 초점을 옮겨야 스크린리더가 새 문구를 읽는다
    flushSync(() => setError(valid ? '' : '아이디는 영문 소문자·숫자·밑줄 6~12자로 입력해 주세요'));
    if (!valid) event.currentTarget.elements.userId.focus();
  };

  const [condition, setCondition] = useState({ category: '전체', keyword: '' });

  const search = (event) => {
    event.preventDefault();
    setKeyword(event.currentTarget.elements.keyword.value);
  };

  return (
    <GuidePage title="입력 컴포넌트 예제">
      <ComponentDoc
        name="TextField"
        description="한 줄 글자 입력창입니다. 폭은 감싸는 요소를 채웁니다."
        code={`<TextField
  label="아이디"
  placeholder="아이디를 입력해 주세요"
  value={userId}
  onChange={(event) => setUserId(event.target.value)}
  errorMessage={error}
/>`}
        props={[
          ...commonProps,
          [
            'type',
            'text · password · email · tel 등',
            'text',
            'input의 종류. 날짜는 DateField를 씁니다.',
          ],
          ['trailingIcon', '아이콘 이름', '없음', '오른쪽 장식 아이콘. 누르는 버튼이 아닙니다.'],
          ['그 밖', 'input 속성', '없음', 'value, onChange, readOnly, disabled 등을 전달합니다.'],
        ]}
        notes={[
          ...commonNotes,
          '필수 항목은 required와 함께 label에 "(필수)"를 적습니다. 필수가 더 많은 화면은 선택 항목에만 "(선택)"을 적어도 됩니다.',
          'trailingIcon에는 달력·돋보기·화살표처럼 누르면 동작할 것 같은 아이콘을 쓰지 않습니다.',
        ]}
      >
        <div className="form-guide__grid">
          <TextField label="기본" placeholder="아이디를 입력해 주세요" />
          <TextField label="입력됨" defaultValue="demo_user01" />
          <TextField label="도움말" helperText="영문 소문자·숫자 6~12자" />
          <TextField
            label="오류"
            defaultValue="demo_user01"
            errorMessage="아이디를 다시 확인해 주세요"
          />
          <TextField label="읽기 전용" defaultValue="demo_user01" readOnly />
          <TextField label="비활성" placeholder="아이디를 입력해 주세요" disabled />
          <TextField
            label="비밀번호"
            type="password"
            autoComplete="current-password"
            placeholder="비밀번호를 입력해 주세요"
            trailingIcon="lock"
          />
          <TextField label="숨긴 레이블" hideLabel placeholder="보이는 레이블이 없는 입력창" />
        </div>
        <form className="form-guide__form" onSubmit={checkUserId} noValidate>
          <TextField
            label="오류 확인해 보기"
            name="userId"
            placeholder="아이디를 입력해 주세요"
            helperText="영문 소문자·숫자·밑줄 6~12자"
            value={userId}
            onChange={(event) => setUserId(event.target.value)}
            errorMessage={error}
          />
          <Button type="submit" size="m" variant="secondary" className="form-guide__submit">
            확인
          </Button>
        </form>
      </ComponentDoc>

      <ComponentDoc
        name="Select"
        description="여러 값 중 하나를 고르는 선택 상자입니다. 브라우저 기본 select를 씁니다."
        code={`<Select
  label="조회계좌번호"
  placeholder="계좌를 선택해 주세요"
  options={[{ value: '000101', label: '000-00-000101 [데모 생활비 통장]' }]}
  value={account}
  onChange={(event) => setAccount(event.target.value)}
/>`}
        props={[
          ...commonProps,
          ['options', '{ value, label, disabled } 배열', '필수', '목록 항목'],
          ['placeholder', '글자', '없음', '고르기 전 안내 문구. 처음 값을 빈 글자로 둡니다.'],
          ['그 밖', 'select 속성', '없음', 'value, onChange, disabled 등을 전달합니다.'],
        ]}
        notes={[
          ...commonNotes,
          '펼친 목록의 모양은 지원하는 브라우저에서만 디자인대로 보입니다. 나머지는 브라우저 기본 목록이 열리고 기능은 같습니다.',
          '값을 고르는 것만으로 다른 화면으로 이동하지 않습니다.',
        ]}
      >
        <div className="form-guide__grid">
          <Select
            label="기본"
            placeholder="계좌를 선택해 주세요"
            options={accounts}
            defaultValue=""
          />
          <Select label="선택됨" options={accounts} defaultValue="000102" />
          <Select
            label="오류"
            placeholder="계좌를 선택해 주세요"
            options={accounts}
            defaultValue=""
            errorMessage="계좌를 선택해 주세요"
          />
          <Select
            label="비활성"
            placeholder="계좌를 선택해 주세요"
            options={accounts}
            defaultValue=""
            disabled
          />
        </div>
      </ComponentDoc>

      <ComponentDoc
        name="DateField"
        description="날짜 하나를 입력하거나 달력에서 고릅니다. 브라우저 기본 날짜 입력을 씁니다."
        code={`<DateField
  label="시작일"
  max="2027-03-15"
  value={start}
  onChange={(event) => setStart(event.target.value)}
/>`}
        props={[
          ...commonProps,
          ['value', '2027-03-15 형식 글자', '없음', '비어 있거나 잘못된 날짜면 빈 글자입니다.'],
          ['min, max', '2027-03-15 형식 글자', '없음', '달력에서 고를 수 있는 범위'],
          ['그 밖', 'input 속성', '없음', 'name, onChange, disabled 등을 전달합니다.'],
        ]}
        notes={[
          ...commonNotes,
          '날짜 표기와 달력 모양은 브라우저마다 다릅니다. 폭은 144px 이상으로 둡니다.',
          'min·max 밖의 날짜도 키보드로는 입력할 수 있으므로 제출할 때 확인합니다.',
          '달력 버튼의 모양을 바꿀 수 없는 브라우저에서는 브라우저의 아이콘이 보입니다.',
        ]}
      >
        <div className="form-guide__grid">
          <DateField label="날짜" defaultValue="2027-03-15" />
          <DateField label="날짜 오류" defaultValue="" errorMessage="날짜를 입력해 주세요" />
          <DateField label="날짜 비활성" defaultValue="2027-03-15" disabled />
        </div>
      </ComponentDoc>

      <ComponentDoc
        name="SearchField"
        description="돋보기 버튼이 있는 검색창입니다."
        code={`<form role="search" onSubmit={search}>
  <SearchField label="상품명 검색" name="keyword" placeholder="상품명을 입력하세요" />
</form>`}
        props={[
          ['label', '글자', '필수', '입력창의 이름. 화면에는 보이지 않습니다.'],
          ['buttonLabel', '글자', '검색', '돋보기 버튼의 이름'],
          ['그 밖', 'input 속성', '없음', 'name, value, onChange, placeholder 등을 전달합니다.'],
        ]}
        notes={[
          'role="search"를 준 form으로 감쌉니다. Enter와 돋보기 버튼이 모두 form의 onSubmit을 실행합니다.',
          '입력하는 동안 화면을 이동하지 않습니다.',
        ]}
      >
        <form role="search" className="form-guide__search" onSubmit={search}>
          <SearchField label="상품명 검색" name="keyword" placeholder="상품명을 입력하세요" />
          <p role="status">{keyword ? `"${keyword}" 검색함` : '아직 검색하지 않음'}</p>
        </form>
      </ComponentDoc>

      <ComponentDoc
        name="SearchFilter"
        description="분류 칩과 검색창을 묶은 조건 영역입니다. 상품 찾기와 고객지원에서 씁니다."
        code={`<SearchFilter label="상품 검색" categories={['전체', '예금', '적금']} categoryLabel="상품 분류"
  category={category} fieldLabel="상품명" buttonLabel="상품 검색" placeholder="상품명을 입력하세요"
  onSearch={({ category, keyword }) => search(category, keyword)} />`}
        props={[
          ['label', '글자', '필수', '조건 영역(form)의 이름'],
          ['categories', '글자 배열', '필수', '분류 이름'],
          ['categoryLabel', '글자', '필수', '분류 칩 묶음의 이름'],
          ['category', '글자', '필수', '고른 분류. 부모가 관리합니다.'],
          ['fieldLabel', '글자', '필수', '검색창의 이름. 화면에는 보이지 않습니다.'],
          ['buttonLabel', '글자', '필수', '돋보기 버튼의 이름'],
          ['placeholder', '글자', '없음', '검색창의 안내 글자'],
          [
            'onSearch',
            '함수',
            '필수',
            '분류를 누르거나 검색하면 { category, keyword }를 받습니다.',
          ],
          ['그 밖', 'form 속성', '없음', 'id 등을 그대로 전달합니다.'],
        ]}
        notes={[
          '분류를 누르면 입력해 둔 검색어도 함께 넘깁니다. 입력하는 동안에는 넘기지 않습니다.',
          '767px 이하에서는 분류가 검색창 아래로 가고, 한 줄에 다 들어가지 않으면 가로로 스크롤됩니다.',
          '결과 건수는 화면에서 role="status"로 알립니다.',
        ]}
      >
        <SearchFilter
          label="상품 검색 예제"
          categories={['전체', '예금', '적금']}
          categoryLabel="상품 분류 예제"
          category={condition.category}
          fieldLabel="상품명"
          buttonLabel="상품 검색"
          placeholder="상품명을 입력하세요"
          onSearch={setCondition}
        />
        <p role="status">
          분류 {condition.category}, 검색어 {condition.keyword || '없음'}
        </p>
      </ComponentDoc>
    </GuidePage>
  );
}
