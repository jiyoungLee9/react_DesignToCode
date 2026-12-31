import { useParams } from 'react-router';
import { products } from '../../mock/products.js';
import NotFound from '../NotFound/NotFound.jsx';
import Preparing from '../Preparing/Preparing.jsx';

// 상품 상세 화면은 범위 밖이라 상품명만 보여 준다. 화면을 만들면 Preparing을 바꾼다.
export default function ProductDetail() {
  const { id } = useParams();
  const product = products.find((item) => item.id === id);
  if (!product) return <NotFound />;
  return <Preparing title={product.title} backTo="/products" backLabel="상품 찾기로 이동" />;
}
