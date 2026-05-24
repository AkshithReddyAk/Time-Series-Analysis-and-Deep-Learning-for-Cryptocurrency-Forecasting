import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  Alert,
  Grid
} from '@mui/material';
import { CloudUpload, Download } from '@mui/icons-material';

const DataUpload: React.FC = () => {
  const [selectedSymbol, setSelectedSymbol] = useState('');
  const [period, setPeriod] = useState('1y');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const symbols = ['BTC-USD', 'ETH-USD', 'BNB-USD', 'XRP-USD', 'ADA-USD', 'SOL-USD', 'DOT-USD'];
  const periods = [
    { value: '1mo', label: '1 Month' },
    { value: '3mo', label: '3 Months' },
    { value: '6mo', label: '6 Months' },
    { value: '1y', label: '1 Year' },
    { value: '2y', label: '2 Years' },
    { value: '5y', label: '5 Years' },
  ];

  const handleFileUpload = async () => {
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/upload-data', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(`File uploaded successfully! ${data.message}`);
        setFile(null);
      } else {
        setError(data.error || 'Upload failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFetchData = async () => {
    if (!selectedSymbol) {
      setError('Please select a cryptocurrency');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/get-crypto-data?symbol=${selectedSymbol}&period=${period}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(`Data fetched successfully for ${selectedSymbol}! Date range: ${data.date_range.start} to ${data.date_range.end}`);
      } else {
        setError(data.error || 'Failed to fetch data');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const downloadSampleCSV = () => {
    const csvContent = `Date,Open,High,Low,Close,Volume
2024-01-01,42000.00,43500.00,41800.00,43200.00,1234567890
2024-01-02,43200.00,44100.00,42800.00,43900.00,1345678901
2024-01-03,43900.00,44500.00,43500.00,44200.00,1456789012`;

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_crypto_data.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Data Management
      </Typography>

      {message && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {message}
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* File Upload Section */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Upload CSV File
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<CloudUpload />}
                  fullWidth
                >
                  Choose CSV File
                  <input
                    type="file"
                    accept=".csv"
                    hidden
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                </Button>
              </Box>

              {file && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="textSecondary">
                    Selected file: {file.name}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Size: {(file.size / 1024 / 1024).toFixed(2)} MB
                  </Typography>
                </Box>
              )}

              <Button
                variant="contained"
                onClick={handleFileUpload}
                disabled={!file || loading}
                fullWidth
              >
                {loading ? <CircularProgress size={24} /> : 'Upload File'}
              </Button>

              <Box sx={{ mt: 2 }}>
                <Button
                  variant="text"
                  onClick={downloadSampleCSV}
                  startIcon={<Download />}
                  size="small"
                >
                  Download Sample CSV
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* API Data Fetch Section */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Fetch from API
              </Typography>

              <FormControl fullWidth sx={{ mb: 2 }}>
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

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Time Period</InputLabel>
                <Select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  label="Time Period"
                >
                  {periods.map((period) => (
                    <MenuItem key={period.value} value={period.value}>
                      {period.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Button
                variant="contained"
                onClick={handleFetchData}
                disabled={!selectedSymbol || loading}
                fullWidth
              >
                {loading ? <CircularProgress size={24} /> : 'Fetch Data'}
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Data Requirements */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Data Requirements
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" gutterBottom>
                    Required Columns:
                  </Typography>
                  <Typography variant="body2" component="div">
                    <ul>
                      <li><strong>Date:</strong> Date of the price data (YYYY-MM-DD format)</li>
                      <li><strong>Open:</strong> Opening price</li>
                      <li><strong>High:</strong> Highest price during the period</li>
                      <li><strong>Low:</strong> Lowest price during the period</li>
                      <li><strong>Close:</strong> Closing price</li>
                      <li><strong>Volume:</strong> Trading volume</li>
                    </ul>
                  </Typography>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" gutterBottom>
                    Data Quality Guidelines:
                  </Typography>
                  <Typography variant="body2" component="div">
                    <ul>
                      <li>Minimum of 100 data points recommended</li>
                      <li>No missing values in required columns</li>
                      <li>Consistent date format throughout the file</li>
                      <li>Numeric values should be properly formatted</li>
                      <li>Daily data is preferred for volatility analysis</li>
                    </ul>
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DataUpload;
