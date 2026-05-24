import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Checkbox,
  FormControlLabel,
  CircularProgress,
  Alert,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

interface ComparisonResult {
  symbol: string;
  comparison: {
    [modelType: string]: {
      mse: number;
      mae: number;
      rmse: number;
      mape: number;
      r2: number;
      forecast_sample: number[];
    } | {
      error: string;
    };
  };
  best_model: {
    model: string;
    rmse: number;
    r2: number;
  };
}

const ModelComparison: React.FC = () => {
  const [selectedSymbol, setSelectedSymbol] = useState('BTC-USD');
  const [selectedModels, setSelectedModels] = useState(['arima', 'lstm', 'gru']);
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const symbols = ['BTC-USD', 'ETH-USD', 'BNB-USD', 'XRP-USD', 'ADA-USD'];
  const availableModels = [
    { value: 'arima', label: 'ARIMA' },
    { value: 'sarima', label: 'SARIMA' },
    { value: 'garch', label: 'GARCH' },
    { value: 'lstm', label: 'LSTM' },
    { value: 'gru', label: 'GRU' },
    { value: 'cnn_lstm', label: 'CNN-LSTM' },
  ];

  const handleModelToggle = (modelValue: string) => {
    setSelectedModels(prev => 
      prev.includes(modelValue)
        ? prev.filter(m => m !== modelValue)
        : [...prev, modelValue]
    );
  };

  const handleComparison = async () => {
    if (selectedModels.length === 0) {
      setError('Please select at least one model to compare');
      return;
    }

    setLoading(true);
    setError('');
    setComparisonResult(null);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/compare-models', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          symbol: selectedSymbol,
          models: selectedModels,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setComparisonResult(data);
      } else {
        setError(data.error || 'Comparison failed');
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

  // Generate performance data for bar chart
  const getPerformanceChartData = () => {
    if (!comparisonResult) return [];

    return Object.entries(comparisonResult.comparison)
      .filter(([_, modelData]) => 'mse' in modelData)
      .map(([modelType, modelData]) => ({
        model: modelType.toUpperCase(),
        RMSE: (modelData as any).rmse,
        MAE: (modelData as any).mae,
        R2: (modelData as any).r2,
      }));
  };

  // Generate radar chart data
  const getRadarChartData = () => {
    if (!comparisonResult) return [];

    const metrics = ['RMSE', 'MAE', 'MAPE', 'R²'];
    return metrics.map(metric => {
      const dataPoint: any = { metric };
      
      Object.entries(comparisonResult.comparison)
        .filter(([_, modelData]) => 'mse' in modelData)
        .forEach(([modelType, modelData]) => {
          const modelDataTyped = modelData as any;
          let value = 0;
          
          switch (metric) {
            case 'RMSE':
              value = modelDataTyped.rmse;
              break;
            case 'MAE':
              value = modelDataTyped.mae;
              break;
            case 'MAPE':
              value = modelDataTyped.mape;
              break;
            case 'R²':
              value = modelDataTyped.r2 * 100; // Scale R² for better visualization
              break;
          }
          
          dataPoint[modelType.toUpperCase()] = value;
        });
      
      return dataPoint;
    });
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Model Comparison
      </Typography>

      {/* Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4}>
              <Typography variant="h6" gutterBottom>
                Select Cryptocurrency
              </Typography>
              {symbols.map((symbol) => (
                <Button
                  key={symbol}
                  variant={selectedSymbol === symbol ? 'contained' : 'outlined'}
                  onClick={() => setSelectedSymbol(symbol)}
                  sx={{ mr: 1, mb: 1 }}
                >
                  {symbol.replace('-USD', '')}
                </Button>
              ))}
            </Grid>

            <Grid item xs={12} sm={4}>
              <Typography variant="h6" gutterBottom>
                Select Models
              </Typography>
              <Box>
                {availableModels.map((model) => (
                  <FormControlLabel
                    key={model.value}
                    control={
                      <Checkbox
                        checked={selectedModels.includes(model.value)}
                        onChange={() => handleModelToggle(model.value)}
                      />
                    }
                    label={model.label}
                  />
                ))}
              </Box>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Button
                variant="contained"
                onClick={handleComparison}
                disabled={loading || selectedModels.length === 0}
                fullWidth
                sx={{ height: '56px' }}
              >
                {loading ? <CircularProgress size={24} /> : 'Compare Models'}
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

      {comparisonResult && (
        <Grid container spacing={3}>
          {/* Best Model Summary */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Best Performing Model
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="body2" color="textSecondary">
                      Model
                    </Typography>
                    <Typography variant="h4" color="primary">
                      {comparisonResult.best_model.model.toUpperCase()}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="body2" color="textSecondary">
                      RMSE
                    </Typography>
                    <Typography variant="h4">
                      {formatNumber(comparisonResult.best_model.rmse)}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="body2" color="textSecondary">
                      R² Score
                    </Typography>
                    <Typography variant="h4">
                      {formatNumber(comparisonResult.best_model.r2)}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Performance Metrics Table */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Performance Metrics Comparison
                </Typography>
                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Model</TableCell>
                        <TableCell align="right">MSE</TableCell>
                        <TableCell align="right">MAE</TableCell>
                        <TableCell align="right">RMSE</TableCell>
                        <TableCell align="right">MAPE</TableCell>
                        <TableCell align="right">R²</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {Object.entries(comparisonResult.comparison).map(([modelType, modelData]) => {
                        if ('error' in modelData) {
                          return (
                            <TableRow key={modelType}>
                              <TableCell>{modelType.toUpperCase()}</TableCell>
                              <TableCell colSpan={5} align="center">
                                <Typography color="error">{modelData.error}</Typography>
                              </TableCell>
                            </TableRow>
                          );
                        }
                        
                        const data = modelData as any;
                        return (
                          <TableRow 
                            key={modelType}
                            sx={{ 
                              backgroundColor: modelType === comparisonResult.best_model.model 
                                ? 'primary.light' 
                                : 'inherit' 
                            }}
                          >
                            <TableCell component="th" scope="row">
                              <strong>{modelType.toUpperCase()}</strong>
                            </TableCell>
                            <TableCell align="right">{formatNumber(data.mse)}</TableCell>
                            <TableCell align="right">{formatNumber(data.mae)}</TableCell>
                            <TableCell align="right">{formatNumber(data.rmse)}</TableCell>
                            <TableCell align="right">{formatPercentage(data.mape)}</TableCell>
                            <TableCell align="right">{formatNumber(data.r2)}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Performance Bar Chart */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Performance Comparison (Error Metrics)
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={getPerformanceChartData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="model" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="RMSE" fill="#8884d8" />
                    <Bar dataKey="MAE" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* R² Score Comparison */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  R² Score Comparison
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={getPerformanceChartData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="model" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="R2" fill="#ffc658" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Radar Chart */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Multi-Metric Comparison
                </Typography>
                <ResponsiveContainer width="100%" height={400}>
                  <RadarChart data={getRadarChartData()}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="metric" />
                    <PolarRadiusAxis />
                    {Object.keys(comparisonResult.comparison)
                      .filter(modelType => 'mse' in comparisonResult.comparison[modelType])
                      .map(modelType => (
                        <Radar
                          key={modelType}
                          name={modelType.toUpperCase()}
                          dataKey={modelType.toUpperCase()}
                          stroke={`#${Math.floor(Math.random()*16777215).toString(16)}`}
                          fill={`#${Math.floor(Math.random()*16777215).toString(16)}`}
                          fillOpacity={0.1}
                        />
                      ))}
                    </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default ModelComparison;
