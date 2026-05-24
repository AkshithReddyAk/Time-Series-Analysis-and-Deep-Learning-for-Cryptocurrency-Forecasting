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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tab,
  Tabs
} from '@mui/material';
import { Download, PictureAsPdf } from '@mui/icons-material';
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

interface Report {
  id: string;
  date: string;
  model: string;
  symbol: string;
  type: string;
  accuracy: number;
  rmse: number;
}

const Reports: React.FC = () => {
  const [selectedSymbol, setSelectedSymbol] = useState('BTC-USD');
  const [selectedReportType, setSelectedReportType] = useState('forecasts');
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const symbols = ['BTC-USD', 'ETH-USD', 'BNB-USD', 'XRP-USD', 'ADA-USD'];
  const reportTypes = [
    { value: 'forecasts', label: 'Forecast Reports' },
    { value: 'performance', label: 'Performance Reports' },
    { value: 'analysis', label: 'Analysis Reports' },
  ];

  // Mock data for demonstration
  const mockReports: Report[] = [
    {
      id: '1',
      date: '2024-01-15',
      model: 'LSTM',
      symbol: 'BTC-USD',
      type: 'forecast',
      accuracy: 0.85,
      rmse: 0.0234
    },
    {
      id: '2',
      date: '2024-01-14',
      model: 'GRU',
      symbol: 'BTC-USD',
      type: 'forecast',
      accuracy: 0.82,
      rmse: 0.0256
    },
    {
      id: '3',
      date: '2024-01-13',
      model: 'ARIMA',
      symbol: 'ETH-USD',
      type: 'forecast',
      accuracy: 0.78,
      rmse: 0.0312
    },
    {
      id: '4',
      date: '2024-01-12',
      model: 'GARCH',
      symbol: 'BTC-USD',
      type: 'analysis',
      accuracy: 0.75,
      rmse: 0.0298
    },
  ];

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleDownloadReport = (reportId: string, format: string) => {
    setLoading(true);
    setError('');

    try {
      // Simulate download
      setTimeout(() => {
        const reportData = mockReports.find(r => r.id === reportId);
        if (reportData) {
          const content = `
            Cryptocurrency Volatility Forecast Report
            =====================================
            
            Date: ${reportData.date}
            Symbol: ${reportData.symbol}
            Model: ${reportData.model}
            Type: ${reportData.type}
            
            Performance Metrics:
            - Accuracy: ${(reportData.accuracy * 100).toFixed(2)}%
            - RMSE: ${reportData.rmse.toFixed(6)}
            
            Generated on: ${new Date().toLocaleString()}
          `;

          const blob = new Blob([content], { type: format === 'pdf' ? 'application/pdf' : 'text/plain' });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `report_${reportData.symbol}_${reportData.model}_${reportData.date}.${format}`;
          a.click();
          window.URL.revokeObjectURL(url);
        }
        setLoading(false);
      }, 1000);
    } catch (err) {
      setError('Failed to download report');
      setLoading(false);
    }
  };

  const handleGenerateReport = () => {
    setLoading(true);
    setError('');

    try {
      // Simulate report generation
      setTimeout(() => {
        setLoading(false);
        // In a real application, this would trigger report generation
      }, 2000);
    } catch (err) {
      setError('Failed to generate report');
      setLoading(false);
    }
  };

  const formatPercentage = (num: number) => {
    return `${(num * 100).toFixed(2)}%`;
  };

  const formatNumber = (num: number) => {
    return num.toFixed(6);
  };

  // Generate chart data for accuracy trends
  const getAccuracyTrendData = () => {
    return mockReports.map(report => ({
      date: report.date,
      accuracy: report.accuracy * 100,
      model: report.model,
    }));
  };

  const filteredReports = mockReports.filter(report => 
    selectedSymbol === 'all' || report.symbol === selectedSymbol
  );

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Reports & Analytics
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
                  <MenuItem value="all">All Symbols</MenuItem>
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
                <InputLabel>Report Type</InputLabel>
                <Select
                  value={selectedReportType}
                  onChange={(e) => setSelectedReportType(e.target.value)}
                  label="Report Type"
                >
                  {reportTypes.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Button
                variant="contained"
                onClick={handleGenerateReport}
                disabled={loading}
                fullWidth
                sx={{ height: '56px' }}
              >
                {loading ? <CircularProgress size={24} /> : 'Generate Report'}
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

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="Report History" />
          <Tab label="Performance Analytics" />
          <Tab label="Export Options" />
        </Tabs>
      </Box>

      {/* Tab Content */}
      {tabValue === 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Report History
                </Typography>
                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Date</TableCell>
                        <TableCell>Symbol</TableCell>
                        <TableCell>Model</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell align="right">Accuracy</TableCell>
                        <TableCell align="right">RMSE</TableCell>
                        <TableCell align="center">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredReports.map((report) => (
                        <TableRow key={report.id}>
                          <TableCell>{report.date}</TableCell>
                          <TableCell>{report.symbol.replace('-USD', '')}</TableCell>
                          <TableCell>{report.model}</TableCell>
                          <TableCell>{report.type}</TableCell>
                          <TableCell align="right">
                            {formatPercentage(report.accuracy)}
                          </TableCell>
                          <TableCell align="right">
                            {formatNumber(report.rmse)}
                          </TableCell>
                          <TableCell align="center">
                            <Button
                              size="small"
                              startIcon={<Download />}
                              onClick={() => handleDownloadReport(report.id, 'csv')}
                              sx={{ mr: 1 }}
                            >
                              CSV
                            </Button>
                            <Button
                              size="small"
                              startIcon={<PictureAsPdf />}
                              onClick={() => handleDownloadReport(report.id, 'pdf')}
                            >
                              PDF
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {tabValue === 1 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Accuracy Trends
                </Typography>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={getAccuracyTrendData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="accuracy"
                      stroke="#8884d8"
                      strokeWidth={2}
                      name="Accuracy (%)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Summary Statistics
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Total Reports
                    </Typography>
                    <Typography variant="h4">
                      {filteredReports.length}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Average Accuracy
                    </Typography>
                    <Typography variant="h4">
                      {formatPercentage(
                        filteredReports.reduce((sum, r) => sum + r.accuracy, 0) / filteredReports.length
                      )}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Best Accuracy
                    </Typography>
                    <Typography variant="h4">
                      {formatPercentage(Math.max(...filteredReports.map(r => r.accuracy)))}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">
                      Average RMSE
                    </Typography>
                    <Typography variant="h4">
                      {formatNumber(
                        filteredReports.reduce((sum, r) => sum + r.rmse, 0) / filteredReports.length
                      )}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {tabValue === 2 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Export Format Options
                </Typography>
                <Typography variant="body2" paragraph>
                  Choose your preferred export format for reports and data:
                </Typography>
                
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Button
                      variant="outlined"
                      fullWidth
                      startIcon={<Download />}
                      sx={{ mb: 2 }}
                    >
                      Export as CSV
                    </Button>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Button
                      variant="outlined"
                      fullWidth
                      startIcon={<PictureAsPdf />}
                      sx={{ mb: 2 }}
                    >
                      Export as PDF
                    </Button>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Button
                      variant="outlined"
                      fullWidth
                      sx={{ mb: 2 }}
                    >
                      Export as Excel
                    </Button>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Button
                      variant="outlined"
                      fullWidth
                      sx={{ mb: 2 }}
                    >
                      Export as JSON
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Scheduled Reports
                </Typography>
                <Typography variant="body2" paragraph>
                  Set up automated report generation:
                </Typography>
                
                <Button variant="contained" fullWidth sx={{ mb: 2 }}>
                  Configure Schedule
                </Button>
                
                <Typography variant="body2" color="textSecondary">
                  Current: No schedule configured
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default Reports;
