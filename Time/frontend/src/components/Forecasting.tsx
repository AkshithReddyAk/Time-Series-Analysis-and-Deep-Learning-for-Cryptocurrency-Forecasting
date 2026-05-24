import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  Alert,
  Grid,
  TextField
} from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

interface ForecastResult {
  symbol: string;
  model_type: string;
  horizon: number;
  volatility_forecast: number[];
  dates: string[];
  price_forecast?: number[];
  confidence_intervals?: number[][];
}

const Forecasting: React.FC = () => {
  const [selectedSymbol, setSelectedSymbol] = useState('BTC-USD');
  const [modelType, setModelType] = useState('lstm');
  const [horizon, setHorizon] = useState(30);
  const [forecastResult, setForecastResult] = useState<ForecastResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const symbols = ['BTC-USD', 'ETH-USD', 'BNB-USD', 'XRP-USD', 'ADA-USD'];
  const models = [
    { value: 'arima', label: 'ARIMA' },
    { value: 'sarima', label: 'SARIMA' },
    { value: 'garch', label: 'GARCH' },
    { value: 'lstm', label: 'LSTM' },
    { value: 'gru', label: 'GRU' },
    { value: 'cnn_lstm', label: 'CNN-LSTM' },
  ];

  const handleForecast = async () => {
    setLoading(true);
    setError('');
    setForecastResult(null);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/forecast-volatility', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          symbol: selectedSymbol,
          model_type: modelType,
          horizon: horizon,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setForecastResult(data);
      } else {
        setError(data.error || 'Forecast failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num: number) => {
    return num.toFixed(6);
  };

  const formatPercentage = (num: number) => {
    return `${num.toFixed(2)}%`;
  };

  // Generate forecast data for chart
  const getForecastChartData = () => {
    if (!forecastResult) return [];

    return forecastResult.dates.map((date, index) => ({
      date: date,
      volatility: forecastResult.volatility_forecast[index] || 0,
      price: forecastResult.price_forecast?.[index] || 0,
    }));
  };

  // Generate confidence interval data for chart
  const getConfidenceChartData = () => {
    if (!forecastResult?.confidence_intervals) return [];

    return forecastResult.dates.map((date, index) => ({
      date: date,
      upper: forecastResult.confidence_intervals?.[index]?.[1] || 0,
      forecast: forecastResult.price_forecast?.[index] || 0,
      lower: forecastResult.confidence_intervals?.[index]?.[0] || 0,
    }));
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Volatility Forecasting
      </Typography>

      {/* Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth>
                <InputLabel>Cryptocurrency</InputLabel>
                <Select
                  value={selectedSymbol}
                  onChange={(e) => setSelectedSymbol(e.target.value)}
                  label="Cryptocurrency"
                >
                  {symbols.map((symbol) => (
                    <MenuItem key={symbol} value={symbol}>
                      {symbol.replace('-USD', '')}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={3}>
              <FormControl fullWidth>
                <InputLabel>Model Type</InputLabel>
                <Select
                  value={modelType}
                  onChange={(e) => setModelType(e.target.value)}
                  label="Model Type"
                >
                  {models.map((model) => (
                    <MenuItem key={model.value} value={model.value}>
                      {model.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={3}>
              <TextField
                fullWidth
                label="Forecast Horizon (days)"
                type="number"
                value={horizon}
                onChange={(e) => setHorizon(Number(e.target.value))}
                inputProps={{ min: 1, max: 365 }}
              />
            </Grid>

            <Grid item xs={12} sm={3}>
              <Button
                variant="contained"
                onClick={handleForecast}
                disabled={loading}
                fullWidth
                sx={{ height: '56px' }}
              >
                {loading ? <CircularProgress size={24} /> : 'Generate Forecast'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {forecastResult && (
        <Grid container spacing={3}>
          {/* Forecast Summary */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Forecast Summary
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Symbol
                    </Typography>
                    <Typography variant="h6">
                      {forecastResult.symbol.replace('-USD', '')}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Model
                    </Typography>
                    <Typography variant="h6">
                      {forecastResult.model_type.toUpperCase()}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Forecast Horizon
                    </Typography>
                    <Typography variant="h6">
                      {forecastResult.horizon} days
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Average Volatility
                    </Typography>
                    <Typography variant="h6">
                      {formatPercentage(
                        (forecastResult.volatility_forecast.reduce((a, b) => a + b, 0) / 
                         forecastResult.volatility_forecast.length) * 100
                      )}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Volatility Statistics */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Volatility Statistics
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Min Volatility
                    </Typography>
                    <Typography variant="h6">
                      {formatPercentage(Math.min(...forecastResult.volatility_forecast) * 100)}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Max Volatility
                    </Typography>
                    <Typography variant="h6">
                      {formatPercentage(Math.max(...forecastResult.volatility_forecast) * 100)}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Volatility Range
                    </Typography>
                    <Typography variant="h6">
                      {formatPercentage(
                        (Math.max(...forecastResult.volatility_forecast) - 
                         Math.min(...forecastResult.volatility_forecast)) * 100
                      )}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Volatility Std Dev
                    </Typography>
                    <Typography variant="h6">
                      {formatPercentage(
                        Math.sqrt(
                          forecastResult.volatility_forecast.reduce((sum, val) => {
                            const mean = forecastResult.volatility_forecast.reduce((a, b) => a + b, 0) / 
                                        forecastResult.volatility_forecast.length;
                            return sum + Math.pow(val - mean, 2);
                          }, 0) / forecastResult.volatility_forecast.length
                        ) * 100
                      )}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Volatility Forecast Chart */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Volatility Forecast
                </Typography>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={getForecastChartData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="volatility"
                      stroke="#ff7300"
                      strokeWidth={2}
                      name="Volatility Forecast"
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Price Forecast with Confidence Intervals */}
          {forecastResult.price_forecast && forecastResult.confidence_intervals && (
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Price Forecast with Confidence Intervals
                  </Typography>
                  <ResponsiveContainer width="100%" height={400}>
                    <AreaChart data={getConfidenceChartData()}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="date" 
                        angle={-45}
                        textAnchor="end"
                        height={80}
                      />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="upper"
                        stackId="1"
                        stroke="#8884d8"
                        fill="#8884d8"
                        fillOpacity={0.1}
                        name="Upper Bound"
                      />
                      <Area
                        type="monotone"
                        dataKey="forecast"
                        stackId="2"
                        stroke="#00bcd4"
                        fill="#00bcd4"
                        fillOpacity={0.6}
                        name="Price Forecast"
                      />
                      <Area
                        type="monotone"
                        dataKey="lower"
                        stackId="3"
                        stroke="#8884d8"
                        fill="#8884d8"
                        fillOpacity={0.1}
                        name="Lower Bound"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Forecast Values Table */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Forecast Values (First 15 days)
                </Typography>
                <Box sx={{ overflowX: 'auto' }}>
                  <Grid container spacing={1}>
                    {forecastResult.dates.slice(0, 15).map((date, index) => (
                      <Grid item key={index} xs={12} sm={6} md={4} lg={3}>
                        <Box
                          sx={{
                            p: 1,
                            border: '1px solid',
                            borderColor: 'grey.300',
                            borderRadius: 1,
                            textAlign: 'center',
                          }}
                        >
                          <Typography variant="caption" color="textSecondary">
                            {date}
                          </Typography>
                          <Typography variant="body2">
                            Vol: {formatPercentage(forecastResult.volatility_forecast[index] * 100)}
                          </Typography>
                          {forecastResult.price_forecast && (
                            <Typography variant="body2">
                              Price: ${formatNumber(forecastResult.price_forecast[index])}
                            </Typography>
                          )}
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default Forecasting;
