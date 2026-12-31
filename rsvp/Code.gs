/**
 * 청첩장 RSVP → 구글 시트
 * 구글 시트에서 [확장 프로그램 > Apps Script]를 열고 이 내용을 통째로 붙여넣으세요.
 */
const SHEET = 'RSVP';
const HEAD = ['받은 시각', '하객', '참석 여부', '성함', '동행 인원', '총 인원'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    const name = String(d.name || '').trim().slice(0, 30);
    if (['신랑', '신부'].indexOf(d.side) < 0 || ['참석', '불참'].indexOf(d.attend) < 0 || !name) throw new Error('invalid');
    const yes = d.attend === '참석';
    const guests = yes ? Math.max(0, Math.min(10, Math.floor(Number(d.guests) || 0))) : 0;

    lock.waitLock(15000);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(SHEET);
    if (!sh) { sh = ss.insertSheet(SHEET); sh.appendRow(HEAD); sh.setFrozenRows(1); }
    // =, +, -, @ 로 시작하는 이름이 수식으로 실행되지 않게 글자로 저장
    const safe = /^[=+\-@]/.test(name) ? "'" + name : name;
    sh.appendRow([new Date(), d.side, d.attend, safe, guests, yes ? guests + 1 : 0]);
    SpreadsheetApp.flush();
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
