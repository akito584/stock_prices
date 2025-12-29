import numpy as np
from sklearn.linear_model import LinearRegression
from datetime import datetime, timedelta

class PricePredictor:
    def __init__(self):
        self.model = LinearRegression()

    def train_and_predict(self, history_data, future_minutes=10):
        """
        history_data: list of tuples -> [(timestamp_unix, price), ...]
        future_minutes: how many minutes ahead to predict
        Returns: predicted_price (float) or None if insufficient data
        """
        # データが少なすぎる場合は予測しない (最低でも5点は欲しい)
        if not history_data or len(history_data) < 5:
            return None

        # データをnumpy配列に変換
        # X: 時間 (Unix Timestamp), y: 価格
        X = np.array([item[0] for item in history_data]).reshape(-1, 1)
        y = np.array([item[1] for item in history_data])

        # モデル学習 (Fit)
        self.model.fit(X, y)

        # 未来の時間を生成
        last_timestamp = history_data[-1][0]
        future_timestamp = last_timestamp + (future_minutes * 60)
        X_future = np.array([[future_timestamp]])

        # 予測実行
        predicted_price = self.model.predict(X_future)[0]
        
        # Explicitly cast numpy float to python native float for psycopg2 compatibility
        return float(predicted_price)
