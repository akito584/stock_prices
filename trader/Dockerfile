FROM python:3.9-slim

WORKDIR /app

# 依存パッケージのインストール
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# コードのコピー（本番ビルド用だが開発中はBind Mountで上書きされる）
COPY src/ ./src/

# 実行コマンド
CMD ["python", "src/main.py"]
