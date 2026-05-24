# Quick Start Guide

## Overview

This guide will help you get the Cryptocurrency Volatility Forecasting System running in minutes.

## Prerequisites

- Python 3.8+
- Node.js 16+
- Git

## 1. Clone and Setup

```bash
# Clone the repository
git clone <repository-url>
cd Time

# Create virtual environment for backend
cd backend
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt
```

## 2. Backend Setup

```bash
# Copy environment file
cp .env.example .env

# Edit .env file with your settings
# Set SECRET_KEY and JWT_SECRET_KEY
# Configure database if needed

# Start the backend server
python app.py
```

The backend will be available at `http://localhost:5000`

## 3. Frontend Setup

```bash
# Open new terminal and navigate to frontend
cd frontend

# Install Node.js dependencies
npm install

# Start the development server
npm start
```

The frontend will be available at `http://localhost:3000`

## 4. First Login

1. Open your browser and go to `http://localhost:3000`
2. Use any username/password for initial login (demo mode)
3. You'll be redirected to the dashboard

## 5. Upload Sample Data

1. Navigate to the **Data Upload** page
2. Download the sample CSV file or use the provided `data/sample_crypto_data.csv`
3. Upload the file using the interface
4. Alternatively, use the **Fetch from API** option with symbol "BTC-USD"

## 6. Run Analysis

1. Go to **Time Series Analysis** page
2. Select "BTC-USD" as the cryptocurrency
3. Choose "ARIMA" as the model type
4. Click **Run Analysis**
5. View the results including stationarity tests and decomposition

## 7. Train Deep Learning Model

1. Navigate to **Model Training** page
2. Select "BTC-USD" and "LSTM" model
3. Adjust parameters if desired (defaults work well)
4. Click **Start Training**
5. Monitor training progress and view evaluation metrics

## 8. Generate Forecasts

1. Go to **Forecasting** page
2. Select your trained model (e.g., LSTM)
3. Set forecast horizon (30 days default)
4. Click **Generate Forecast**
5. View volatility predictions with confidence intervals

## 9. Compare Models

1. Navigate to **Model Comparison** page
2. Select multiple models (ARIMA, LSTM, GRU)
3. Click **Compare Models**
4. View performance metrics and best model recommendation

## 10. Generate Reports

1. Go to **Reports** page
2. Select report type and format
3. Download reports in CSV or PDF format
4. View performance analytics and trends

## Key Features

### Dashboard
- Real-time cryptocurrency overview
- Volatility metrics and trends
- Interactive charts and visualizations

### Data Management
- CSV file upload with validation
- API data fetching from Yahoo Finance
- Data preprocessing and feature engineering

### Analysis Tools
- Traditional time series models (ARIMA, SARIMA, GARCH)
- Deep learning models (LSTM, GRU, CNN-LSTM)
- Stationarity testing and decomposition

### Forecasting
- Multi-step ahead predictions
- Confidence intervals
- Model comparison and selection

### Reporting
- Performance metrics (RMSE, MAE, MAPE, R²)
- Export capabilities (CSV, PDF)
- Historical forecast tracking

## Troubleshooting

### Common Issues

**Backend won't start:**
```bash
# Check if port 5000 is available
netstat -an | grep 5000

# Kill existing process if needed
# On Windows: taskkill /PID <PID> /F
# On macOS/Linux: kill -9 <PID>
```

**Frontend build errors:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Database connection errors:**
- Check `.env` file configuration
- Ensure database server is running
- Verify connection credentials

**Model training fails:**
- Ensure sufficient data is uploaded
- Check available system memory
- Reduce batch size or epochs if needed

### Getting Help

1. Check the [API Documentation](docs/API_DOCUMENTATION.md)
2. Review the [Deployment Guide](docs/DEPLOYMENT_GUIDE.md)
3. Check logs for error messages
4. Verify all dependencies are installed

## Next Steps

### Production Deployment
- Set up PostgreSQL database
- Configure SSL certificates
- Deploy with Nginx/Gunicorn
- Set up monitoring and backups

### Advanced Features
- Add more cryptocurrencies
- Implement real-time data streaming
- Add sentiment analysis
- Create automated trading strategies

### Customization
- Modify model architectures
- Add new technical indicators
- Create custom evaluation metrics
- Implement additional visualization types

## System Requirements

### Minimum Requirements
- **RAM**: 4GB
- **Storage**: 10GB
- **CPU**: 2 cores
- **OS**: Windows 10, macOS 10.14, Ubuntu 18.04+

### Recommended Requirements
- **RAM**: 8GB+
- **Storage**: 50GB+
- **CPU**: 4+ cores
- **GPU**: NVIDIA GPU with CUDA (for faster training)

## Data Sources

### Supported Exchanges
- Yahoo Finance (default, free)
- Binance API (requires API key)
- CoinGecko API (requires API key)

### Data Format
Required columns for CSV uploads:
- Date (YYYY-MM-DD format)
- Open, High, Low, Close prices
- Volume (trading volume)

## Security Notes

- Change default secret keys in production
- Use HTTPS in production
- Implement rate limiting
- Regular security updates
- Backup your data regularly

## Performance Tips

1. **Data Size**: Use at least 6 months of historical data
2. **Model Selection**: LSTM generally performs best for crypto volatility
3. **Hardware**: GPU acceleration significantly speeds up training
4. **Caching**: Enable Redis caching for better API response times
5. **Monitoring**: Track system resources during training

Enjoy using the Cryptocurrency Volatility Forecasting System!
