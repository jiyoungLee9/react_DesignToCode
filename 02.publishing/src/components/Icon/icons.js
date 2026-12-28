// 파일 이름이 아이콘 이름이다. Figma 아이콘이 바뀌면 assets/icons의 SVG만 교체한다.
const files = import.meta.glob('../../assets/icons/*.svg', {
  eager: true,
  query: '?raw',
  import: 'default',
});

// 바깥 <svg>는 Icon 컴포넌트가 그리므로 안쪽 도형만 쓴다
export const icons = Object.fromEntries(
  Object.entries(files).map(([path, svg]) => [
    path.split('/').pop().replace('.svg', ''),
    svg.replace(/^\s*<svg[^>]*>|<\/svg>\s*$/g, ''),
  ]),
);
