# MungGo Studio

공개 앱 웹사이트와 문의 주소는 스튜디오가 소유한 도메인을 사용합니다.

- [앱 도움말](https://apps.munggostudio.com/)에서 앱별 사용법과 개인정보처리방침을 제공합니다. 공식 지원 이메일은 `contact@munggostudio.com`입니다.
- [스튜디오 홈페이지](https://munggostudio.com/)에는 한국어·영어·중국어 간체·번체 소개와 앱 카탈로그가 있습니다. `www.munggostudio.com`은 대표 주소로 연결합니다.

## Cloudflare 배포

각 앱 폴더에 HTML, 이미지, 다운로드 자료가 있습니다. 새 앱의 경로는 `scripts/build-app-sites.py`의 `APPS`에, 아이콘은 `assets/apps`에 추가합니다. 스토어의 지원·마케팅·개인정보 링크와 앱 내부 도움말에는 `https://apps.munggostudio.com/` 아래의 해당 앱 경로를 등록합니다.

```sh
python3 scripts/build-app-sites.py
wrangler deploy --config wrangler.apps.jsonc
python3 scripts/build-app-sites.py --studio
wrangler deploy --config wrangler.studio.jsonc
```

앱 도움말은 `munggostudio-app-sites`, 스튜디오 홈페이지는 `munggostudio-website` Worker가 제공합니다. 대표 도메인과 `www`는 Cloudflare 프록시를 통해 홈페이지 Worker에 연결됩니다. 저장소 루트의 `app-ads.txt`를 두 도메인의 `/app-ads.txt`에 함께 배포합니다. 검색 소유권 확인 HTML과 기존 게임의 지원·개인정보 페이지는 대표 도메인에 배포합니다.

기존 GitHub 주소는 북마크와 이미 설치된 앱을 공식 도메인으로 연결합니다. 이전 안내 파일을 수정할 때만 **Publish legacy studio links**를 수동 실행합니다.
