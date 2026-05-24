import pandas as pd
import numpy as np
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, GRU, Dense, Dropout, Conv1D, MaxPooling1D, Flatten
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.callbacks import EarlyStopping, ReduceLROnPlateau
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_squared_error, mean_absolute_error
import warnings
warnings.filterwarnings('ignore')

class DeepLearningModels:
    def __init__(self):
        self.models = {}
        self.scalers = {}
        self.histories = {}
    
    def prepare_sequences(self, data, sequence_length=60, target_column='volatility'):
        """Prepare sequences for deep learning models"""
        try:
            if isinstance(data, pd.DataFrame):
                values = data[target_column].values.reshape(-1, 1)
            else:
                values = data.reshape(-1, 1)
            
            # Scale the data
            scaler = MinMaxScaler(feature_range=(0, 1))
            scaled_values = scaler.fit_transform(values)
            
            # Create sequences
            X, y = [], []
            for i in range(sequence_length, len(scaled_values)):
                X.append(scaled_values[i-sequence_length:i, 0])
                y.append(scaled_values[i, 0])
            
            X, y = np.array(X), np.array(y)
            
            # Reshape for LSTM/GRU [samples, time steps, features]
            X = X.reshape((X.shape[0], X.shape[1], 1))
            
            return X, y, scaler
        except Exception as e:
            raise Exception(f"Error preparing sequences: {str(e)}")
    
    def build_lstm_model(self, input_shape, units=50, dropout_rate=0.2):
        """Build LSTM model"""
        model = Sequential([
            LSTM(units=units, return_sequences=True, input_shape=input_shape),
            Dropout(dropout_rate),
            LSTM(units=units, return_sequences=False),
            Dropout(dropout_rate),
            Dense(units=25),
            Dense(units=1)
        ])
        
        model.compile(optimizer=Adam(learning_rate=0.001), loss='mse', metrics=['mae'])
        return model
    
    def build_gru_model(self, input_shape, units=50, dropout_rate=0.2):
        """Build GRU model"""
        model = Sequential([
            GRU(units=units, return_sequences=True, input_shape=input_shape),
            Dropout(dropout_rate),
            GRU(units=units, return_sequences=False),
            Dropout(dropout_rate),
            Dense(units=25),
            Dense(units=1)
        ])
        
        model.compile(optimizer=Adam(learning_rate=0.001), loss='mse', metrics=['mae'])
        return model
    
    def build_cnn_lstm_model(self, input_shape, lstm_units=50, cnn_filters=64, kernel_size=3):
        """Build CNN-LSTM hybrid model"""
        model = Sequential([
            Conv1D(filters=cnn_filters, kernel_size=kernel_size, activation='relu', input_shape=input_shape),
            MaxPooling1D(pool_size=2),
            Conv1D(filters=cnn_filters//2, kernel_size=kernel_size, activation='relu'),
            MaxPooling1D(pool_size=2),
            LSTM(units=lstm_units, return_sequences=False),
            Dropout(0.2),
            Dense(units=25),
            Dense(units=1)
        ])
        
        model.compile(optimizer=Adam(learning_rate=0.001), loss='mse', metrics=['mae'])
        return model
    
    def train_model(self, X_train, y_train, X_val, y_val, model_type='lstm', params=None):
        """Train deep learning model"""
        try:
            if params is None:
                params = {}
            
            input_shape = (X_train.shape[1], X_train.shape[2])
            
            # Build model based on type
            if model_type == 'lstm':
                model = self.build_lstm_model(input_shape, **params)
            elif model_type == 'gru':
                model = self.build_gru_model(input_shape, **params)
            elif model_type == 'cnn_lstm':
                model = self.build_cnn_lstm_model(input_shape, **params)
            else:
                raise ValueError(f"Unsupported model type: {model_type}")
            
            # Callbacks
            early_stopping = EarlyStopping(monitor='val_loss', patience=10, restore_best_weights=True)
            reduce_lr = ReduceLROnPlateau(monitor='val_loss', factor=0.2, patience=5, min_lr=0.0001)
            
            # Train model
            history = model.fit(
                X_train, y_train,
                validation_data=(X_val, y_val),
                epochs=100,
                batch_size=32,
                callbacks=[early_stopping, reduce_lr],
                verbose=0
            )
            
            return model, history
        except Exception as e:
            raise Exception(f"Error training model: {str(e)}")
    
    def evaluate_model(self, model, X_test, y_test, scaler):
        """Evaluate model performance"""
        try:
            # Make predictions
            predictions = model.predict(X_test)
            
            # Inverse transform to get actual values
            predictions_actual = scaler.inverse_transform(predictions)
            y_test_actual = scaler.inverse_transform(y_test.reshape(-1, 1))
            
            # Calculate metrics
            mse = mean_squared_error(y_test_actual, predictions_actual)
            mae = mean_absolute_error(y_test_actual, predictions_actual)
            rmse = np.sqrt(mse)
            
            # Calculate MAPE (Mean Absolute Percentage Error)
            mape = np.mean(np.abs((y_test_actual - predictions_actual) / y_test_actual)) * 100
            
            # Calculate R² score
            ss_res = np.sum((y_test_actual - predictions_actual) ** 2)
            ss_tot = np.sum((y_test_actual - np.mean(y_test_actual)) ** 2)
            r2 = 1 - (ss_res / ss_tot)
            
            return {
                'mse': float(mse),
                'mae': float(mae),
                'rmse': float(rmse),
                'mape': float(mape),
                'r2': float(r2),
                'predictions': predictions_actual.flatten().tolist(),
                'actual': y_test_actual.flatten().tolist()
            }
        except Exception as e:
            raise Exception(f"Error evaluating model: {str(e)}")
    
    def forecast(self, model, last_sequence, scaler, steps=30):
        """Generate future forecasts"""
        try:
            forecasts = []
            current_sequence = last_sequence.copy()
            
            for _ in range(steps):
                # Reshape for prediction
                input_seq = current_sequence.reshape((1, current_sequence.shape[0], current_sequence.shape[1]))
                
                # Make prediction
                pred = model.predict(input_seq, verbose=0)
                forecasts.append(pred[0, 0])
                
                # Update sequence
                current_sequence = np.roll(current_sequence, -1, axis=0)
                current_sequence[-1, 0] = pred[0, 0]
            
            # Inverse transform to get actual values
            forecasts = np.array(forecasts).reshape(-1, 1)
            forecasts_actual = scaler.inverse_transform(forecasts)
            
            return forecasts_actual.flatten().tolist()
        except Exception as e:
            raise Exception(f"Error generating forecasts: {str(e)}")
    
    def train(self, symbol, model_type='lstm', params=None):
        """Main training function"""
        try:
            # Import data processor to get data
            from data_processor import DataProcessor
            dp = DataProcessor()
            
            if symbol not in dp.processed_data:
                return {"error": f"No data found for symbol {symbol}"}
            
            df = dp.processed_data[symbol]
            
            # Prepare sequences
            X, y, scaler = self.prepare_sequences(df, target_column='volatility')
            
            # Split data
            train_size = int(len(X) * 0.8)
            val_size = int(len(X) * 0.1)
            
            X_train, X_val, X_test = X[:train_size], X[train_size:train_size+val_size], X[train_size+val_size:]
            y_train, y_val, y_test = y[:train_size], y[train_size:train_size+val_size], y[train_size+val_size:]
            
            # Train model
            model, history = self.train_model(X_train, y_train, X_val, y_val, model_type, params)
            
            # Evaluate model
            evaluation = self.evaluate_model(model, X_test, y_test, scaler)
            
            # Generate forecasts
            last_sequence = X_test[-1]
            forecasts = self.forecast(model, last_sequence, scaler, steps=30)
            
            # Store model and scaler
            model_key = f"{symbol}_{model_type}"
            self.models[model_key] = model
            self.scalers[model_key] = scaler
            self.histories[model_key] = history
            
            return {
                "message": f"{model_type.upper()} model trained successfully",
                "symbol": symbol,
                "model_type": model_type,
                "evaluation": evaluation,
                "forecasts": forecasts,
                "training_history": {
                    "loss": history.history['loss'][-10:],  # Last 10 epochs
                    "val_loss": history.history['val_loss'][-10:],
                    "epochs_trained": len(history.history['loss'])
                }
            }
            
        except Exception as e:
            return {"error": f"Error training {model_type} model: {str(e)}"}
    
    def get_model(self, symbol, model_type):
        """Get trained model"""
        model_key = f"{symbol}_{model_type}"
        return self.models.get(model_key), self.scalers.get(model_key)
