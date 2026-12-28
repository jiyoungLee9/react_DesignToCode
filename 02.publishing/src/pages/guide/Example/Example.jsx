import { Children } from 'react';
import './Example.scss';

// 예제 한 묶음. 자식을 한 줄로 늘어놓고 좁으면 줄바꿈한다.
export default function Example({ title, children }) {
  return (
    <div className="example">
      <h4 className="example__title">{title}</h4>
      <ul className="example__row">
        {Children.map(children, (child) => (
          <li className="example__item">{child}</li>
        ))}
      </ul>
    </div>
  );
}
