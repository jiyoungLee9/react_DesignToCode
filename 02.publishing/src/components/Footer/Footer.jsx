import { Link } from 'react-router';
import IconButton from '../IconButton/IconButton.jsx';
import './Footer.scss';

// 화면 아래쪽 공통 영역. 강조할 링크(개인정보처리방침)에는 strong을 준다.
export default function Footer({ links, contact, hours, copyright, onTop, className, ...rest }) {
  return (
    <footer {...rest} className={['footer', className].filter(Boolean).join(' ')}>
      <div className="footer__inner">
        <div className="footer__info">
          <ul className="footer__links">
            {links.map(({ label, to, strong }) => (
              <li key={label}>
                <Link
                  to={to}
                  className={['footer__link', strong && 'footer__link--strong']
                    .filter(Boolean)
                    .join(' ')}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="footer__contact">
            <span>{contact}</span>
            <span className="footer__dot" aria-hidden="true">
              ·
            </span>
            <span>{hours}</span>
          </p>
          <p className="footer__copyright">{copyright}</p>
        </div>
        <IconButton
          icon="arrow-up"
          label="맨 위로"
          variant="outline"
          size="s"
          className="footer__top"
          onClick={onTop}
        />
      </div>
    </footer>
  );
}
