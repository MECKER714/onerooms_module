# ONEROOMS 3D 모듈 조립실

책상과 수납장을 서로 전환하고, 트레이와 선반의 배치를 바꿔 보는 웹 프로토타입입니다. 화면과 3D 모델을 구성하는 코드는 모두 `index.html`에 들어 있습니다. 별도 설치나 빌드가 필요 없습니다.

## GitHub Pages에 올리기

1. ZIP을 풀고 새 GitHub 저장소(예시 이름 `onerooms-3d`)를 엽니다. GitHub Free 개인 계정에서는 공개 저장소를 사용하세요. 게시하면 페이지와 코드가 공개됩니다.
2. **Add file → Upload files**에서 `index.html`을 저장소 최상위에 올리고 **Commit changes**로 저장합니다. 빈 저장소에서는 **uploading an existing file**을 누릅니다. 이 안내 파일은 선택 사항입니다.
3. **Settings → Pages → Build and deployment**에서 **Deploy from a branch**를 선택합니다.
4. 파일을 올린 브랜치(예시 `main`)와 **/(root)** 를 선택하고 **Save**를 누릅니다.
5. 배포가 완료되면 **Settings → Pages → Visit site**에서 실제 주소를 확인합니다.

기존 홈페이지가 있는 저장소에서는 기존 index.html을 유지하고 게시 폴더 아래에 `3d/index.html`로 추가하세요. 기존 사이트 주소 뒤에 `/3d/`를 붙여 접속합니다.

## 조작

- 상단의 변환 버튼으로 책상과 수납장 사이를 전환합니다.
- 트레이는 좌우 각 5개, 선반은 7개까지 추가할 수 있습니다.
- 모듈 목록에서 부품을 선택하고 장착 높이를 조정하거나 분리합니다.
- 드래그로 회전하고 휠 또는 두 손가락으로 확대합니다.
- 새로고침하면 기본 배치로 돌아갑니다.

[GitHub Pages 공식 설정 안내](https://docs.github.com/ko/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
