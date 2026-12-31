// 통합검색 결과 화면의 주소
export default function searchPath(keyword) {
  return `/search?${new URLSearchParams({ q: keyword.trim() })}`;
}
