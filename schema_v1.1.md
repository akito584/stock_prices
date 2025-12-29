# システム要件定義書 (System Requirements Specification)
**Version**: `v1.1` (Web Visualization & Prediction Update)
**Status**: `Planning`
**Date**: 2025-12-29

## 1. プロジェクト概要 (Project Overview)
**目的**: 構築済みの価格監視システムを拡張し、投資初心者が直感的に市場トレンドを分析・予測できるWebアプリケーションへと進化させる。

**ゴール**:
1.  **可視化**: Next.jsを用いたモダンなWeb UIを導入し、リアルタイムで価格とトレンドを表示する。
2.  **予測**: Pythonの機械学習ライブラリを用いて、簡易的な価格予測モデル（線形回帰等）を実装し、未来のトレンドを提示する。

---

## 2. システムアーキテクチャ (System Architecture)
`docker-compose` 管理下のサービス群を以下のように拡張する。

### 2.1 サービス構成一覧
| サービス名 | 役割詳記 | 技術スタック | Port (Host) |
| :--- | :--- | :--- | :--- |
| **trader** | 価格収集 + **予測計算(ML)** | Python 3.9, scikit-learn | - |
| **db** | 実績データ・予測データの永続化 | PostgreSQL 15 | 5432 |
| **dashboard** | DB管理・開発者用デバッグ画面 | pgAdmin4 | 8080 |
| **web** | **(NEW) ユーザー用分析UI** | Next.js (React), Recharts | **3000** |

### 2.2 データフロー (Data Flow)
1.  **Collection**: `trader` が CoinGecko API から現在価格を取得 -> `market_prices` テーブルへINSERT。
2.  **Prediction**: `trader` が直近データを元に未来価格を予測 -> `predict_prices` テーブルへINSERT。
3.  **Visualization**: `web` (Server Component / API Route) がDBから両テーブルのデータを取得し、グラフ描画。

### 2.3 ディレクトリ構成
```
.
├── docker-compose.yml
├── .env
├── .pgdata/
├── trader/               # Python Worker
│   ├── src/
│   │   ├── main.py       # Loop Logic
│   │   └── predictor.py  # (NEW) 予測ロジック
│   ├── requirements.txt  # + scikit-learn, numpy
│   └── Dockerfile
└── web/                  # (NEW) Next.js App
    ├── src/
    │   ├── app/          # App Router
    │   └── components/   # UI Components (Chart, Cards)
    ├── package.json
    └── Dockerfile        # Node.js Base
```

---

## 3. 機能要件 (Functional Requirements)

### 3.1 Trader Service (拡張)
*   **予測機能 (Prediction Engine)**:
    *   **タイミング**: 価格取得ごとに実行。
    *   **ロジック**: 直近 (例: 1時間分) のデータを取得し、線形回帰 (Linear Regression) で「10分後」の価格を算出する。
    *   **使用ライブラリ**: `scikit-learn`, `numpy`

### 3.2 Database Service (拡張)
*   既存の `market_prices` に加え、予測値用のテーブルを追加する。
*   **新テーブル: `predict_prices`**
    *   `id`: Serial (PK)
    *   `symbol`: Varchar
    *   `price`: Decimal (予測価格)
    *   `target_at`: Timestamp (予測対象となる未来時刻)
    *   `created_at`: Timestamp (計算した時刻)

### 3.3 Web Service (新規: User Interface)
投資初心者が「見て楽しめる」UIを提供する。
*   **FW**: Next.js (App Router推奨)
*   **デザイン**: ダークモード基調の金融アプリ風デザイン (Tailwind CSS使用を検討)。
*   **主要コンポーネント**:
    1.  **Main Chart**:
        *   ライブラリ: `Recharts` 等。
        *   **実線**: 過去24時間の `market_prices`。
        *   **点線**: 現在〜未来の `predict_prices`。
    2.  **Summary Card**:
        *   現在の価格 (Big Number)。
        *   前日比 (%, 色付き)。
        *   トレンド判定アイコン (🚀 上昇 / 📉 下降)。
    3.  **Controls**:
        *   表示期間切り替え (1H, 24H)。

---

## 4. UI/UX デザイン方針 (Aesthetics)
*   **テーマ**: "Premium Fintech"
    *   背景: Deep Blue / Black (`#0f172a`)
    *   アクセント: Neon Green (上昇), Neon Red (下降)
    *   フォント: Inter または Roboto Mono (数字用)
*   **インタラクション**:
    *   グラフは自動更新 (SWR または Polling) し、リロード不要にする。

---

## 5. 実装ロードマップ (Implementation Phase)

### Phase 1: 予測エンジンの実装 (Trader/DB)
1.  `trader/requirements.txt` に機械学習ライブラリを追加。
2.  `market_db` に `predict_prices` テーブルを作成。
3.  `predictor.py` を作成し、単回帰分析ロジックを実装。
4.  `main.py` に予測処理を統合。

### Phase 2: Webフロントエンド基盤構築 (Web)
1.  `npx create-next-app` でプロジェクト初期化。
2.  `docker-compose.yml` に `web` サービス定義を追加。
3.  DB接続機能 (Prisma または `pg` ライブラリ) を実装し、データ取得APIを作成。

### Phase 3: UI実装と統合
1.  Recharts を導入し、ダミーデータでグラフを表示。
2.  APIと接続し、実データ・予測データを描画。
3.  自動更新とデザイン調整。
