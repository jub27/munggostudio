# MungGoStudio

멍고스튜디오(MungGoStudio) 웹사이트입니다. GitHub Pages로 https://munggostudio.com/ 에 공개됩니다. 도메인과 DNS는 Cloudflare에서 관리합니다.

`google29d24f20b576df13.html` 파일과 `index.html`의 `google-site-verification` 메타 태그는 Google Search Console 소유권 확인용입니다. 지우면 소유권 확인이 풀립니다.

`/baekyagwan/`은 `jub27/baekyagwan-support`, `/heroes-keep-out/`은 `jub27/heroes-keep-out`의 공개 페이지를 사용합니다. `/app-ads.txt`는 `jub27/jub27.github.io`의 동명 파일을 사용합니다. 각 원본 저장소에서 고치면 최대 6시간 간격으로 변경 여부를 확인해 배포합니다. 즉시 반영하려면 Actions에서 **Publish studio website**를 수동 실행하세요. `main`에 푸시해도 배포됩니다.

앱 11종의 지원·개인정보·제품 페이지는 Cloudflare Workers Static Assets의 `munggostudio-app-sites`에서 제공합니다. 공개 사이트는 https://apps.munggostudio.com/ 입니다. 앱별 디렉터리의 HTML·이미지·자료를 이 저장소에서 편집한 뒤 Cloudflare에 배포합니다. 새 앱을 추가할 때는 `scripts/build-app-sites.py`의 목록과 앱 아이콘에 추가합니다.

```sh
python3 scripts/build-app-sites.py
wrangler deploy --config wrangler.apps.jsonc
```

기본 빌드는 임시 폴더에서 모든 파일을 준비한 후 `.app-sites-dist/`를 교체합니다. 직접 출력 폴더를 지정할 때는 빈 경로를 사용합니다. 스튜디오 본 도메인의 앱별 HTML 경로는 앱 도메인의 같은 페이지로 연결됩니다.
