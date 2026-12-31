import { useParams } from 'react-router';
import { benefits } from '../../mock/search.js';
import NotFound from '../NotFound/NotFound.jsx';
import Preparing from '../Preparing/Preparing.jsx';

// 혜택 상세 화면은 범위 밖이라 이름만 보여 준다. 화면을 만들면 Preparing을 바꾼다.
export default function BenefitDetail() {
  const { id } = useParams();
  const benefit = benefits.find((item) => item.id === id);
  if (!benefit) return <NotFound />;
  return <Preparing title={benefit.title} />;
}
