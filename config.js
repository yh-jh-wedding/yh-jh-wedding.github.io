/* ───────────────────────────────────────────────
   청첩장 설정 파일 — 여기만 고치면 됩니다.
   ─────────────────────────────────────────────── */
window.WEDDING = {
  // 배포 주소. 예: 'https://아이디.github.io/저장소이름/'  (비워두면 현재 주소를 사용)
  siteUrl: 'https://yh-jh-wedding.github.io/',

  // 구글 시트 연동 주소 (README.md 의 "RSVP 연결하기" 참고). 비어 있으면 저장되지 않습니다.
  rsvpUrl: 'https://script.google.com/macros/s/AKfycbxBCzRhFf9gqtYqvM91j3UVJyujQvEWxLs2i6MBJy8PuuL2qiwAlR_u6pYIDXNWj9SV/exec',

  // 네이버 지도 Client ID. 넣으면 오시는 길에 네이버 지도가 나옵니다. (README.md 참고)
  naverMapKey: 'uy5k4q4ygu',

  // 카카오 JavaScript 키 (선택). 넣으면 사진과 버튼이 있는 카카오톡 카드로 공유됩니다.
  // 비워두면 휴대폰 기본 공유창이 열립니다.
  kakaoJsKey: '78a54753871b999d22a8d9832d7bd60b',

  // p5 신랑 손글씨 문구. 줄바꿈은 \n. 비어 있으면 화면에 나오지 않습니다.
  groomMessage: '',

  // 마음 전하실 곳. 은행과 계좌번호를 채우면 복사 버튼이 켜집니다.
  accounts: {
    groom: [
      { role: '신랑',        name: '김윤호', bank: '', number: '' },
      { role: '신랑 아버지', name: '김석진', bank: '', number: '' },
      { role: '신랑 어머니', name: '서보경', bank: '', number: '' }
    ],
    bride: [
      { role: '신부',        name: '신재현', bank: '', number: '' },
      { role: '신부 아버지', name: '신승훈', bank: '', number: '' },
      { role: '신부 어머니', name: '여은영', bank: '', number: '' }
    ]
  }
};
