import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from sklearn.metrics import mean_squared_error, mean_absolute_error
import json
import os

class VolatilityForecaster:
    def __init__(self):
        self.forecasts = {}
        self.model_performance = {}
        self.models_dir = '../models'
        
        # Ensure models directory exists
        os.makedirs(self.models_dir, exist_ok=True)
    
    def forecast(self, symbol, model_type, horizon=30):
        """Generate volatility forecasts using specified model"""
        try:
            if model_type in ['arima', 'sarima', 'garch']:
                return self._forecast_time_series(symbol, model_type, horizon)
            elif model_type in ['lstm', 'gru', 'cnn_lstm']:
                return self._forecast_deep_learning(symbol, model_type, horizon)
            else:
                return {"error": f"Unsupported model type: {model_type}"}
        except Exception as e:
            return {"error": f"Error generating forecast: {str(e)}"}
    
    def _forecast_time_series(self, symbol, model_type, horizon):
        """Forecast using time series models"""
        try:
            from time_series_models import TimeSeriesModels
            from data_processor import DataProcessor
            
            ts_models = TimeSeriesModels()
            dp = DataProcessor()
            
            if symbol not in dp.processed_data:
                return {"error": f"No data found for symbol {symbol}"}
            
            df = dp.processed_data[symbol]
            series = df['Close']
            
            # Fit model and generate forecast
            if model_type == 'arima':
                model_result = ts_models.fit_arima(series)
                if 'model' in model_result:
                    forecast_result = ts_models.forecast_arima(model_result['model'], horizon)
                    
                    # Calculate volatility from price forecasts
                    price_forecasts = forecast_result['forecast']
                    volatility_forecast = self._calculate_volatility_from_prices(price_forecasts)
                    
                    return {
                        "symbol": symbol,
                        "model_type": model_type,
                        "horizon": horizon,
                        "price_forecast": price_forecasts,
                        "volatility_forecast": volatility_forecast,
                        "confidence_intervals": forecast_result['confidence_intervals'],
                        "dates": forecast_result['dates']
                    }
            
            elif model_type == 'sarima':
                model_result = ts_models.fit_sarima(series)
                if 'model' in model_result:
                    forecast_result = ts_models.forecast_sarima(model_result['model'], horizon)
                    
                    # Calculate volatility from price forecasts
                    price_forecasts = forecast_result['forecast']
                    volatility_forecast = self._calculate_volatility_from_prices(price_forecasts)
                    
                    return {
                        "symbol": symbol,
                        "model_type": model_type,
                        "horizon": horizon,
                        "price_forecast": price_forecasts,
                        "volatility_forecast": volatility_forecast,
                        "confidence_intervals": forecast_result['confidence_intervals'],
                        "dates": forecast_result['dates']
                    }
            
            elif model_type == 'garch':
                model_result = ts_models.fit_garch(series)
                if 'model' in model_result:
                    forecast_result = ts_models.forecast_garch(model_result['model'], horizon)
                    
                    return {
                        "symbol": symbol,
                        "model_type": model_type,
                        "horizon": horizon,
                        "volatility_forecast": forecast_result['forecast'],
                        "dates": forecast_result['dates'],
                        "conditional_volatility": model_result['conditional_volatility'][-30:]  # Last 30 days
                    }
            
        except Exception as e:
            return {"error": f"Error in time series forecasting: {str(e)}"}
    
    def _forecast_deep_learning(self, symbol, model_type, horizon):
        """Forecast using deep learning models"""
        try:
            from deep_learning_models import DeepLearningModels
            from data_processor import DataProcessor
            
            dl_models = DeepLearningModels()
            dp = DataProcessor()
            
            # Get trained model
            model, scaler = dl_models.get_model(symbol, model_type)
            if model is None:
                # Train model if not available
                train_result = dl_models.train(symbol, model_type)
                if 'error' in train_result:
                    return train_result
                model, scaler = dl_models.get_model(symbol, model_type)
            
            if symbol not in dp.processed_data:
                return {"error": f"No data found for symbol {symbol}"}
            
            df = dp.processed_data[symbol]
            
            # Prepare sequences
            X, _, _ = dl_models.prepare_sequences(df, target_column='volatility')
            
            # Generate forecasts
            last_sequence = X[-1]
            forecasts = dl_models.forecast(model, last_sequence, scaler, horizon)
            
            return {
                "symbol": symbol,
                "model_type": model_type,
                "horizon": horizon,
                "volatility_forecast": forecasts,
                "dates": [(datetime.now() + timedelta(days=i+1)).strftime('%Y-%m-%d') for i in range(horizon)]
            }
            
        except Exception as e:
            return {"error": f"Error in deep learning forecasting: {str(e)}"}
    
    def _calculate_volatility_from_prices(self, price_forecasts):
        """Calculate volatility from price forecasts"""
        try:
            prices = np.array(price_forecasts)
            returns = np.diff(prices) / prices[:-1]
            volatility = np.std(returns) * np.sqrt(252)  # Annualized volatility
            
            # Create rolling volatility forecast
            volatility_forecast = []
            window_size = min(10, len(returns))
            
            for i in range(len(price_forecasts)):
                if i < window_size:
                    vol_window = returns[:i+1] if i > 0 else [0.01]  # Default small volatility
                else:
                    vol_window = returns[i-window_size:i]
                
                vol = np.std(vol_window) * np.sqrt(252) if len(vol_window) > 1 else 0.01
                volatility_forecast.append(float(vol))
            
            return volatility_forecast
        except Exception as e:
            return [0.01] * len(price_forecasts)  # Default small volatility
    
    def compare_models(self, symbol, models=['arima', 'lstm', 'gru']):
        """Compare performance of different models"""
        try:
            from data_processor import DataProcessor
            dp = DataProcessor()
            
            if symbol not in dp.processed_data:
                return {"error": f"No data found for symbol {symbol}"}
            
            df = dp.processed_data[symbol]
            actual_volatility = df['volatility'].dropna()
            
            comparison_results = {}
            
            for model_type in models:
                try:
                    # Generate forecast
                    forecast_result = self.forecast(symbol, model_type, horizon=30)
                    
                    if 'error' not in forecast_result:
                        # Get forecasted volatility
                        if 'volatility_forecast' in forecast_result:
                            predicted_volatility = forecast_result['volatility_forecast'][:30]
                        else:
                            continue
                        
                        # Align actual and predicted values
                        min_length = min(len(actual_volatility), len(predicted_volatility))
                        actual_aligned = actual_volatility.iloc[-min_length:].values
                        predicted_aligned = predicted_volatility[:min_length]
                        
                        # Calculate metrics
                        mse = mean_squared_error(actual_aligned, predicted_aligned)
                        mae = mean_absolute_error(actual_aligned, predicted_aligned)
                        rmse = np.sqrt(mse)
                        
                        # Calculate MAPE
                        mape = np.mean(np.abs((actual_aligned - predicted_aligned) / actual_aligned)) * 100
                        
                        # Calculate R²
                        ss_res = np.sum((actual_aligned - predicted_aligned) ** 2)
                        ss_tot = np.sum((actual_aligned - np.mean(actual_aligned)) ** 2)
                        r2 = 1 - (ss_res / ss_tot) if ss_tot > 0 else 0
                        
                        comparison_results[model_type] = {
                            'mse': float(mse),
                            'mae': float(mae),
                            'rmse': float(rmse),
                            'mape': float(mape),
                            'r2': float(r2),
                            'forecast_sample': predicted_volatility[:5]  # First 5 predictions
                        }
                        
                        # Store performance metrics
                        self.model_performance[f"{symbol}_{model_type}"] = comparison_results[model_type]
                
                except Exception as e:
                    comparison_results[model_type] = {"error": str(e)}
            
            # Find best model based on RMSE
            valid_models = {k: v for k, v in comparison_results.items() if 'error' not in v}
            if valid_models:
                best_model = min(valid_models.keys(), key=lambda x: valid_models[x]['rmse'])
                comparison_results['best_model'] = {
                    'model': best_model,
                    'rmse': valid_models[best_model]['rmse'],
                    'r2': valid_models[best_model]['r2']
                }
            
            return {
                "symbol": symbol,
                "comparison": comparison_results,
                "models_tested": models
            }
            
        except Exception as e:
            return {"error": f"Error comparing models: {str(e)}"}
    
    def get_recent_forecasts(self, symbol, limit=10):
        """Get recent forecasts for a symbol"""
        try:
            # In a real implementation, this would query a database
            # For now, return mock data
            forecasts = []
            
            for i in range(limit):
                forecast_date = (datetime.now() - timedelta(days=i)).strftime('%Y-%m-%d')
                forecasts.append({
                    "date": forecast_date,
                    "model": "lstm",
                    "horizon": 30,
                    "predicted_volatility": np.random.uniform(0.02, 0.08),
                    "actual_volatility": np.random.uniform(0.02, 0.08),
                    "accuracy": np.random.uniform(0.7, 0.95)
                })
            
            return {
                "symbol": symbol,
                "forecasts": forecasts[:limit]
            }
            
        except Exception as e:
            return {"error": f"Error getting recent forecasts: {str(e)}"}
    
    def get_model_performance(self, symbol):
        """Get stored model performance metrics"""
        try:
            performance_data = {}
            
            # Get performance for all models of this symbol
            for key, metrics in self.model_performance.items():
                if key.startswith(f"{symbol}_"):
                    model_type = key.split("_")[1]
                    performance_data[model_type] = metrics
            
            if not performance_data:
                # Return mock data if no real data available
                performance_data = {
                    "arima": {"rmse": 0.025, "mae": 0.018, "r2": 0.72},
                    "lstm": {"rmse": 0.022, "mae": 0.016, "r2": 0.78},
                    "gru": {"rmse": 0.023, "mae": 0.017, "r2": 0.75}
                }
            
            return {
                "symbol": symbol,
                "performance": performance_data,
                "last_updated": datetime.now().strftime('%Y-%m-%d %H:%M:%S')
            }
            
        except Exception as e:
            return {"error": f"Error getting model performance: {str(e)}"}
    
    def save_forecast(self, symbol, model_type, forecast_data):
        """Save forecast to file/database"""
        try:
            forecast_key = f"{symbol}_{model_type}_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
            
            # Save to file (in production, use database)
            forecast_file = os.path.join(self.models_dir, f"{forecast_key}.json")
            with open(forecast_file, 'w') as f:
                json.dump(forecast_data, f, indent=2)
            
            return {"message": f"Forecast saved to {forecast_file}"}
        except Exception as e:
            return {"error": f"Error saving forecast: {str(e)}"}
