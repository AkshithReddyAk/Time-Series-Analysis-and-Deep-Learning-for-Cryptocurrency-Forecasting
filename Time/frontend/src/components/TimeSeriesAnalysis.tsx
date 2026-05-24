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
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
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

interface AnalysisResult {
  symbol: string;
  model_type: string;
  stationarity: {
    adf_statistic: number;
    p_value: number;
    is_stationary: boolean;
  };
  decomposition: {
    trend: number[];
    seasonal: number[];
    residual: number[];
  };
  model?: {
    aic: number;
    summary: string;
  };
  forecast?: {
    forecast: number[];
    confidence_intervals: number[][];
    dates: string[];
  };
}

const TimeSeriesAnalysis: React.FC = () => {
  const [selectedSymbol, setSelectedSymbol] = useState('BTC-USD');
  const [modelType, setModelType] = useState('arima');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const symbols = ['BTC-USD', 'ETH-USD', 'BNB-USD', 'XRP-USD', 'ADA-USD'];
  const models = [
    { value: 'arima', label: 'ARIMA' },
    { value: 'sarima', label: 'SARIMA' },
    { value: 'garch', label: 'GARCH' },
  ];

  const handleAnalysis = async () => {
    setLoading(true);
    setError('');
    setAnalysisResult(null);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/time-series-analysis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          symbol: selectedSymbol,
          model_type: modelType,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setAnalysisResult(data);
      } else {
        setError(data.error || 'Analysis failed');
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

  // Generate chart data from decomposition results
  const getDecompositionData = () => {
    if (!analysisResult?.decomposition) return [];

    const maxLength = Math.max(
      analysisResult.decomposition.trend.length,
      analysisResult.decomposition.seasonal.length,
      analysisResult.decomposition.residual.length
    );

    return Array.from({ length: Math.min(maxLength, 100) }, (_, i) => ({
      index: i,
      trend: analysisResult.decomposition.trend[i] || 0,
      seasonal: analysisResult.decomposition.seasonal[i] || 0,
      residual: analysisResult.decomposition.residual[i] || 0,
    }));
  };

  // Generate forecast data
  const getForecastData = () => {
    if (!analysisResult?.forecast) return [];

    return analysisResult.forecast.dates.map((date, i) => ({
      date: date,
      forecast: analysisResult.forecast?.forecast[i] || 0,
      lower: analysisResult.forecast?.confidence_intervals[i]?.[0] || 0,
      upper: analysisResult.forecast?.confidence_intervals[i]?.[1] || 0,
    }));
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Time Series Analysis
      </Typography>

      {/* Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4}>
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

            <Grid item xs={12} sm={4}>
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

            <Grid item xs={12} sm={4}>
              <Button
                variant="contained"
                onClick={handleAnalysis}
                disabled={loading}
                fullWidth
                sx={{ height: '56px' }}
              >
                {loading ? <CircularProgress size={24} /> : 'Run Analysis'}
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

      {analysisResult && (
        <Grid container spacing={3}>
          {/* Stationarity Test Results */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Stationarity Test (ADF)
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      ADF Statistic
                    </Typography>
                    <Typography variant="h6">
                      {formatNumber(analysisResult.stationarity.adf_statistic)}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      P-Value
                    </Typography>
                    <Typography variant="h6">
                      {formatNumber(analysisResult.stationarity.p_value)}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography
                      variant="h6"
                      color={analysisResult.stationarity.is_stationary ? 'success.main' : 'error.main'}
                    >
                      Series is {analysisResult.stationarity.is_stationary ? 'Stationary' : 'Non-Stationary'}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Model Information */}
          {analysisResult.model && (
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Model Information ({modelType.toUpperCase()})
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <Typography variant="body2" color="textSecondary">
                        AIC (Akaike Information Criterion)
                      </Typography>
                      <Typography variant="h6">
                        {formatNumber(analysisResult.model.aic)}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Time Series Decomposition */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Time Series Decomposition
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={getDecompositionData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="index" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="trend" stroke="#8884d8" name="Trend" />
                    <Line type="monotone" dataKey="seasonal" stroke="#82ca9d" name="Seasonal" />
                    <Line type="monotone" dataKey="residual" stroke="#ffc658" name="Residual" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Forecast Results */}
          {analysisResult.forecast && (
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Forecast Results
                  </Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={getForecastData()}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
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
                        stroke="#ff7300"
                        fill="#ff7300"
                        fillOpacity={0.6}
                        name="Forecast"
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

          {/* Model Summary */}
          {analysisResult.model && (
            <Grid item xs={12}>
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="h6">Model Summary</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box
                    component="pre"
                    sx={{
                      backgroundColor: 'grey.900',
                      padding: 2,
                      borderRadius: 1,
                      overflow: 'auto',
                      maxHeight: 400,
                      fontSize: '0.875rem',
                    }}
                  >
                    {analysisResult.model.summary}
                  </Box>
                </AccordionDetails>
              </Accordion>
            </Grid>
          )}
        </Grid>
      )}
    </Box>
  );
};

export default TimeSeriesAnalysis;
