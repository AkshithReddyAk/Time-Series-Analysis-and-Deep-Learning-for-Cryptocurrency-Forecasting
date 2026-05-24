import pandas as pd
import numpy as np
from statsmodels.tsa.arima.model import ARIMA
from statsmodels.tsa.statespace.sarimax import SARIMAX
from arch import arch_model
from statsmodels.tsa.stattools import adfuller
from statsmodels.tsa.seasonal import seasonal_decompose
import warnings
warnings.filterwarnings('ignore')

class TimeSeriesModels:
    def __init__(self):
        self.models = {}
        self.results = {}
    
    def check_stationarity(self, series):
        """Check if time series is stationary using ADF test"""
        try:
            result = adfuller(series.dropna())
            return {
                'adf_statistic': result[0],
                'p_value': result[1],
                'critical_values': result[4],
                'is_stationary': result[1] < 0.05
            }
        except Exception as e:
            return {"error": f"Error checking stationarity: {str(e)}"}
    
    def decompose_series(self, series, model='additive', period=30):
        """Decompose time series into trend, seasonal, and residual components"""
        try:
            decomposition = seasonal_decompose(series.dropna(), model=model, period=period)
            
            return {
                'trend': decomposition.trend.dropna().tolist(),
                'seasonal': decomposition.seasonal.dropna().tolist(),
                'residual': decomposition.resid.dropna().tolist(),
                'observed': decomposition.observed.dropna().tolist()
            }
        except Exception as e:
            return {"error": f"Error decomposing series: {str(e)}"}
    
    def fit_arima(self, series, order=(1,1,1)):
        """Fit ARIMA model"""
        try:
            model = ARIMA(series.dropna(), order=order)
            fitted_model = model.fit()
            
            return {
                'model': fitted_model,
                'aic': fitted_model.aic,
                'bic': fitted_model.bic,
                'summary': str(fitted_model.summary()),
                'fitted_values': fitted_model.fittedvalues.dropna().tolist(),
                'residuals': fitted_model.resid.dropna().tolist()
            }
        except Exception as e:
            return {"error": f"Error fitting ARIMA model: {str(e)}"}
    
    def fit_sarima(self, series, order=(1,1,1), seasonal_order=(1,1,1,12)):
        """Fit SARIMA model"""
        try:
            model = SARIMAX(series.dropna(), order=order, seasonal_order=seasonal_order)
            fitted_model = model.fit(disp=False)
            
            return {
                'model': fitted_model,
                'aic': fitted_model.aic,
                'bic': fitted_model.bic,
                'summary': str(fitted_model.summary()),
                'fitted_values': fitted_model.fittedvalues.dropna().tolist(),
                'residuals': fitted_model.resid.dropna().tolist()
            }
        except Exception as e:
            return {"error": f"Error fitting SARIMA model: {str(e)}"}
    
    def fit_garch(self, series, p=1, q=1):
        """Fit GARCH model for volatility modeling"""
        try:
            # GARCH models work better on returns
            returns = series.pct_change().dropna() * 100
            
            model = arch_model(returns, vol='Garch', p=p, q=q)
            fitted_model = model.fit(disp='off')
            
            return {
                'model': fitted_model,
                'aic': fitted_model.aic,
                'bic': fitted_model.bic,
                'summary': str(fitted_model.summary()),
                'conditional_volatility': fitted_model.conditional_volatility.tolist(),
                'residuals': fitted_model.resid.dropna().tolist(),
                'params': fitted_model.params.to_dict()
            }
        except Exception as e:
            return {"error": f"Error fitting GARCH model: {str(e)}"}
    
    def forecast_arima(self, model, steps=30):
        """Generate forecasts from ARIMA model"""
        try:
            forecast = model.get_forecast(steps=steps)
            forecast_mean = forecast.predicted_mean
            conf_int = forecast.conf_int()
            
            return {
                'forecast': forecast_mean.tolist(),
                'confidence_intervals': conf_int.values.tolist(),
                'dates': [str(date) for date in forecast_mean.index]
            }
        except Exception as e:
            return {"error": f"Error generating ARIMA forecast: {str(e)}"}
    
    def forecast_sarima(self, model, steps=30):
        """Generate forecasts from SARIMA model"""
        try:
            forecast = model.get_forecast(steps=steps)
            forecast_mean = forecast.predicted_mean
            conf_int = forecast.conf_int()
            
            return {
                'forecast': forecast_mean.tolist(),
                'confidence_intervals': conf_int.values.tolist(),
                'dates': [str(date) for date in forecast_mean.index]
            }
        except Exception as e:
            return {"error": f"Error generating SARIMA forecast: {str(e)}"}
    
    def forecast_garch(self, model, steps=30):
        """Generate volatility forecasts from GARCH model"""
        try:
            forecast = model.forecast(horizon=steps)
            
            return {
                'forecast': forecast.variance.values[-1].tolist(),
                'dates': [f'Day {i+1}' for i in range(steps)]
            }
        except Exception as e:
            return {"error": f"Error generating GARCH forecast: {str(e)}"}
    
    def analyze(self, symbol, model_type='arima'):
        """Comprehensive time series analysis"""
        try:
            # Import data processor to get data
            from data_processor import DataProcessor
            dp = DataProcessor()
            
            if symbol not in dp.processed_data:
                return {"error": f"No data found for symbol {symbol}"}
            
            df = dp.processed_data[symbol]
            series = df['Close']
            
            results = {
                'symbol': symbol,
                'model_type': model_type,
                'stationarity': self.check_stationarity(series),
                'decomposition': self.decompose_series(series)
            }
            
            if model_type == 'arima':
                # Find best ARIMA order (simplified grid search)
                best_aic = float('inf')
                best_order = None
                best_model = None
                
                for p in range(0, 3):
                    for d in range(0, 2):
                        for q in range(0, 3):
                            try:
                                model_result = self.fit_arima(series, order=(p,d,q))
                                if 'aic' in model_result and model_result['aic'] < best_aic:
                                    best_aic = model_result['aic']
                                    best_order = (p,d,q)
                                    best_model = model_result
                            except:
                                continue
                
                if best_model:
                    results['model'] = {
                        'order': best_order,
                        'aic': best_aic,
                        'summary': best_model['summary']
                    }
                    
                    # Generate forecast
                    forecast_result = self.forecast_arima(best_model['model'])
                    results['forecast'] = forecast_result
            
            elif model_type == 'sarima':
                model_result = self.fit_sarima(series)
                if 'model' in model_result:
                    results['model'] = {
                        'aic': model_result['aic'],
                        'summary': model_result['summary']
                    }
                    
                    # Generate forecast
                    forecast_result = self.forecast_sarima(model_result['model'])
                    results['forecast'] = forecast_result
            
            elif model_type == 'garch':
                model_result = self.fit_garch(series)
                if 'model' in model_result:
                    results['model'] = {
                        'aic': model_result['aic'],
                        'summary': model_result['summary'],
                        'params': model_result['params']
                    }
                    
                    # Generate forecast
                    forecast_result = self.forecast_garch(model_result['model'])
                    results['forecast'] = forecast_result
            
            return results
            
        except Exception as e:
            return {"error": f"Error in time series analysis: {str(e)}"}
