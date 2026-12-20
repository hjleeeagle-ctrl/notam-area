// NOTAM + Flight Area Visualizer 개인 설정 파일
// - NOTAM_AREA_VISUALIZER_v6.html 과 같은 폴더에 두면 자동으로 읽힙니다.
// - 이 파일에는 개인 API 키가 들어 있으니 HTML을 공유할 때 이 파일은 함께 보내지 마세요.
// - 화면(Weather Check 팝업)에서 키를 따로 입력하면 그 키가 우선 적용됩니다.
window.NOTAM_CONFIG = {
  // 실시간 기상 소스: 'checkwx' 또는 'avwx' (팝업에서 바꾸면 그 선택이 우선)
  wxProvider: 'checkwx',
  // CheckWX (https://www.checkwxapi.com) API 키 — 따옴표 안에 넣으세요
  checkwxKey: '150ae3770b924cc3a9d5a8b064f52ef5',
  // AVWX (https://account.avwx.rest) API 토큰 — 실시간 METAR/TAF 조회용
  avwxKey: '-y8POVn4orfKQzuqptGXe1zlRdD-KMVMklq9aSEx1As'
};
