import { useId } from 'react';
import './ComponentDoc.scss';

// 컴포넌트 설명의 공통 형식: 설명 → 예제(children) → 사용 코드 → props → 주의점
export default function ComponentDoc({ name, description, code, props, notes, children }) {
  const id = useId();

  return (
    <section className="component-doc" aria-labelledby={id}>
      <h2 id={id} className="component-doc__title">
        {name}
      </h2>
      <p>{description}</p>

      <h3 className="component-doc__heading">예제</h3>
      {children}

      <h3 className="component-doc__heading">사용 코드</h3>
      <pre className="component-doc__code">
        <code>{code}</code>
      </pre>

      <h3 className="component-doc__heading">props</h3>
      <p className="component-doc__hint">표가 화면보다 넓으면 옆으로 밀어서 볼 수 있습니다.</p>
      {/* 좁은 화면에서는 표만 가로로 스크롤한다. 키보드로도 스크롤되도록 초점을 받는다 */}
      <div
        className="component-doc__scroll"
        role="region"
        aria-label={`${name} props 표`}
        tabIndex={0}
      >
        <table className="component-doc__table">
          <caption className="visually-hidden">
            {name} props. 이름마다 쓸 수 있는 값, 기본값, 설명을 적었습니다.
          </caption>
          <thead>
            <tr>
              <th scope="col" className="component-doc__cell component-doc__cell--head">
                이름
              </th>
              <th scope="col" className="component-doc__cell component-doc__cell--head">
                값
              </th>
              <th scope="col" className="component-doc__cell component-doc__cell--head">
                기본값
              </th>
              <th scope="col" className="component-doc__cell component-doc__cell--head">
                설명
              </th>
            </tr>
          </thead>
          <tbody>
            {props.map(([prop, values, defaultValue, text]) => (
              <tr key={prop}>
                <th scope="row" className="component-doc__cell">
                  {prop}
                </th>
                <td className="component-doc__cell">{values}</td>
                <td className="component-doc__cell">{defaultValue}</td>
                <td className="component-doc__cell">{text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="component-doc__heading">접근성·주의점</h3>
      <ul className="component-doc__notes">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </section>
  );
}
