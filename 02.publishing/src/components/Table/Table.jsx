import { useEffect, useRef, useState } from 'react';
import Icon from '../Icon/Icon.jsx';
import './Table.scss';

const sortIcons = { ascending: 'chevron-up', descending: 'chevron-down' };

// 데이터 표. 열은 columns, 내용은 rows(id 필수)로 받는다. 정렬은 부모가 rows 순서를 바꿔서 한다.
export default function Table({
  caption,
  summary,
  columns,
  rows,
  sort,
  onSort,
  className,
  ...rest
}) {
  const scrollRef = useRef(null);
  const [scrollable, setScrollable] = useState(false);

  // 표가 넘쳐 가로로 스크롤될 때만 초점을 받는다. 늘 받으면 필요 없는 Tab 이동이 생긴다
  useEffect(() => {
    const box = scrollRef.current;
    const observer = new ResizeObserver(() => setScrollable(box.scrollWidth > box.clientWidth));
    observer.observe(box);
    observer.observe(box.firstElementChild);
    return () => observer.disconnect();
  }, []);

  const handleSort = (key) =>
    onSort({
      key,
      direction: sort?.key === key && sort.direction === 'ascending' ? 'descending' : 'ascending',
    });

  const region = scrollable && { role: 'region', 'aria-label': `${caption} 표`, tabIndex: 0 };

  return (
    <div ref={scrollRef} className="table-scroll" {...region}>
      <table {...rest} className={['table', className].filter(Boolean).join(' ')}>
        <caption className="visually-hidden">
          {caption}. {summary}
        </caption>
        <colgroup>
          {columns.map(({ key, width, actions }) => (
            <col key={key} className={actions && 'table__col--actions'} style={{ width }} />
          ))}
        </colgroup>
        <thead>
          <tr className="table__row">
            {columns.map(({ key, label, align = 'left', sortable, actions }) => {
              const direction = sort?.key === key ? sort.direction : undefined;
              const classes = [
                'table__head',
                `table__head--${align}`,
                actions && 'table__head--actions',
              ];
              return (
                <th
                  key={key}
                  scope="col"
                  className={classes.filter(Boolean).join(' ')}
                  aria-sort={direction}
                >
                  {sortable ? (
                    <button type="button" className="table__sort" onClick={() => handleSort(key)}>
                      {label}
                      <Icon
                        name={sortIcons[direction] ?? 'sort'}
                        size="s"
                        className={['table__sort-icon', direction && 'table__sort-icon--active']
                          .filter(Boolean)
                          .join(' ')}
                      />
                    </button>
                  ) : (
                    label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="table__row">
              {columns.map(({ key, align = 'left', tone, rowHeader, wrap, actions, render }) => {
                const Cell = rowHeader ? 'th' : 'td';
                const content = render ? render(row) : row[key];
                const classes = [
                  'table__cell',
                  `table__cell--${align}`,
                  tone && `table__cell--${tone}`,
                  wrap && 'table__cell--wrap',
                  actions && 'table__cell--actions',
                ];
                return (
                  <Cell
                    key={key}
                    scope={rowHeader ? 'row' : undefined}
                    className={classes.filter(Boolean).join(' ')}
                  >
                    {actions ? <div className="table__actions">{content}</div> : content}
                  </Cell>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
