# Riri's Christmas Wishlist

りりちゃんがサンタさんに、一番欲しいクリスマスプレゼントを手紙で伝えるアプリです。封筒を開くとクリスマスカードとカウントダウンが現れます。プレゼントの詳細とメッセージは任意で、「サンタさんにおまかせ♡」も選べます。

公開先は [GitHub Pages](https://yamadatomoki3535-cloud.github.io/christmas-wishlist/) です。

## ローカルで起動する

Node.js 24 と npm を用意し、`WEB/christmas-wishlist` で実行します。

```sh
npm ci
npm run dev
```

`http://127.0.0.1:5173/christmas-wishlist/` を開いてください。VS Code Remote から作業している場合は、ポート `5173` を転送してから開きます。本番と同じサブパスをビルド後に確認するときは、`npm run build` と `npm run preview` を実行し、`http://127.0.0.1:4173/christmas-wishlist/` を開きます。

## 回答をLINEで受け取る

1. 公開URLをりりちゃんにLINEで送ります。
2. りりちゃんが封筒を開き、プレゼントと手紙を入力します。
3. 完成画面で「LINEで手紙を送る」を押し、LINEの送り先選択画面であなたとのトークを選んで送信します。
4. 参考画像はテキスト共有に添付されません。元の写真か、「手紙を画像として保存する」で生成したカードを、LINEで別に送ってもらってください。

「手紙の内容をコピーする」を使うと、LINEのトークに直接貼り付けられます。「手紙を画像として保存する」は最初にPNGを作成し、続けて表示される同名の保存リンクでダウンロードできます。アプリ内ブラウザでダウンロードが開けない場合は、プレビュー画像を長押しするか、端末のブラウザで開いてください。アプリはLINEでの送信結果を取得しません。[LINEの共有URL仕様](https://developers.line.biz/ja/docs/messaging-api/using-line-url-scheme/)

## 下書きとプライバシー

- テキストは入力したブラウザの localStorage に保存され、再読み込み後も残ります。参考画像は最大3枚で、選択中のタブだけに保持されます。
- 「回答内容を削除する」で、ブラウザ内の下書きと選択中の参考画像を消去できます。すでにダウンロードしたPNGやLINEで送ったメッセージは、端末やLINE上で削除してください。
- Pages は公開サイトです。検索登録を抑制する `noindex` を設定しています。リンクを開ける人は誰でもアプリを使えます。
- 回答をアプリのサーバーやリポジトリに保存する仕組みはありません。テキストをLINEへ渡すのは、回答者が共有ボタンを押したときです。個人の写真、連絡先、実際の回答をソースに追加しないでください。

## GitHubへpushしてPagesに公開する

対象は [yamadatomoki3535-cloud/christmas-wishlist](https://github.com/yamadatomoki3535-cloud/christmas-wishlist) の `main` です。更新はこのフォルダーから行ってください。

```sh
git remote -v
git status --short
git add <変更したファイル>
git commit -m "Update the Christmas letter"
git push origin main
```

新しいローカル作業コピーを作る場合は、既存の作業フォルダーへの上書きを避けて対象リポジトリをクローンしてください。初回公開時はリポジトリの **Settings → Pages → Build and deployment → Source** で **GitHub Actions** を選びます。すでに選択されていれば、そのまま使えます。

`main` へのpushで [deploy.yml](.github/workflows/deploy.yml) が Node.js 24 をセットアップし、`npm ci`、Lint、テスト、ビルドを実行します。`dist` をPages用の成果物として送り、GitHub Pagesへデプロイします。Actions タブで実行結果を確認できます。設定前に初回実行が失敗した場合は、設定後に Actions の **Deploy GitHub Pages → Run workflow** から `main` を指定してください。[GitHub Pages の公開元設定](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## デザイン・メッセージを変える

- [site.ts](src/config/site.ts) でアプリ名、宛名、日付、主要な文章、配色を調整できます。
- [style.css](src/style.css) がカード、封筒、雪、スマートフォンのレイアウトを定義します。
- [storybook.svg](public/storybook.svg) にイラストがあり、[christmas-card.png](public/christmas-card.png) はLINEのプレビューと保存用カードのヘッダーに使われます。OGP は [index.html](index.html) に設定しています。
- [letter.ts](src/lib/letter.ts) で回答の項目ラベルとLINE共有用テキストの構成を調整できます。

## テスト

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium webkit
npm run test:e2e
```

Playwright は Android 相当の Chromium と iPhone 相当の WebKit で、サブパス、画像の選択・削除、回答確認、共有URL、PNGのダウンロード、下書きの復元・削除を検証します。LINEの送信先選択や写真アプリへの保存は、端末とLINEアプリの動作に依存します。
