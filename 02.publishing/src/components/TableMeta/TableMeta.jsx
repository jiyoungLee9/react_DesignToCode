import './TableMeta.scss';

// 표 위의 조회건수와 기준일시. 인쇄·파일저장 같은 버튼은 children으로 넣는다.
export default function TableMeta({ count, timestamp, className, children, ...rest }) {
  return (
    <div {...rest} className={['table-meta', className].filter(Boolean).join(' ')}>
      <p className="table-meta__count">{count}</p>
      {timestamp && <p className="table-meta__timestamp">{timestamp}</p>}
      {children && <div className="table-meta__tools">{children}</div>}
    </div>
  );
}
