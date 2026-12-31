import { useState } from 'react';
import FaqItem from '../../components/FaqItem/FaqItem.jsx';
import SearchFilter from '../../components/SearchFilter/SearchFilter.jsx';
import TableState from '../../components/TableState/TableState.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import PageHeader from '../../layouts/PageHeader/PageHeader.jsx';
import { callCenter } from '../../mock/bank.js';
import { faqs } from '../../mock/faqs.js';
import { categories, describe, initialConditions, search } from './search.js';
import './Support.scss';

export default function Support() {
  usePageTitle('고객지원');
  const [conditions, setConditions] = useState(initialConditions);
  const [searchCount, setSearchCount] = useState(0);

  const { category, keyword } = conditions;
  const result = search(faqs, conditions);

  const handleSearch = (next) => {
    setConditions(next);
    setSearchCount(searchCount + 1);
  };

  return (
    <div className="support">
      <PageHeader title="고객지원" tools={false} />
      <section aria-labelledby="support-center" className="support__center">
        <div className="support__info">
          <h2 id="support-center" className="support__center-title">
            고객센터
          </h2>
          <p className="support__hours">{callCenter.hours}</p>
        </div>
        {/* 가상 번호라 전화 걸기 링크로 만들지 않는다 */}
        <p className="support__phone">{callCenter.phone}</p>
      </section>
      <SearchFilter
        label="질문 검색"
        categories={categories}
        categoryLabel="질문 분류"
        category={category}
        fieldLabel="궁금한 내용"
        buttonLabel="질문 검색"
        placeholder="궁금한 내용을 입력하세요"
        onSearch={handleSearch}
      />
      <section aria-labelledby="support-faq" className="support__faq">
        <div className="support__bar">
          <h2 id="support-faq" className="support__faq-title">
            자주 묻는 질문
          </h2>
          <p className="support__count">총 {result.length}건</p>
        </div>
        <p role="status" className="visually-hidden">
          {searchCount > 0 && describe(conditions, result.length)}
        </p>
        <p className="support__condition print-only">
          분류 {category}
          {keyword && ` · 검색어 '${keyword}'`}
        </p>
        {result.length > 0 ? (
          // 조건을 바꾸면 key가 바뀌어 모두 접힌다
          <ul key={searchCount} className="support__list">
            {result.map(({ id, question, answer }) => (
              <FaqItem key={id} question={question} answer={answer} />
            ))}
          </ul>
        ) : (
          // 결과 수는 위의 status가 알리므로 여기서는 다시 알리지 않는다
          <TableState role={undefined} message="조건에 맞는 질문이 없습니다." />
        )}
      </section>
    </div>
  );
}
