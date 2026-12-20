# 이재진 스튜디오 사이트 + 관리자 (처음 한 번만 설정하면 됩니다)

이 폴더를 GitHub에 올리면 두 가지가 생깁니다.

| 주소 | 누가 쓰나 | 무엇을 하나 |
|---|---|---|
| `https://(아이디).github.io/(저장소이름)/` | 방문자 | 사이트 |
| `https://(아이디).github.io/(저장소이름)/admin/` | **이재진 실장님** | 로그인해서 사진·글 바꾸기 |

실장님은 코드를 볼 일이 없습니다. 관리자 화면에서 고치고 **게시**만 누르면 1~2분 뒤 사이트에 반영됩니다.

> ⚠️ **아이디·비밀번호에 대해 정직하게**  
> 이 관리자의 로그인은 **GitHub 아이디/비밀번호**입니다. 사이트 안에서 따로 만든 비밀번호가 아닙니다.
> (GitHub Pages는 서버가 없어서, 사이트 안에 만든 비밀번호는 누구나 우회할 수 있기 때문에 진짜 보안이 아닙니다.)
> 실장님이 GitHub 계정을 만들고, **저장소 협업자(Collaborator)** 로 초대받은 사람만 수정할 수 있습니다.

---

## 설정 순서 (문찬욱 님이 한 번만 · 약 30분)

### 1단계. GitHub 저장소 만들기
1. GitHub 로그인 → 오른쪽 위 **+** → **New repository**
2. 이름 예) `leejaejin-studio` · 공개(Public) 선택 → **Create repository**
3. **uploading an existing file** 을 눌러 이 폴더 안의 **모든 파일과 폴더**를 끌어다 놓고 **Commit changes**  
   (폴더 째로 올리기 어려우면 GitHub Desktop 프로그램을 쓰면 편합니다. `.github`, `.nojekyll` 같은 점(.)으로 시작하는 파일도 꼭 포함하세요.)

### 2단계. 사이트 켜기 (GitHub Pages)
1. 저장소 → **Settings** → 왼쪽 **Pages**
2. **Source: Deploy from a branch** · Branch: **main** / **(root)** → **Save**
3. 1~2분 뒤 위쪽에 사이트 주소가 나옵니다. 이 주소를 메모해 두세요.

### 3단계. 로그인 중계 서버 만들기 (무료)
관리자가 GitHub 로그인을 하려면 작은 중계 서버가 하나 필요합니다. 무료인 Cloudflare Workers에 올립니다.

1. https://github.com/sveltia/sveltia-cms-auth 에서 **Deploy to Cloudflare** 버튼을 눌러 배포합니다. (Cloudflare 계정 필요, 무료)
2. 배포가 끝나면 `https://sveltia-cms-auth.(이름).workers.dev` 같은 **주소**가 생깁니다. 메모해 두세요.

### 4단계. GitHub 로그인 앱 등록
1. GitHub → 오른쪽 위 프로필 → **Settings** → 맨 아래 **Developer settings** → **OAuth Apps** → **New OAuth App**
2. 입력
   - Application name: `이재진 스튜디오 관리자`
   - Homepage URL: 2단계의 사이트 주소
   - Authorization callback URL: 3단계 주소 뒤에 `/callback` 붙이기  
     예) `https://sveltia-cms-auth.abc.workers.dev/callback`
3. **Register application** → **Generate a new client secret**
4. 화면에 나온 **Client ID** 와 **Client secret** 을 Cloudflare Worker의 **Settings → Variables** 에 넣습니다.
   - `GITHUB_CLIENT_ID` = Client ID
   - `GITHUB_CLIENT_SECRET` = Client secret (Encrypt 선택)
   - `ALLOWED_DOMAINS` = `(아이디).github.io`

### 5단계. 설정 파일 두 줄 고치기
GitHub 저장소에서 `admin/config.yml` 파일을 열고 연필 아이콘(✏️)으로 고칩니다.

```yaml
  repo: leejaejin/leejaejin-studio          # 내 GitHub아이디/저장소이름
  base_url: https://sveltia-cms-auth.abc.workers.dev   # 3단계 주소
```
같은 파일 위쪽 `local_backend: true` 줄은 그대로 두어도 됩니다.

### 6단계. 실장님 초대
저장소 → **Settings → Collaborators → Add people** → 실장님 GitHub 아이디(없으면 github.com에서 가입) 입력.  
실장님이 이메일로 온 초대를 **수락**하면 끝입니다.

### 7단계. 실장님께 전달
> 사이트 관리 주소: `https://(아이디).github.io/(저장소이름)/admin/`  
> 처음에 「GitHub로 로그인」을 누르고, GitHub 아이디/비밀번호로 로그인하세요.  
> 화면 오른쪽 아래 **「도움말」** 버튼에 사용법이 있습니다.

---

## 실장님이 하는 일 (관리자 화면)

1. 왼쪽에서 고칠 곳 선택 — 📷 작업 사진 / 📝 촬영 이야기 / 🏠 홈 화면 / 👤 소개 / ☎️ 연락처 / ✉️ 문의
2. 글을 고치거나 **＋ 사진 추가** (여러 장 한 번에, 끌어다 놓기도 가능)
3. 오른쪽 위 **게시 → 지금 게시** (누르기 전에는 사이트가 안 바뀝니다)
4. 1~2분 뒤 사이트에 반영

| 하고 싶은 일 | 어디서 |
|---|---|
| 새 브랜드(프로젝트) 만들기 | 작업 사진 → 분류 → **브랜드 추가 +** |
| 사진 줄(열) 수 바꾸기 | 브랜드 펼치기 → **사진을 몇 줄로 보여줄까요?** (자동/2/3/4줄) |
| 사진 순서 바꾸기 | 사진을 끌거나 ◀ ▶ |
| 전화번호·주소 | 연락처·스튜디오 정보 (한 번만 고치면 사이트 전체가 바뀜) |

사진은 올리면 **자동으로 긴 변 2000px 이하로 줄어듭니다** (GitHub Actions, 1분 안팎).

## 알아 둘 점
- 관리자는 인터넷 연결이 필요합니다. (관리자 엔진을 unpkg에서 불러옴)
- 「게시」 직후 바로 안 보이면 1~2분 기다린 뒤 **Ctrl+F5**(새로고침)
- 작업 **분류**(패션·뷰티·광고·주얼리) 자체를 늘리는 건 코드 수정이 필요합니다. (브랜드·사진·글은 자유롭게 추가 가능)
- 잘못 고쳤을 때: GitHub 저장소 → **Commits** 에서 이전 상태로 되돌릴 수 있습니다. (문찬욱 님이 도와주세요)
- 문의 폼은 메일 앱을 여는 방식입니다. 서버로 직접 전송하려면 Formspree 같은 서비스 연결이 추가로 필요합니다.

## 내 컴퓨터에서 연습해 보기 (선택)
```bash
npm install
npx decap-server        # 터미널 1
npx serve .             # 터미널 2 → http://localhost:3000/admin/
```
로그인 없이 바로 들어가지고, 고친 내용은 이 폴더의 파일에 저장됩니다. (GitHub에는 올라가지 않음)

## 폴더 설명
```
index.html, works.html, about.html, contact.html, note.html   사이트 화면
content/        글·사진 목록 (관리자가 여기에 저장) ← 직접 고칠 필요 없음
assets/uploads/ 사진 (관리자가 여기에 저장)
admin/          관리자 화면
scripts/, .github/workflows/   사진 자동 줄이기
docs/system.html   디자인 시스템 참고 문서
```
