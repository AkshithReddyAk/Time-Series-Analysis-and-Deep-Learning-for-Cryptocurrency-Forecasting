import pandas as pd
import numpy as np
import yfinance as yf
from ta import add_all_ta_features
from sklearn.preprocessing import MinMaxScaler
import os
from datetime import datetime, timedelta

class DataProcessor:
    def __init__(self):
        self.data_dir = '../data'
        self.scaler = MinMaxScaler()
        self.processed_data = {}
        
    def process_uploaded_file(self, file):
        """Process uploaded CSV file with cryptocurrency data"""
        try:
            df = pd.read_csv(file)
            
            # Standardize column names
            df.columns = df.columns.str.lower().str.replace(' ', '_')
            
            # Ensure required columns exist
            required_columns = ['date', 'close', 'volume']
            missing_columns = [col for col in required_columns if col not in df.columns]
            
            if missing_columns:
                return {"error": f"Missing required columns: {missing_columns}"}
            
            # Convert date column
            df['date'] = pd.to_datetime(df['date'])
            df.set_index('date', inplace=True)
            
            # Calculate additional features
            df['returns'] = df['close'].pct_change()
            df['log_returns'] = np.log(df['close'] / df['close'].shift(1))
            df['volatility'] = df['returns'].rolling(window=20).std()
            
            # Add technical indicators
            df = add_all_ta_features(
                df, open="open", high="high", low="low", close="close", volume="volume", fillna=True
            )
            
            # Store processed data
            symbol = file.filename.split('.')[0]
            self.processed_data[symbol] = df
            
            return {
                "message": "Data processed successfully",
                "symbol": symbol,
                "shape": df.shape,
                "columns": list(df.columns),
                "date_range": {
                    "start": df.index.min().strftime('%Y-%m-%d'),
                    "end": df.index.max().strftime('%Y-%m-%d')
                }
            }
        except Exception as e:
            return {"error": f"Error processing file: {str(e)}"}
    
    def fetch_crypto_data(self, symbol='BTC-USD', period='1y'):
        """Fetch cryptocurrency data from Yahoo Finance"""
        try:
            # Convert symbol format if needed
            if '-' not in symbol:
                symbol = f"{symbol}-USD"
            
            ticker = yf.Ticker(symbol)
            df = ticker.history(period=period)
            
            if df.empty:
                return {"error": f"No data found for symbol {symbol}"}
            
            # Calculate additional features
            df['returns'] = df['Close'].pct_change()
            df['log_returns'] = np.log(df['Close'] / df['Close'].shift(1))
            df['volatility'] = df['returns'].rolling(window=20).std()
            
            # Add technical indicators
            df = add_all_ta_features(
                df, open="Open", high="High", low="Low", close="Close", volume="Volume", fillna=True
            )
            
            # Store processed data
            self.processed_data[symbol] = df
            
            return {
                "symbol": symbol,
                "data": df.to_dict('records'),
                "shape": df.shape,
                "date_range": {
                    "start": df.index.min().strftime('%Y-%m-%d'),
                    "end": df.index.max().strftime('%Y-%m-%d')
                }
            }
        except Exception as e:
            return {"error": f"Error fetching data: {str(e)}"}
    
    def preprocess_data(self, symbol):
        """Preprocess data for modeling"""
        try:
            if symbol not in self.processed_data:
                return {"error": f"No data found for symbol {symbol}"}
            
            df = self.processed_data[symbol].copy()
            
            # Handle missing values
            df.fillna(method='ffill', inplace=True)
            df.fillna(method='bfill', inplace=True)
            
            # Remove outliers using IQR method
            numeric_columns = df.select_dtypes(include=[np.number]).columns
            for col in numeric_columns:
                Q1 = df[col].quantile(0.25)
                Q3 = df[col].quantile(0.75)
                IQR = Q3 - Q1
                lower_bound = Q1 - 1.5 * IQR
                upper_bound = Q3 + 1.5 * IQR
                df[col] = np.clip(df[col], lower_bound, upper_bound)
            
            # Normalize features
            feature_columns = ['Close', 'Volume', 'returns', 'volatility']
            available_features = [col for col in feature_columns if col in df.columns]
            
            if available_features:
                df[available_features] = self.scaler.fit_transform(df[available_features])
            
            # Create sequences for time series modeling
            sequence_length = 60  # 60 days of historical data
            
            def create_sequences(data, seq_length):
                sequences = []
                targets = []
                for i in range(len(data) - seq_length):
                    sequences.append(data[i:i+seq_length])
                    targets.append(data[i+seq_length])
                return np.array(sequences), np.array(targets)
            
            # Create sequences for volatility prediction
            volatility_data = df['volatility'].values
            X, y = create_sequences(volatility_data, sequence_length)
            
            # Split data
            train_size = int(len(X) * 0.8)
            X_train, X_test = X[:train_size], X[train_size:]
            y_train, y_test = y[:train_size], y[train_size:]
            
            return {
                "message": "Data preprocessed successfully",
                "shape": df.shape,
                "sequences": {
                    "train_size": len(X_train),
                    "test_size": len(X_test),
                    "sequence_length": sequence_length
                },
                "features": available_features,
                "statistics": {
                    "mean_volatility": float(df['volatility'].mean()),
                    "std_volatility": float(df['volatility'].std()),
                    "min_volatility": float(df['volatility'].min()),
                    "max_volatility": float(df['volatility'].max())
                }
            }
        except Exception as e:
            return {"error": f"Error preprocessing data: {str(e)}"}
    
    def get_overview_data(self, symbol):
        """Get overview data for dashboard"""
        try:
            if symbol not in self.processed_data:
                return {"error": f"No data found for symbol {symbol}"}
            
            df = self.processed_data[symbol]
            
            return {
                "current_price": float(df['Close'].iloc[-1]),
                "price_change": float(df['Close'].iloc[-1] - df['Close'].iloc[-2]),
                "price_change_percent": float((df['Close'].iloc[-1] / df['Close'].iloc[-2] - 1) * 100),
                "volume": float(df['Volume'].iloc[-1]),
                "market_cap": float(df['Close'].iloc[-1] * df['Volume'].iloc[-1]),
                "volatility_20d": float(df['volatility'].iloc[-1]),
                "volatility_60d": float(df['volatility'].rolling(window=60).mean().iloc[-1]),
                "date_range": {
                    "start": df.index.min().strftime('%Y-%m-%d'),
                    "end": df.index.max().strftime('%Y-%m-%d')
                }
            }
        except Exception as e:
            return {"error": f"Error getting overview data: {str(e)}"}
    
    def get_volatility_metrics(self, symbol):
        """Get detailed volatility metrics"""
        try:
            if symbol not in self.processed_data:
                return {"error": f"No data found for symbol {symbol}"}
            
            df = self.processed_data[symbol]
            
            return {
                "daily_volatility": float(df['returns'].std()),
                "annualized_volatility": float(df['returns'].std() * np.sqrt(252)),
                "rolling_volatility_20d": df['volatility'].rolling(window=20).mean().iloc[-1:].tolist(),
                "rolling_volatility_60d": df['volatility'].rolling(window=60).mean().iloc[-1:].tolist(),
                "volatility_trend": "increasing" if df['volatility'].iloc[-5:].mean() > df['volatility'].iloc[-20:-5].mean() else "decreasing",
                "high_volatility_periods": len(df[df['volatility'] > df['volatility'].quantile(0.9)]),
                "low_volatility_periods": len(df[df['volatility'] < df['volatility'].quantile(0.1)])
            }
        except Exception as e:
            return {"error": f"Error getting volatility metrics: {str(e)}"}
