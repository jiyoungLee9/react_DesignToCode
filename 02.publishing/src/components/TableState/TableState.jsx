import Icon from '../Icon/Icon.jsx';
import './TableState.scss';

const states = {
  empty: { icon: 'info', message: '조회 결과가 없습니다.' },
  loading: { icon: 'loader', message: '불러오고 있습니다.' },
  error: { icon: 'alert', message: '조회 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.' },
};

// 표 대신 보여 주는 상태. aria-busy 영역 안에 넣으면 문구가 읽히지 않을 수 있어 밖에 둔다.
export default function TableState({ state = 'empty', message, className, ...rest }) {
  const { icon, message: defaultMessage } = states[state];

  return (
    <div
      role={state === 'error' ? 'alert' : 'status'}
      {...rest}
      className={['table-state', `table-state--${state}`, className].filter(Boolean).join(' ')}
    >
      <Icon name={icon} size="xl" spin={state === 'loading'} />
      <p className={`table-state__message table-state__message--${state}`}>
        {message ?? defaultMessage}
      </p>
    </div>
  );
}
