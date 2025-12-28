# システム要件定義書 (System Requirements Specification)
**Status**: `Draft` -> `Fixed (v1.0)`

## 1. プロジェクト概要 (Project Overview)
**目的**: Docker Compose を用いたマルチコンテナ・アプリケーションの構築を通じ、コンテナ技術（Docker）の理解を深める。  
**ゴール**: 以下の3つのコンテナが連携して動作する「価格監視システム」を構築し、ローカル環境で情報の永続化と可視化を実現する。
1.  **Trader**: 暗号資産の価格データを収集するワーカー
2.  **DB**: データの保管庫
3.  **Dashboard**: データの管理・閲覧画面

---

## 2. システムアーキテクチャ (System Architecture)
本システムは `docker-compose` によって管理される以下の3つのサービスで構成する。

### 2.1 サービス構成
| サービス名 | 役割 | 技術スタック | 推奨イメージ/ベース |
| :--- | :--- | :--- | :--- |
| **db** | 時系列データの永続化 | PostgreSQL | `postgres:15-alpine` |
| **trader** | 指定間隔での価格データ取得・DB格納 | Python 3.9+ | `python:3.9-slim` (独自Dockerfile) |
| **dashboard** | DB操作・データ確認用GUI | pgAdmin4 | `dpage/pgadmin4` |

### 2.2 ネットワーク構成 (Network)
- 全コンテナは同一の Docker Network (`backend-network` 等) に所属し、相互通信を行う。
- **外部公開ポート**:
    - `dashboard`: ホスト側のブラウザからアクセス可能にする (例: `8080:80`)。
    - `db`: 学習効率優先のため、ホスト側 `5432` ポートにマッピングし、直接アクセス可能とする (`5432:5432`)。

### 2.3 ディレクトリ構成案
```
.
├── docker-compose.yml
├── .env                  # 環境変数 (Git対象外)
├── .pgdata/              # DBデータ永続化 (自動生成/Git対象外)
└── trader/
    ├── Dockerfile
    ├── requirements.txt
    └── src/
        └── main.py       # ボット本体
```

---

## 3. 機能要件 (Functional Requirements)

### 3.1 Trader (Python App)
- **主要機能**:
    - 定期実行 (例: 1分毎) で市場価格を取得する。
    - 取得したデータを `db` サービスへ Insert する。
- **監視対象 (Target)**: **暗号資産パブリックAPI**
    - 初学者が扱いやすい `CoinGecko` または `CoinCheck` 等の制限の緩いPublic APIを利用し、ビットコイン(BTC)等の価格を取得する。

### 3.2 Database (PostgreSQL)
- **スキーマ定義**:
    - テーブル名: `market_prices`
    - カラム構成:
        - `id`: Serial (Primary Key)
        - `symbol`: Varchar (例: 'BTC/JPY')
        - `price`: Decimal/Float
        - `created_at`: Timestamp (Default: Now)

### 3.3 Dashboard (pgAdmin4)
- **機能**:
    - ブラウザ (`http://localhost:8080`) 経由でログイン。
    - `market_prices` テーブルのデータ確認およびSQL実行。

---

## 4. 決定された制約条件 (Confirmed Constraints)

### 4.1 データの永続化 (Data Persistence)
- **方針**: **バインドマウント方式**を採用。
- **設定**: プロジェクト直下の `.pgdata` ディレクトリをコンテナ内の `/var/lib/postgresql/data` にマッピングする。
- **利点**: データの実体が手元のフォルダに見えるため、学習時の挙動理解やバックアップが容易である。

### 4.2 環境変数の管理 (Environment Variables)
- `.env` ファイルを使用し、以下の機密情報を管理する。
    - POSTGRES_USER
    - POSTGRES_PASSWORD
    - POSTGRES_DB
    - PGADMIN_DEFAULT_EMAIL
    - PGADMIN_DEFAULT_PASSWORD

### 4.3 開発フロー (Development Flow)
- `trader` コンテナは、ホスト側の `trader/` ディレクトリをバインドマウントし、コード変更時にイメージ再ビルドなしで反映できるよう構成する。

---

## 5. ロードマップ (Implementation Roadmap)
1.  **Step 1**: プロジェクト基盤の作成 (`docker-compose.yml`, `.env`, `Dockerfile`)
2.  **Step 2**: データベース接続の確認 (DB + pgAdmin 起動確認)
3.  **Step 3**: Traderロジックの実装 (API取得 -> DB保存)
4.  **Step 4**: 全体動作確認とデータ蓄積の検証
