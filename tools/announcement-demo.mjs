// Standalone teaching illustration. Controls only update this fragment's DOM.
export function announcementDemo() {
  const cover = letter => `
    <label class="ad-cover ad-${letter}">
      <input type="checkbox" id="ad-cover-${letter}" value="${letter}" name="ad-cover">
      <span class="ad-poster">
        <span class="ad-art" aria-hidden="true"></span>
        <span class="ad-name">方案 ${letter}</span>
        <strong>飞书卡片实操课</strong>
        <span class="ad-agenda">40 分钟分享 <span aria-hidden="true">/</span> 15 分钟讨论</span>
      </span>
    </label>`;

  return `
<style>
#announcement-demo {scroll-margin-top:16px;margin-top:34px;color:#172b42;font:16px/1.5 system-ui,sans-serif}
#announcement-demo *,#announcement-demo *::before,#announcement-demo *::after {box-sizing:border-box}
#announcement-demo h2 {margin:0 0 12px;font-size:clamp(21px,4vw,24px)}
#announcement-demo .ad-sheet {background:white;border:1px solid #dbe3ed;border-radius:14px;padding:clamp(14px,3vw,28px)}
#announcement-demo fieldset {min-width:0;border:none;padding:0;margin:0}
#announcement-demo legend {padding:0;font-size:17px;font-weight:650}
#announcement-demo .ad-grid {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px;margin-top:12px}
#announcement-demo label {margin:0;padding:0;display:flex;align-items:center;gap:10px;cursor:pointer}
#announcement-demo input {position:static;opacity:1;width:20px;height:20px;flex:none;accent-color:#2457ae;margin:0;cursor:pointer}
#announcement-demo .ad-cover {position:relative;isolation:isolate;container-type:inline-size}
#announcement-demo .ad-cover input {position:absolute;right:12px;top:12px;z-index:2;width:22px;height:22px;box-shadow:0 0 0 2px white;border-radius:3px}
#announcement-demo .ad-cover input:checked+.ad-poster {outline:3px solid #2457ae;outline-offset:2px}
#announcement-demo label:has(input:focus-visible) {outline:3px solid #df7417;outline-offset:6px}
#announcement-demo .ad-poster {overflow:hidden;position:relative;isolation:isolate;display:flex;flex-direction:column;justify-content:space-between;width:100%;min-height:164px;aspect-ratio:1.95;padding:5% 6%;border-radius:7px;line-height:1.2}
#announcement-demo .ad-name {letter-spacing:.08em;font-weight:600;font-size:14px}
#announcement-demo .ad-poster strong {font-size:clamp(21px,7.8cqw,33px);letter-spacing:-.04em}
#announcement-demo .ad-agenda {font-size:clamp(12px,3.65cqw,15px);font-weight:500}
#announcement-demo .ad-agenda span {opacity:.65;padding-inline:2px}
#announcement-demo .ad-A .ad-poster {background:#1839b5;color:#fff}
#announcement-demo .ad-B .ad-poster {background:#e1f4de;color:#143e34}
#announcement-demo .ad-B strong {font-family:"Songti SC","Noto Serif CJK SC",serif}
#announcement-demo .ad-art {position:absolute;z-index:-1;pointer-events:none}
#announcement-demo .ad-A .ad-art {width:30%;height:62%;top:37%;right:-4%;transform:rotate(-21deg);background:#c4edfe;border-radius:8% 8% 0 0;box-shadow:-3cqw 3cqw #76b5f9,-6cqw 6cqw #457bf1}
#announcement-demo .ad-A .ad-art::after {content:"";position:absolute;inset:17% 38% 43% 14%;background:#1839b5;clip-path:polygon(50% 0,60% 39%,100% 50%,60% 61%,50% 100%,40% 61%,0 50%,40% 39%)}
#announcement-demo .ad-B .ad-art {width:39%;aspect-ratio:1;bottom:-20%;right:-7%;border-radius:50%;background:repeating-conic-gradient(#11654a 0 7deg,transparent 7deg 15deg)}
#announcement-demo .ad-B .ad-art::after {content:"";position:absolute;inset:27%;border-radius:50%;background:#ff9c57}
#announcement-demo .ad-actions {display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:18px 0 6px}
#announcement-demo button {font:inherit;font-weight:600;font-size:15px;border:0;border-radius:7px;background:#2457ae;color:white;padding:0 16px;min-height:44px;cursor:pointer}
#announcement-demo button:disabled {background:#e4eaf2;color:#53667d;cursor:default}
#announcement-demo #ad-reset {background:transparent;color:#2457ae;padding-inline:9px}
#announcement-demo button:not(:disabled):hover {text-decoration:underline;text-underline-offset:4px}
#announcement-demo button:focus-visible {outline:3px solid #df7417;outline-offset:2px}
#announcement-demo #ad-count {margin-left:auto;font-size:14px;color:#50647d}
#announcement-demo output {display:block;font-size:15px;min-height:24px;color:#2457ae;font-weight:550}
#announcement-demo .ad-checks {margin-top:16px;border-top:1px solid #dbe3ed;padding-top:15px}
#announcement-demo .ad-items {display:flex;flex-wrap:wrap;gap:0 30px;margin-top:4px}
#announcement-demo .ad-items label {min-height:44px}
#announcement-demo .ad-items input:checked+span {text-decoration:line-through;color:#5c718b}
#announcement-demo small {display:block;margin-top:8px;color:#50647d;font-size:13px}
@media(max-width:640px) {
  #announcement-demo .ad-grid {grid-template-columns:1fr;gap:12px}
  #announcement-demo .ad-poster {min-height:114px;max-height:144px;aspect-ratio:2.4;padding:12px 5%}
  #announcement-demo .ad-name {font-size:13px}
  #announcement-demo .ad-actions {gap:4px}
  #announcement-demo button {padding-inline:11px;font-size:14px}
  #announcement-demo #ad-count {font-size:13px}
}
</style>
<div id="announcement-demo" role="region" aria-labelledby="ad-title">
  <h2 id="ad-title">哪张封面入围？</h2>
  <div class="ad-sheet">
    <fieldset>
      <legend>选出 1 或 2 张活动封面</legend>
      <div class="ad-grid">${cover('A')}${cover('B')}</div>
    </fieldset>
    <div class="ad-actions">
      <button id="ad-submit" type="button" disabled>提交入围名单</button>
      <button id="ad-reset" type="button">重选</button>
      <span id="ad-count"></span>
    </div>
    <output id="ad-result" for="ad-cover-A ad-cover-B" aria-live="polite"></output>
    <div class="ad-checks">
      <fieldset>
        <legend>发布前自查</legend>
        <div class="ad-items">
          <label><input id="ad-check-title" type="checkbox"><span>核对标题和日期</span></label>
          <label><input id="ad-check-link" type="checkbox"><span>检查报名链接</span></label>
        </div>
      </fieldset>
    </div>
    <small>离线示意。封面由本页绘制，未使用飞书图片。选择和勾选仅在本页显示，不发送消息，也不触发飞书回调。</small>
  </div>
</div>
<script>
(() => {
  const root = document.getElementById('announcement-demo');
  const covers = Array.from(root.querySelectorAll('[name="ad-cover"]'));
  const submit = root.querySelector('#ad-submit');
  const result = root.querySelector('#ad-result');
  const selected = () => covers.filter(control => control.checked);
  function update() {
    const count = selected().length;
    root.querySelector('#ad-count').textContent = '已选 ' + count + ' / 2';
    submit.disabled = count === 0;
    result.value = count ? '名单待确认，仅在本页展示。' : '点选封面后即可预览入围名单。';
  }
  covers.forEach(control => control.addEventListener('change', update));
  root.querySelector('#ad-reset').addEventListener('click', () => {
    covers.forEach(control => { control.checked = false; });
    update();
  });
  submit.addEventListener('click', () => {
    const names = selected().map(control => '方案 ' + control.value);
    if (names.length) result.value = '本地入围名单 · ' + names.join('、');
  });
  update();
})();
</script>`;
}
