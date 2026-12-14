// 운영자가 제공한 도테라 공식 HTTPS 가입 주소만 입력합니다. 빈 값은 안내 준비 중입니다.
const AROMA_MEMBERSHIP_URL = 'https://shop.doterra.com/KR/ko_KR/create-account/select-products/?linkgen=1&enrollerid=18572108';

// 공개할 세트만 실제 자료로 작성합니다. order 오름차순, 동순위는 입력 순서입니다.
// { image: '로컬 이미지 경로', title: '세트명', description: '소개', memberPrice: 0,
//   url: '', order: 10, visible: false }
// memberPrice는 원 단위 양의 정수입니다. 비공개라도 이 파일 자체는 누구나 읽을 수 있습니다.
const AROMA_MEMBERSHIP_SETS = [];
