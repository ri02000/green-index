const AROMA_MEMBERSHIP_URL = 'https://shop.doterra.com/KR/ko_KR/create-account/select-products/?linkgen=1&enrollerid=18572108';

// order 오름차순으로 표시합니다. visible이 true이고 공식 URL이 있는 항목만 공개합니다.
// images는 사이트 내 이미지 경로 배열, memberPrice는 구성 상품의 회원가 합계(원)입니다.
// 추가 등록 패킷 비용은 packetFee에 별도 기재합니다. 사진과 가격은 생략 가능합니다.
const AROMA_MEMBERSHIP_SETS = [
  { order:10, visible:true, title:'심플 솔루션 키트 (오일 입문)',
    description:'심플 솔루션 키트 + 코코넛 오일 115mL',
    images:['product-images/60224967.jpg','product-images/31641309.webp'],
    memberPrice:184000, packetFee:0, url:'https://doterra.me/231EeW' },
  { order:20, visible:true, title:'아로마터치 8종 (5ml + 코코넛 오일)',
    description:'오일 8종 각 5mL와 코코넛 오일 115mL',
    images:['product-images/60205876.png'],
    memberPrice:188000, packetFee:10000, url:'https://doterra.me/Tjx3NW' },
  { order:30, visible:true, title:'비염과 면역력 케어',
    description:'온가드 프로텍트 · 티트리 · 이지에어 각 15mL',
    images:['product-images/60227201.png','product-images/60209476.webp','product-images/60200212.webp'],
    memberPrice:126000, packetFee:10000, url:'https://doterra.me/nUKlfx' },
  { order:40, visible:true, title:'가정 상비용 패밀리 키트 + 코코넛 오일',
    description:'패밀리 에센셜 키트 + 코코넛 오일 115mL',
    images:['product-images/60205782.jpg','product-images/31641309.webp'],
    memberPrice:213000, packetFee:10000, url:'https://doterra.me/60EEXA' },
  { order:50, visible:true, title:'자유 선택 회원가입',
    description:'도테라 공식몰에서 원하는 제품을 직접 선택하세요.',
    url:AROMA_MEMBERSHIP_URL }
];
