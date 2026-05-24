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
  TextField,
  Slider,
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
  ResponsiveContainer
} from 'recharts';

interface TrainingResult {
  message: string;
  symbol: string;
  model_type: string;
  evaluation: {
    mse: number;
    mae: number;
    rmse: number;
    mape: number;
    r2: number;
  };
  forecasts: number[];
  training_history: {
    loss: number[];
    val_loss: number[];
    epochs_trained: number;
  };
}

const ModelTraining: React.FC = () => {
  const [selectedSymbol, setSelectedSymbol] = useState('BTC-USD');
  const [modelType, setModelType] = useState('lstm');
  const [trainingResult, setTrainingResult] = useState<TrainingResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Model parameters
  const [lstmUnits, setLstmUnits] = useState(50);
  const [dropoutRate, setDropoutRate] = useState(0.2);
  const [batchSize, setBatchSize] = useState(32);
  const [epochs, setEpochs] = useState(100);

  const symbols = ['BTC-USD', 'ETH-USD', 'BNB-USD', 'XRP-USD', 'ADA-USD'];
  const models = [
    { value: 'lstm', label: 'LSTM' },
    { value: 'gru', label: 'GRU' },
    { value: 'cnn_lstm', label: 'CNN-LSTM' },
  ];

  const handleTraining = async () => {
    setLoading(true);
    setError('');
    setTrainingResult(null);

    try {
      const token = localStorage.getItem('token');
      const params = {
        units: lstmUnits,
        dropout_rate: dropoutRate,
        batch_size: batchSize,
        epochs: epochs,
      };

      const response = await fetch('/train-dl-model', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          symbol: selectedSymbol,
          model_type: modelType,
          params: params,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setTrainingResult(data);
      } else {
        setError(data.error || 'Training failed');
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

  // Generate training history data for chart
  const getTrainingHistoryData = () => {
    if (!trainingResult?.training_history) return [];

    const { loss, val_loss } = trainingResult.training_history;
    return loss.map((trainLoss, index) => ({
      epoch: index + 1,
      trainLoss: trainLoss,
      valLoss: val_loss[index] || 0,
    }));
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Model Training
      </Typography>

      <Grid container spacing={3}>
        {/* Training Configuration */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Training Configuration
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={12}>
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

                <Grid item xs={12}>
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

                <Grid item xs={12}>
                  <Typography gutterBottom>LSTM Units: {lstmUnits}</Typography>
                  <Slider
                    value={lstmUnits}
                    onChange={(_, value) => setLstmUnits(value as number)}
                    min={10}
                    max={200}
                    step={10}
                    marks
                  />
                </Grid>

                <Grid item xs={12}>
                  <Typography gutterBottom>Dropout Rate: {dropoutRate}</Typography>
                  <Slider
                    value={dropoutRate}
                    onChange={(_, value) => setDropoutRate(value as number)}
                    min={0}
                    max={0.5}
                    step={0.1}
                    marks
                  />
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Batch Size"
                    type="number"
                    value={batchSize}
                    onChange={(e) => setBatchSize(Number(e.target.value))}
                  />
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Epochs"
                    type="number"
                    value={epochs}
                    onChange={(e) => setEpochs(Number(e.target.value))}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Button
                    variant="contained"
                    onClick={handleTraining}
                    disabled={loading}
                    fullWidth
                  >
                    {loading ? <CircularProgress size={24} /> : 'Start Training'}
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Model Information */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Model Information
              </Typography>
              
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography>LSTM Architecture</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body2">
                    Long Short-Term Memory networks are capable of learning long-term dependencies.
                    They use memory cells and gates to control the flow of information,
                    making them ideal for time series forecasting tasks.
                  </Typography>
                </AccordionDetails>
              </Accordion>

              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography>GRU Architecture</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body2">
                    Gated Recurrent Units are simpler than LSTM but often perform similarly.
                    They have fewer parameters and are computationally more efficient,
                    making them suitable for smaller datasets.
                  </Typography>
                </AccordionDetails>
              </Accordion>

              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography>CNN-LSTM Hybrid</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body2">
                    CNN-LSTM combines convolutional layers for feature extraction with
                    LSTM layers for sequence modeling. This architecture can capture
                    both spatial patterns and temporal dependencies in the data.
                  </Typography>
                </AccordionDetails>
              </Accordion>
            </CardContent>
          </Card>
        </Grid>

        {/* Training Results */}
        {trainingResult && (
          <>
            {/* Evaluation Metrics */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Evaluation Metrics
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="textSecondary">
                        Mean Squared Error (MSE)
                      </Typography>
                      <Typography variant="h6">
                        {formatNumber(trainingResult.evaluation.mse)}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="textSecondary">
                        Mean Absolute Error (MAE)
                      </Typography>
                      <Typography variant="h6">
                        {formatNumber(trainingResult.evaluation.mae)}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="textSecondary">
                        Root Mean Squared Error (RMSE)
                      </Typography>
                      <Typography variant="h6">
                        {formatNumber(trainingResult.evaluation.rmse)}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="textSecondary">
                        Mean Absolute Percentage Error (MAPE)
                      </Typography>
                      <Typography variant="h6">
                        {formatPercentage(trainingResult.evaluation.mape)}
                      </Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="body2" color="textSecondary">
                        R² Score
                      </Typography>
                      <Typography variant="h6">
                        {formatNumber(trainingResult.evaluation.r2)}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {/* Training History */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Training History
                  </Typography>
                  <Typography variant="body2" color="textSecondary" gutterBottom>
                    Epochs Trained: {trainingResult.training_history.epochs_trained}
                  </Typography>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={getTrainingHistoryData()}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="epoch" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="trainLoss" stroke="#8884d8" name="Training Loss" />
                      <Line type="monotone" dataKey="valLoss" stroke="#82ca9d" name="Validation Loss" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            {/* Forecast Preview */}
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Sample Forecast (First 10 predictions)
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {trainingResult.forecasts.slice(0, 10).map((forecast, index) => (
                      <Box
                        key={index}
                        sx={{
                          p: 1,
                          border: '1px solid',
                          borderColor: 'grey.300',
                          borderRadius: 1,
                          minWidth: 80,
                          textAlign: 'center',
                        }}
                      >
                        <Typography variant="caption" color="textSecondary">
                          Day {index + 1}
                        </Typography>
                        <Typography variant="body2">
                          {formatNumber(forecast)}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </>
        )}
      </Grid>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
    </Box>
  );
};

export default ModelTraining;
