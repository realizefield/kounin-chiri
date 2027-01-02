# 高認 地理総合（sogo/）

中学地理（gamba_chugaku_seito/chugaku_chiri）の見た目と流れで作り直した、高認「地理総合」の教材。全28講。
これまでの `kouninchiri-index.html` などは変えていない。

- `index.html`・`app.js`：画面。中学地理のものをもとに、「高認の類題」と、講ごとの読みこみを足した。
- `data/`・`voice/`：下の手順で作られるもの。直接は直さない。

## 直し方（src/）

| 直したいもの | ファイル |
|---|---|
| 講のならび、どの節を使うか | `plan.js`（c＝中学地理の節、t＝地理探究の節、n＝新しい節） |
| 新しい節の文と図、用語の説明 | `new.js` |
| 新しい節の一問一答、地理探究の文の言いかえ | `fix.js` |
| 高認の類題（84問・全部新作） | `kq.js` |
| グラフ・表・雨温図の部品 | `fig.js` |

1. `CHU=（中学地理のフォルダ） node build.js` … `data/` と `voice.json` を作る。用語の説明がない語や、選択肢のまちがいがあれば最後に出る。
2. 文を変えたときは声も作り直す。VOICEVOX エンジンを動かして `CHU=… python3 gen-voice.py check`（読みの確認）、`python3 gen-voice.py make`。読みまちがいは `yomi.txt`（語［タブ］読み）で直す。変えていない文の声は作り直さない。

中学地理の節は、文を変えると中学地理の声と合わなくなるので、そのまま使っている。
類題は過去問の出方だけを参考にし、文章・図・数値は使っていない。「練習用」の印（1）がついた資料は、つくった数字。

## 印刷用のテキストと確認テスト（print/）

`print/uNN-text.pdf`（A4 表裏）・`uNN-test.pdf`（A4 1枚・10問）と、全講まとめの `all-text.pdf`・`all-test.pdf`。各講の「説明」の上のボタンから開く。

- テキストは `data/` の本文・図・高認ポイントから自動で組む。本文を直したら、`build.js` のあとに作り直す。
- 確認テスト（280問・全部新作。Web の問題とは別）は `src/print/q1.js`〜`q4.js`、図は `figs.js`、ふりがなは `yomi.js`。
- 作り直し：`src/print/` で `NODE_PATH=$(npm root -g) node gen.js /tmp/pr`（講の番号をつけると、その講だけ）、`python3 merge.py /tmp/pr`。おさまらない講があると × と出る。文字はインターネットの Zen Maru Gothic を使う。
