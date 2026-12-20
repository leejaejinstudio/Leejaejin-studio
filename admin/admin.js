/* 관리자 화면 보강: 한국어 미리보기, 도움말 시트, 로그인 안내.  (UX Woody: 이름으로 설계, 상태 빠짐없이, 다음 행동 하나) */
(function () {
  'use strict';
  var h = window.h;
  var CMS = window.CMS;

  /* ---------- 미리보기 (오른쪽 화면): 실제 사이트와 같은 모양으로 ---------- */
  if (CMS && h) {
    CMS.registerPreviewStyle('../css/style.css');
    CMS.registerPreviewStyle('preview.css');

    var url = function (entry, p, getAsset) {
      if (!p) return '';
      var a = getAsset && getAsset(p);
      return a ? a.toString() : p;
    };
    var asList = function (v) {
      if (!v) return [];
      if (v.toJS) v = v.toJS();
      return Array.isArray(v) ? v : [v];
    };

    var WorksPreview = function (props) {
      var e = props.entry, g = props.getAsset;
      var d = e.get('data').toJS();
      var projects = d.projects || [];
      return h('div', { className: 'pv' },
        h('div', { className: 'pv-head' }, h('p', { className: 'pv-eyebrow' }, d.en || ''), h('h2', { className: 'pv-title' }, d.ko || ''), h('p', { className: 'pv-text' }, d.intro || '')),
        projects.length === 0
          ? h('p', { className: 'pv-empty' }, '아직 브랜드가 없어요. 왼쪽 아래 「+ 브랜드 추가」를 눌러 보세요.')
          : projects.map(function (p, i) {
              var photos = asList(p.photos);
              var cols = /^[234]$/.test(String(p.columns)) ? String(p.columns) : null;
              return h('section', { className: 'pv-project', key: i },
                h('h3', { className: 'pv-pname' }, p.name || '(이름 없음)', p.desc ? h('small', null, ' ' + p.desc) : null, h('span', { className: 'pv-count' }, photos.length + '장')),
                photos.length === 0
                  ? h('p', { className: 'pv-empty' }, '사진을 올려 주세요.')
                  : h('div', { className: 'pv-masonry' + (cols ? ' cols-' + cols : '') }, photos.map(function (src, k) {
                      return h('img', { key: k, src: url(e, src, g), alt: '' });
                    })));
            }));
    };
    CMS.registerPreviewTemplate('fashion', WorksPreview);
    CMS.registerPreviewTemplate('beauty', WorksPreview);
    CMS.registerPreviewTemplate('commercial', WorksPreview);
    CMS.registerPreviewTemplate('jewellery', WorksPreview);

    CMS.registerPreviewTemplate('notes', function (props) {
      var d = props.entry.get('data').toJS(), g = props.getAsset;
      return h('div', { className: 'pv' }, (d.notes || []).map(function (n, i) {
        return h('article', { className: 'pv-note', key: i },
          n.cover ? h('img', { src: url(null, n.cover, g), alt: '' }) : h('div', { className: 'pv-ph' }, '대표 사진'),
          h('time', null, n.date || ''), h('h3', null, n.title || '(제목 없음)'), h('p', null, n.excerpt || ''));
      }));
    });
  }


  /* ---------- 사진 여러 장 칸 (전용 위젯 "photos") ----------
     · 「사진 추가」 한 번에 여러 장 선택 → 올리기 → 목록에 붙음
     · 사진마다 ◀ ▶ (순서), ✕ (빼기).  끌어서 옮기기도 됩니다.
     상태: 비어 있음 / 올리는 중(진행 표시) / 오류(칸 아래 빨간 글) / 완료 */
  if (CMS && h && window.createClass) {
    var asArr = function (v) { if (!v) return []; if (v.toJS) v = v.toJS(); return (Array.isArray(v) ? v : [v]).filter(Boolean); };
    var PhotosControl = window.createClass({
      getInitialState: function () { return { busy: 0, total: 0, err: '', drag: -1, over: false }; },
      set: function (arr) { this.props.onChange(arr.length ? arr : null); },
      move: function (i, d) { var a = asArr(this.props.value).slice(), j = i + d; if (j < 0 || j >= a.length) return; var t = a[i]; a[i] = a[j]; a[j] = t; this.set(a); },
      remove: function (i) { var a = asArr(this.props.value).slice(); a.splice(i, 1); this.set(a); },
      thumb: function (src) { var g = this.props.getAsset; var a = g && g(src, this.props.field); return a ? a.toString() : src; },
      upload: async function (fileList) {
        var files = Array.prototype.slice.call(fileList || []).filter(function (f) { return /^image\//.test(f.type); });
        if (!files.length) { this.setState({ err: '사진 파일(JPG, PNG)만 올릴 수 있어요.' }); return; }
        this.setState({ busy: files.length, total: files.length, err: '' });
        var failed = 0;
        for (var k = 0; k < files.length; k++) {
          try {
            var asset = await this.props.onPersistMedia(files[k]);
            var path = asset && (asset.path || (asset.get && asset.get('path')));
            if (!path) path = '/assets/uploads/' + files[k].name;
            var cur = asArr(this.latest()).slice(); cur.push(path); this.set(cur);
          } catch (e) { failed++; }
          this.setState({ busy: files.length - k - 1 });
        }
        this.setState({ err: failed ? failed + '장은 올리지 못했어요. 다시 시도해 주세요.' : '' });
      },
      latest: function () { return this.props.value; },
      render: function () {
        var self = this, list = asArr(this.props.value), st = this.state, busy = st.busy > 0;
        var input = h('input', { type: 'file', accept: 'image/*', multiple: true, style: { display: 'none' }, ref: function (el) { self.fi = el; },
          onChange: function (e) { self.upload(e.target.files); e.target.value = ''; } });
        var drop = h('div', { className: 'ph-drop' + (st.over ? ' is-over' : '') + (busy ? ' is-busy' : ''),
          onDragOver: function (e) { if (st.drag < 0) { e.preventDefault(); self.setState({ over: true }); } },
          onDragLeave: function () { self.setState({ over: false }); },
          onDrop: function (e) { if (st.drag < 0) { e.preventDefault(); self.setState({ over: false }); self.upload(e.dataTransfer.files); } } },
          list.length === 0 && !busy ? h('p', { className: 'ph-empty' }, '아직 사진이 없어요. 아래 버튼을 눌러 사진을 골라 주세요.') : null,
          h('ul', { className: 'ph-grid' }, list.map(function (src, i) {
            return h('li', { key: src + i, className: 'ph-item' + (st.drag === i ? ' is-drag' : ''), draggable: true,
              onDragStart: function (e) { e.dataTransfer.setData('text/plain', String(i)); self.setState({ drag: i }); },
              onDragEnd: function () { self.setState({ drag: -1 }); },
              onDragOver: function (e) { if (st.drag >= 0) e.preventDefault(); },
              onDrop: function (e) { if (st.drag < 0) return; e.preventDefault(); e.stopPropagation(); var a = list.slice(), it = a.splice(st.drag, 1)[0]; a.splice(i, 0, it); self.setState({ drag: -1 }); self.set(a); } },
              h('img', { src: self.thumb(src), alt: '', draggable: false }),
              h('span', { className: 'ph-no' }, String(i + 1)),
              h('div', { className: 'ph-tools' },
                h('button', { type: 'button', disabled: i === 0, 'aria-label': (i + 1) + '번 사진 앞으로', title: '앞으로', onClick: function () { self.move(i, -1); } }, '◀'),
                h('button', { type: 'button', disabled: i === list.length - 1, 'aria-label': (i + 1) + '번 사진 뒤로', title: '뒤로', onClick: function () { self.move(i, 1); } }, '▶'),
                h('button', { type: 'button', className: 'ph-del', 'aria-label': (i + 1) + '번 사진 빼기', title: '이 사진 빼기', onClick: function () { self.remove(i); } }, '✕')));
          }).concat(busy ? Array.apply(null, Array(st.busy)).map(function (_, k) { return h('li', { key: 'b' + k, className: 'ph-item ph-skel', 'aria-hidden': true }); }) : [])),
          busy ? h('p', { className: 'ph-progress', role: 'status' }, '사진을 올리는 중이에요… (' + (st.total - st.busy) + ' / ' + st.total + ')') : null,
          h('button', { type: 'button', className: 'ph-add', disabled: busy, onClick: function () { self.fi && self.fi.click(); } }, list.length ? '＋ 사진 더 추가' : '＋ 사진 추가'),
          h('span', { className: 'ph-hint' }, '여러 장을 한꺼번에 고를 수 있고, 사진을 이 칸으로 끌어다 놓아도 돼요.'),
          list.length > 1 ? h('span', { className: 'ph-hint' }, '순서는 ◀ ▶ 버튼이나 끌어서 바꿔요.') : null,
          st.err ? h('p', { className: 'ph-err', role: 'alert' }, st.err) : null,
          input);
        return h('div', { className: this.props.classNameWrapper }, drop);
      }
    });
    var PhotosPreview = function (props) { return h('div', null, asArr(props.value).length + '장'); };
    CMS.registerWidget('photos', PhotosControl, PhotosPreview);
  }

  /* ---------- 도움말 시트 (FAB 「도움말」 → 오른쪽 시트) ---------- */
  var HELP = '' +
    '<div class="hs-backdrop" data-hs="close"></div>' +
    '<aside class="hs" role="dialog" aria-modal="true" aria-labelledby="hs-title">' +
    '<header><h2 id="hs-title">사용 방법</h2><button type="button" class="hs-x" data-hs="close" aria-label="닫기">×</button></header>' +
    '<ol class="hs-steps">' +
    '<li><b>1</b><div><strong>왼쪽에서 고칠 곳을 고르세요</strong><p>「작업 사진」, 「촬영 이야기」, 「홈 화면」 …</p></div></li>' +
    '<li><b>2</b><div><strong>글을 고치거나 사진을 바꾸세요</strong><p>사진 칸의 「사진 올리기」를 누르면 컴퓨터에서 고를 수 있어요. 여러 장도 한 번에 됩니다.</p></div></li>' +
    '<li><b>3</b><div><strong>오른쪽 위 「게시」 → 「지금 게시」</strong><p>누르기 전에는 사이트가 바뀌지 않아요. 누른 뒤 <u>1~2분</u> 지나면 사이트에 반영됩니다.</p></div></li>' +
    '</ol>' +
    '<h3>자주 하는 일</h3>' +
    '<dl>' +
    '<dt>브랜드(프로젝트) 새로 만들기</dt><dd>「작업 사진」 → 분류 선택 → 「+ 브랜드 추가」</dd>' +
    '<dt>사진 줄 수(열) 바꾸기</dt><dd>브랜드를 펼치고 「사진을 몇 줄로 보여줄까요?」에서 고르세요.</dd>' +
    '<dt>사진 순서 바꾸기</dt><dd>사진을 끌어서 옮기거나, 사진 위의 ◀ ▶ 버튼을 누르세요.</dd>' +
    '<dt>사진 지우기</dt><dd>사진 위의 ✕ 버튼을 누르세요. (마우스를 올리면 보여요)</dd>' +
    '<dt>전화번호·주소 바꾸기</dt><dd>「연락처·스튜디오 정보」에서 한 번만 고치면 모든 곳이 바뀌어요.</dd>' +
    '</dl>' +
    '<h3>사진 올릴 때 팁</h3>' +
    '<p class="hs-tip">사진은 올리면 1~2분 안에 자동으로 알맞은 크기로 줄여져요. 너무 큰 파일(한 장 20MB 이상)은 미리 줄여서 올려 주세요.</p>' +
    '<button type="button" class="hs-ok" data-hs="close">알겠어요</button>' +
    '</aside>';

  function mount() {
    if (document.getElementById('hs-fab')) return;
    var fab = document.createElement('button');
    fab.id = 'hs-fab'; fab.type = 'button'; fab.setAttribute('aria-haspopup', 'dialog');
    fab.innerHTML = '<span aria-hidden="true">?</span> 도움말';
    var root = document.createElement('div'); root.id = 'hs-root'; root.hidden = true; root.innerHTML = HELP;
    document.body.append(fab, root);
    var open = function () { root.hidden = false; document.body.classList.add('hs-open'); root.querySelector('.hs-ok').focus(); };
    var close = function () { root.hidden = true; document.body.classList.remove('hs-open'); fab.focus(); };
    fab.addEventListener('click', open);
    root.addEventListener('click', function (e) { if (e.target.closest('[data-hs="close"]')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !root.hidden) close(); });
  }

  /* ---------- 로그인 화면 안내: 로그인 버튼 위에 쉬운 설명 ---------- */
  function decorateLogin() {
    if (document.getElementById('login-note')) return;
    var btn = Array.prototype.find.call(document.querySelectorAll('button'), function (b) { return /GitHub/i.test(b.textContent); });
    if (!btn) return;
    var note = document.createElement('div'); note.id = 'login-note';
    note.innerHTML = '<h1>이재진 스튜디오 사이트 관리</h1><p>사진과 글을 직접 바꿀 수 있는 곳이에요.</p><p class="ln-sub">처음이라면 아래 버튼을 눌러 <strong>GitHub 아이디와 비밀번호</strong>로 로그인하세요.</p>';
    btn.parentElement.insertBefore(note, btn);
  }

  new MutationObserver(function () { mount(); decorateLogin(); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', mount);
})();
