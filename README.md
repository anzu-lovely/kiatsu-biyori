# 気圧日和 v0.2
個人・非商用利用の静的Webアプリ。GitHub Pages の公開リポジトリのルートに配置してください。
- index.html, style.css, app.js, manifest.webmanifest, icon.png をアップロード。
- Settings > Pages > Deploy from a branch > main / (root) > Save。
- HTTPS URLをSafariで開き、共有 > ホーム画面に追加。
- 気圧は Open-Meteo のモデル値。倉敷市周辺の固定座標を送信するだけで、GPSや体調情報の収集・保存は行いません。Open-Meteoには通常の通信情報（IP等）が届きます。
- 外部ライブラリ・APIキー・サービスワーカーなし。ネット接続が必要です。CSPはHTMLのmetaで設定（HTTPヘッダーでのframe-ancestors等は未設定）。
- 非商用無料枠の条件を守って利用してください。https://open-meteo.com/en/terms

- v0.2：グラフをタッチ・ドラッグ・マウスでなぞると1時間ごとの値を表示。キーボードの左右矢印にも対応。
