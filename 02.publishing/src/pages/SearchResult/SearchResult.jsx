import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import FaqItem from '../../components/FaqItem/FaqItem.jsx';
import ResultItem from '../../components/ResultItem/ResultItem.jsx';
import SearchField from '../../components/SearchField/SearchField.jsx';
import SuggestedKeywords from '../../components/SuggestedKeywords/SuggestedKeywords.jsx';
import TableState from '../../components/TableState/TableState.jsx';
import useNavigationClose from '../../hooks/useNavigationClose.js';
import usePageTitle from '../../hooks/usePageTitle.js';
import useSearchNavigate from '../../hooks/useSearchNavigate.js';
import PageHeader from '../../layouts/PageHeader/PageHeader.jsx';
import { faqs } from '../../mock/faqs.js';
import { products } from '../../mock/products.js';
import { benefits, menus, suggestedKeywords } from '../../mock/search.js';
import searchPath from '../../utils/searchPath.js';
import ResultSection from './ResultSection.jsx';
import { search } from './search.js';
import './SearchResult.scss';

const suggestions = suggestedKeywords.map((label) => ({ label, to: searchPath(label) }));

// 통합검색 결과. 검색어는 주소의 q에 있다 (/search?q=환전).
export default function SearchResult() {
  const searchNavigate = useSearchNavigate();
  const [params] = useSearchParams();
  const keyword = (params.get('q') ?? '').trim();
  const inputRef = useRef(null);
  const [text, setText] = useState(keyword);
  // 이동할 때마다 입력창을 검색어에 맞춘다. 고치다 만 글자가 다른 결과 위에 남지 않게 한다
  useNavigationClose(() => setText(keyword));
  usePageTitle(keyword ? `'${keyword}' 검색 결과` : '검색 결과');

  const result = search({ products, benefits, menus, faqs }, keyword);
  const total = Object.values(result).reduce((sum, items) => sum + items.length, 0);

  return (
    <div className="search-result">
      <PageHeader title="검색 결과" tools={false} />
      <form
        role="search"
        aria-label="통합검색"
        className="search-result__form"
        onSubmit={(event) => {
          event.preventDefault();
          // 검색어가 없으면 이동하지 않고 이어서 입력하게 한다
          if (text.trim()) searchNavigate(text);
          else inputRef.current.focus();
        }}
      >
        <SearchField
          ref={inputRef}
          name="q"
          label="검색어"
          placeholder="상품, 메뉴, 혜택 등을 검색해 보세요"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
      </form>
      <div className="search-result__body">
        <p role="status" className="search-result__summary">
          {keyword ? `'${keyword}' 검색 결과 총 ${total}건` : '검색어를 입력해 주세요.'}
        </p>
        <ResultSection title="상품" count={result.products.length}>
          {result.products.map(({ id, title, description }) => (
            <ResultItem key={id} title={title} description={description} to={`/products/${id}`} />
          ))}
        </ResultSection>
        <ResultSection title="혜택" count={result.benefits.length}>
          {result.benefits.map(({ id, title, description }) => (
            <ResultItem key={id} title={title} description={description} to={`/benefits/${id}`} />
          ))}
        </ResultSection>
        <ResultSection title="메뉴" count={result.menus.length}>
          {result.menus.map((menu) => (
            <ResultItem key={menu.to} {...menu} />
          ))}
        </ResultSection>
        <ResultSection title="자주 묻는 질문" count={result.faqs.length}>
          {result.faqs.map(({ id, question, answer }) => (
            <FaqItem key={`${keyword}-${id}`} question={question} answer={answer} />
          ))}
        </ResultSection>
        {/* 결과 수는 위의 status가 알리므로 여기서는 다시 알리지 않는다 */}
        {keyword && total === 0 && <TableState role={undefined} message="검색 결과가 없습니다." />}
        {total === 0 && <SuggestedKeywords items={suggestions} />}
      </div>
    </div>
  );
}
