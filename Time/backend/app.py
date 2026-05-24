from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
import os
from datetime import timedelta

from data_processor import DataProcessor
from time_series_models import TimeSeriesModels
from deep_learning_models import DeepLearningModels
from volatility_forecaster import VolatilityForecaster

app = Flask(__name__)
app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)
jwt = JWTManager(app)
CORS(app)

# Initialize modules
data_processor = DataProcessor()
ts_models = TimeSeriesModels()
dl_models = DeepLearningModels()
forecaster = VolatilityForecaster()

@app.route('/')
def home():
    return jsonify({"message": "Cryptocurrency Volatility Forecasting API"})

@app.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')
        
        # Simple authentication (in production, use proper database)
        if username and password:
            access_token = create_access_token(identity=username)
            return jsonify({
                "access_token": access_token,
                "user": {"username": username, "role": "user"}
            })
        else:
            return jsonify({"error": "Invalid credentials"}), 401
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/upload-data', methods=['POST'])
@jwt_required()
def upload_data():
    try:
        if 'file' not in request.files:
            return jsonify({"error": "No file uploaded"}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({"error": "No file selected"}), 400
        
        # Process uploaded CSV file
        result = data_processor.process_uploaded_file(file)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/get-crypto-data', methods=['GET'])
@jwt_required()
def get_crypto_data():
    try:
        symbol = request.args.get('symbol', 'BTC-USD')
        period = request.args.get('period', '1y')
        
        data = data_processor.fetch_crypto_data(symbol, period)
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/preprocess-data', methods=['POST'])
@jwt_required()
def preprocess_data():
    try:
        data = request.get_json()
        symbol = data.get('symbol')
        
        result = data_processor.preprocess_data(symbol)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/time-series-analysis', methods=['POST'])
@jwt_required()
def time_series_analysis():
    try:
        data = request.get_json()
        symbol = data.get('symbol')
        model_type = data.get('model_type', 'arima')
        
        result = ts_models.analyze(symbol, model_type)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/train-dl-model', methods=['POST'])
@jwt_required()
def train_dl_model():
    try:
        data = request.get_json()
        symbol = data.get('symbol')
        model_type = data.get('model_type', 'lstm')
        params = data.get('params', {})
        
        result = dl_models.train(symbol, model_type, params)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/forecast-volatility', methods=['POST'])
@jwt_required()
def forecast_volatility():
    try:
        data = request.get_json()
        symbol = data.get('symbol')
        model_type = data.get('model_type')
        horizon = data.get('horizon', 30)
        
        result = forecaster.forecast(symbol, model_type, horizon)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/compare-models', methods=['POST'])
@jwt_required()
def compare_models():
    try:
        data = request.get_json()
        symbol = data.get('symbol')
        models = data.get('models', ['arima', 'lstm', 'gru'])
        
        result = forecaster.compare_models(symbol, models)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/get-dashboard-data', methods=['GET'])
@jwt_required()
def get_dashboard_data():
    try:
        symbol = request.args.get('symbol', 'BTC-USD')
        
        # Get comprehensive dashboard data
        dashboard_data = {
            'overview': data_processor.get_overview_data(symbol),
            'volatility': data_processor.get_volatility_metrics(symbol),
            'recent_forecasts': forecaster.get_recent_forecasts(symbol),
            'model_performance': forecaster.get_model_performance(symbol)
        }
        
        return jsonify(dashboard_data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
