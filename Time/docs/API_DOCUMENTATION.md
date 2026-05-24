# API Documentation

## Cryptocurrency Volatility Forecasting System API

### Base URL
```
http://localhost:5000
```

### Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Endpoints

### Authentication

#### POST /login
Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "access_token": "string",
  "user": {
    "username": "string",
    "role": "string"
  }
}
```

### Data Management

#### POST /upload-data
Upload CSV file with cryptocurrency data.

**Headers:**
- Authorization: Bearer <token>
- Content-Type: multipart/form-data

**Request Body:**
- file: CSV file

**Response:**
```json
{
  "message": "string",
  "symbol": "string",
  "shape": [rows, columns],
  "columns": ["column1", "column2", ...],
  "date_range": {
    "start": "YYYY-MM-DD",
    "end": "YYYY-MM-DD"
  }
}
```

#### GET /get-crypto-data
Fetch cryptocurrency data from Yahoo Finance.

**Headers:**
- Authorization: Bearer <token>

**Query Parameters:**
- symbol: Cryptocurrency symbol (default: BTC-USD)
- period: Time period (default: 1y)

**Response:**
```json
{
  "symbol": "string",
  "data": [...],
  "shape": [rows, columns],
  "date_range": {
    "start": "YYYY-MM-DD",
    "end": "YYYY-MM-DD"
  }
}
```

#### POST /preprocess-data
Preprocess cryptocurrency data for modeling.

**Headers:**
- Authorization: Bearer <token>
- Content-Type: application/json

**Request Body:**
```json
{
  "symbol": "string"
}
```

**Response:**
```json
{
  "message": "string",
  "shape": [rows, columns],
  "sequences": {
    "train_size": number,
    "test_size": number,
    "sequence_length": number
  },
  "features": ["feature1", "feature2", ...],
  "statistics": {
    "mean_volatility": number,
    "std_volatility": number,
    "min_volatility": number,
    "max_volatility": number
  }
}
```

### Time Series Analysis

#### POST /time-series-analysis
Perform time series analysis using traditional statistical models.

**Headers:**
- Authorization: Bearer <token>
- Content-Type: application/json

**Request Body:**
```json
{
  "symbol": "string",
  "model_type": "arima|sarima|garch"
}
```

**Response:**
```json
{
  "symbol": "string",
  "model_type": "string",
  "stationarity": {
    "adf_statistic": number,
    "p_value": number,
    "critical_values": {...},
    "is_stationary": boolean
  },
  "decomposition": {
    "trend": [...],
    "seasonal": [...],
    "residual": [...],
    "observed": [...]
  },
  "model": {
    "order": [...],
    "aic": number,
    "summary": "string"
  },
  "forecast": {
    "forecast": [...],
    "confidence_intervals": [...],
    "dates": [...]
  }
}
```

### Deep Learning Models

#### POST /train-dl-model
Train deep learning model for volatility forecasting.

**Headers:**
- Authorization: Bearer <token>
- Content-Type: application/json

**Request Body:**
```json
{
  "symbol": "string",
  "model_type": "lstm|gru|cnn_lstm",
  "params": {
    "units": number,
    "dropout_rate": number,
    "batch_size": number,
    "epochs": number
  }
}
```

**Response:**
```json
{
  "message": "string",
  "symbol": "string",
  "model_type": "string",
  "evaluation": {
    "mse": number,
    "mae": number,
    "rmse": number,
    "mape": number,
    "r2": number,
    "predictions": [...],
    "actual": [...]
  },
  "forecasts": [...],
  "training_history": {
    "loss": [...],
    "val_loss": [...],
    "epochs_trained": number
  }
}
```

### Volatility Forecasting

#### POST /forecast-volatility
Generate volatility forecasts using trained models.

**Headers:**
- Authorization: Bearer <token>
- Content-Type: application/json

**Request Body:**
```json
{
  "symbol": "string",
  "model_type": "string",
  "horizon": number
}
```

**Response:**
```json
{
  "symbol": "string",
  "model_type": "string",
  "horizon": number,
  "volatility_forecast": [...],
  "dates": [...],
  "price_forecast": [...],
  "confidence_intervals": [...]
}
```

#### POST /compare-models
Compare performance of multiple models.

**Headers:**
- Authorization: Bearer <token>
- Content-Type: application/json

**Request Body:**
```json
{
  "symbol": "string",
  "models": ["arima", "lstm", "gru", ...]
}
```

**Response:**
```json
{
  "symbol": "string",
  "comparison": {
    "model_type": {
      "mse": number,
      "mae": number,
      "rmse": number,
      "mape": number,
      "r2": number,
      "forecast_sample": [...]
    }
  },
  "best_model": {
    "model": "string",
    "rmse": number,
    "r2": number
  },
  "models_tested": [...]
}
```

### Dashboard

#### GET /get-dashboard-data
Get comprehensive dashboard data for a symbol.

**Headers:**
- Authorization: Bearer <token>

**Query Parameters:**
- symbol: Cryptocurrency symbol (default: BTC-USD)

**Response:**
```json
{
  "overview": {
    "current_price": number,
    "price_change": number,
    "price_change_percent": number,
    "volume": number,
    "market_cap": number,
    "volatility_20d": number,
    "volatility_60d": number,
    "date_range": {...}
  },
  "volatility": {
    "daily_volatility": number,
    "annualized_volatility": number,
    "rolling_volatility_20d": [...],
    "rolling_volatility_60d": [...],
    "volatility_trend": "increasing|decreasing",
    "high_volatility_periods": number,
    "low_volatility_periods": number
  },
  "recent_forecasts": [...],
  "model_performance": {...}
}
```

## Error Responses

All endpoints may return error responses:

```json
{
  "error": "Error message description"
}
```

Common HTTP status codes:
- 200: Success
- 400: Bad Request
- 401: Unauthorized
- 404: Not Found
- 500: Internal Server Error

## Data Formats

### CSV Upload Format
Required columns for CSV upload:
- Date: Date in YYYY-MM-DD format
- Open: Opening price
- High: Highest price
- Low: Lowest price
- Close: Closing price
- Volume: Trading volume

### Supported Cryptocurrencies
- BTC-USD (Bitcoin)
- ETH-USD (Ethereum)
- BNB-USD (Binance Coin)
- XRP-USD (Ripple)
- ADA-USD (Cardano)
- SOL-USD (Solana)
- DOT-USD (Polkadot)

### Time Periods
- 1mo: 1 month
- 3mo: 3 months
- 6mo: 6 months
- 1y: 1 year
- 2y: 2 years
- 5y: 5 years

## Rate Limiting
- API requests are limited to 100 requests per hour per user
- File uploads are limited to 10MB per file
- Training operations are limited to 5 concurrent jobs per user

## WebSocket Support
Real-time data streaming is available via WebSocket:
```
ws://localhost:5000/ws
```

WebSocket messages:
```json
{
  "type": "price_update|forecast_update|training_progress",
  "data": {...}
}
```
