// 띄어쓰기와 대소문자가 달라도 찾는다
const normalize = (text) => text.replaceAll(/\s/g, '').toLowerCase();

export default function includesText(text, keyword) {
  return normalize(text).includes(normalize(keyword));
}
