# Cryptocurrency Volatility Forecasting System

A comprehensive system for forecasting cryptocurrency price volatility using time series analysis and deep learning models.

## Project Structure

```
Time/
├── backend/          # Flask API and ML models
├── frontend/         # React dashboard
├── data/            # Cryptocurrency datasets
├── models/          # Trained model files
└── docs/            # Documentation
```

## Features

- **Data Collection**: Import historical crypto data from CSV files or APIs
- **Time Series Analysis**: ARIMA, SARIMA, GARCH models
- **Deep Learning**: LSTM, GRU, CNN-LSTM models
- **Volatility Forecasting**: Short-term and long-term predictions
- **Interactive Dashboard**: Real-time visualizations and model comparison
- **User Authentication**: Secure login system with role-based access

## Technology Stack

- **Frontend**: React, TailwindCSS, Plotly.js
- **Backend**: Python, Flask
- **ML/DL**: TensorFlow, Keras, Statsmodels
- **Database**: SQLite/PostgreSQL
- **APIs**: Binance, CoinGecko

## Getting Started

### Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn

### Installation

1. Clone the repository
2. Set up the backend:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```
3. Set up the frontend:
   ```bash
   cd frontend
   npm install
   ```

### Running the Application

1. Start the backend server:
   ```bash
   cd backend
   python app.py
   ```

2. Start the frontend development server:
   ```bash
   cd frontend
   npm start
   ```

## Usage

1. **Login**: Access the dashboard with your credentials
2. **Upload Data**: Import cryptocurrency data or select from available datasets
3. **Analyze**: Perform time series analysis and explore patterns
4. **Train Models**: Select and train deep learning models
5. **Forecast**: Generate volatility predictions with confidence intervals
6. **Compare**: Evaluate model performance and export reports

## Contributing

Please read the contributing guidelines and submit pull requests for any improvements.

## License

This project is licensed under the MIT License.
