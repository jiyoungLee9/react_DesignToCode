import { formatRate } from '../../utils/format.js';
import Badge from '../Badge/Badge.jsx';
import Button from '../Button/Button.jsx';
import IconButton from '../IconButton/IconButton.jsx';
import './ProductCard.scss';

// 상품 카드(li). 상세보기 링크의 클릭 영역이 카드 전체이고, 관심 버튼은 따로 눌린다.
export default function ProductCard({
  title,
  description,
  channels = [],
  maxRate,
  minRate,
  term,
  to,
  favorite = false,
  onFavoriteChange,
  headingLevel = 3,
  className,
  ...rest
}) {
  const Heading = `h${headingLevel}`;

  return (
    <li {...rest} className={['product-card', className].filter(Boolean).join(' ')}>
      <div className="product-card__top">
        <ul className="product-card__channels">
          {channels.map(({ label, tone }) => (
            <li key={label}>
              <Badge tone={tone} variant="outline">
                {label}
              </Badge>
            </li>
          ))}
        </ul>
        <IconButton
          icon="heart"
          label={`${title} 관심 상품`}
          variant="outline"
          pressed={favorite}
          className="product-card__favorite"
          onClick={() => onFavoriteChange?.(!favorite)}
        />
      </div>
      <div className="product-card__info">
        <Heading className="product-card__title">{title}</Heading>
        <p className="product-card__description">{description}</p>
      </div>
      <dl className="product-card__rate">
        <div className="product-card__max">
          <dt className="product-card__max-label">최고 연</dt>
          <dd className="product-card__max-value">{formatRate(maxRate)}</dd>
        </div>
        <div className="product-card__min">
          <dt>최저 연</dt>
          <dd>
            {formatRate(minRate)} · {term}
          </dd>
        </div>
      </dl>
      <Button variant="secondary" size="m" to={to} className="product-card__link">
        <span className="visually-hidden">{title} </span>상세보기
      </Button>
    </li>
  );
}
