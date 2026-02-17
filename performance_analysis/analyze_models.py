"""
Performance Analysis for DealGoat ML Models
Generates comprehensive performance reports and visualizations
"""

import os
import pickle
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use('Agg')  # Non-interactive backend for server environments
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import (
    mean_absolute_error, mean_squared_error, r2_score,
    confusion_matrix, classification_report, accuracy_score,
    precision_score, recall_score, f1_score, roc_curve, auc
)
import json
from datetime import datetime

# Configuration
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ML_MODELS_DIR = os.path.join(BASE_DIR, 'backend', 'predictions', 'ml_models')
DATASET_DIR = os.path.join(BASE_DIR, 'dataset')
OUTPUT_DIR = os.path.join(BASE_DIR, 'performance_reports')
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Styling
plt.style.use('seaborn')
sns.set_palette("husl")
colors = sns.color_palette("husl", 8)

def load_model_artifacts(model_type):
    """Load model artifacts for the specified model type (smartphone or laptop)"""
    artifacts = {}
    prefix = model_type.lower()
    
    artifact_files = {
        'model': f'{prefix}_price_model.pkl',
        'feature_names': f'{prefix}_feature_names.pkl',
        'label_encoders': f'{prefix}_label_encoders.pkl',
        'scaler': f'{prefix}_scaler.pkl',
        'metadata': f'{prefix}_model_metadata.pkl'
    }
    
    for key, filename in artifact_files.items():
        filepath = os.path.join(ML_MODELS_DIR, filename)
        if os.path.exists(filepath):
            try:
                with open(filepath, 'rb') as f:
                    artifacts[key] = pickle.load(f)
            except Exception as e:
                print(f"Error loading {filename}: {str(e)}")
    
    return artifacts

def load_test_data(model_type):
    """Load test data for the specified model type"""
    test_file = os.path.join(DATASET_DIR, f'{model_type}_test.csv')
    if not os.path.exists(test_file):
        print(f"Test data not found: {test_file}")
        return None
    try:
        return pd.read_csv(test_file)
    except Exception as e:
        print(f"Error loading test data: {str(e)}")
        return None

def generate_regression_metrics(y_true, y_pred, model_name, output_dir):
    """Generate regression metrics and visualizations"""
    try:
        # Calculate metrics
        mae = mean_absolute_error(y_true, y_pred)
        mse = mean_squared_error(y_true, y_pred)
        rmse = np.sqrt(mse)
        r2 = r2_score(y_true, y_pred)
        
        # Calculate error metrics
        errors = y_true - y_pred
        abs_errors = np.abs(errors)
        error_percent = (abs_errors / (y_true + 1e-10)) * 100  # Avoid division by zero
        
        # Save metrics to JSON
        metrics = {
            'model': model_name,
            'timestamp': datetime.now().isoformat(),
            'mean_absolute_error': float(mae),
            'mean_squared_error': float(mse),
            'root_mean_squared_error': float(rmse),
            'r2_score': float(r2),
            'mean_absolute_percentage_error': float(np.mean(error_percent)),
            'median_absolute_error': float(np.median(abs_errors)),
            'max_error': float(np.max(abs_errors))
        }
        
        # Save metrics to file
        metrics_file = os.path.join(output_dir, f'{model_name}_regression_metrics.json')
        with open(metrics_file, 'w') as f:
            json.dump(metrics, f, indent=2)
        
        # Create visualizations directory
        viz_dir = os.path.join(output_dir, 'visualizations')
        os.makedirs(viz_dir, exist_ok=True)
        
        # Generate actual vs predicted plot
        plt.figure(figsize=(10, 6))
        plt.scatter(y_true, y_pred, alpha=0.5)
        plt.plot([y_true.min(), y_true.max()], [y_true.min(), y_true.max()], 'r--', lw=2)
        plt.xlabel('Actual Values')
        plt.ylabel('Predicted Values')
        plt.title(f'Actual vs Predicted Values - {model_name}')
        plt.tight_layout()
        plt.savefig(os.path.join(viz_dir, f'{model_name}_actual_vs_predicted.png'))
        plt.close()
        
        # Generate residual plot
        plt.figure(figsize=(10, 6))
        residuals = y_true - y_pred
        plt.scatter(y_pred, residuals, alpha=0.5)
        plt.axhline(y=0, color='r', linestyle='--')
        plt.xlabel('Predicted Values')
        plt.ylabel('Residuals')
        plt.title(f'Residual Plot - {model_name}')
        plt.tight_layout()
        plt.savefig(os.path.join(viz_dir, f'{model_name}_residual_plot.png'))
        plt.close()
        
        # Generate error distribution
        plt.figure(figsize=(10, 6))
        sns.histplot(error_percent, kde=True, bins=30)
        plt.xlabel('Absolute Percentage Error (%)')
        plt.title(f'Error Distribution - {model_name}')
        plt.tight_layout()
        plt.savefig(os.path.join(viz_dir, f'{model_name}_error_distribution.png'))
        plt.close()
        
        return metrics
        
    except Exception as e:
        print(f"Error generating regression metrics: {str(e)}")
        return None

def generate_feature_importance_plot(model, feature_names, model_name, output_dir):
    """Generate feature importance plot if available"""
    try:
        if hasattr(model, 'feature_importances_'):
            importances = model.feature_importances_
            indices = np.argsort(importances)[::-1]
            
            # Limit to top 20 features for better readability
            if len(indices) > 20:
                indices = indices[:20]
                importances = importances[indices]
                feature_names = [feature_names[i] for i in indices]
            else:
                feature_names = [feature_names[i] for i in indices]
            
            plt.figure(figsize=(12, 8))
            plt.barh(range(len(importances)), importances, align='center')
            plt.yticks(range(len(importances)), feature_names)
            plt.xlabel('Importance')
            plt.title(f'Feature Importances - {model_name}')
            plt.tight_layout()
            
            viz_dir = os.path.join(output_dir, 'visualizations')
            os.makedirs(viz_dir, exist_ok=True)
            plt.savefig(os.path.join(viz_dir, f'{model_name}_feature_importance.png'))
            plt.close()
            return True
    except Exception as e:
        print(f"Could not generate feature importance plot: {str(e)}")
    return False

def analyze_model_performance(model_type):
    """Analyze performance of a single model"""
    print(f"\nAnalyzing {model_type} model...")
    
    # Create output directory
    model_output_dir = os.path.join(OUTPUT_DIR, model_type)
    os.makedirs(model_output_dir, exist_ok=True)
    
    try:
        # Load model artifacts
        artifacts = load_model_artifacts(model_type)
        if not artifacts or 'model' not in artifacts:
            print(f"No model found for {model_type}")
            return None
        
        model = artifacts['model']
        
        # Load test data
        test_data = load_test_data(model_type)
        if test_data is None or test_data.empty:
            print(f"No test data found for {model_type}")
            return None
        
        # Prepare features and target
        target_col = 'price_numeric' if 'price_numeric' in test_data.columns else 'price'
        if target_col not in test_data.columns:
            print(f"Target column '{target_col}' not found in test data")
            return None
            
        X_test = test_data.drop(columns=[target_col], errors='ignore')
        y_test = test_data[target_col]
        
        # Make predictions
        y_pred = model.predict(X_test)
        
        # Generate metrics and visualizations
        metrics = generate_regression_metrics(
            y_test, y_pred, f"{model_type}_price_prediction", model_output_dir
        )
        
        # Generate feature importance plot if available
        if 'feature_names' in artifacts and hasattr(model, 'feature_importances_'):
            generate_feature_importance_plot(
                model, artifacts['feature_names'], 
                f"{model_type}_price_prediction", model_output_dir
            )
        
        print(f"Analysis complete for {model_type} model")
        return metrics
        
    except Exception as e:
        print(f"Error analyzing {model_type} model: {str(e)}")
        import traceback
        traceback.print_exc()
        return None

def generate_summary_report(metrics_list):
    """Generate a summary report of all models"""
    if not metrics_list or all(m is None for m in metrics_list):
        print("No valid metrics available to generate summary report")
        return
    
    # Filter out None values
    metrics_list = [m for m in metrics_list if m is not None]
    
    # Create summary data
    summary_data = []
    for metrics in metrics_list:
        if metrics:
            summary = {
                'Model': metrics['model'].split('_')[0].capitalize(),
                'MAE': metrics.get('mean_absolute_error', 'N/A'),
                'RMSE': metrics.get('root_mean_squared_error', 'N/A'),
                'R²': metrics.get('r2_score', 'N/A'),
                'MAPE': metrics.get('mean_absolute_percentage_error', 'N/A')
            }
            summary_data.append(summary)
    
    if not summary_data:
        print("No valid metrics to include in summary report")
        return
    
    # Create DataFrame and save to CSV
    df_summary = pd.DataFrame(summary_data)
    summary_file = os.path.join(OUTPUT_DIR, 'model_performance_summary.csv')
    df_summary.to_csv(summary_file, index=False)
    
    # Create visual summary
    try:
        plt.figure(figsize=(14, 10))
        
        # Plot RMSE comparison
        plt.subplot(2, 2, 1)
        sns.barplot(x='Model', y='RMSE', data=df_summary)
        plt.title('Root Mean Squared Error (RMSE) by Model')
        plt.xticks(rotation=45)
        
        # Plot R² comparison
        plt.subplot(2, 2, 2)
        sns.barplot(x='Model', y='R²', data=df_summary)
        plt.title('R² Score by Model')
        plt.xticks(rotation=45)
        
        # Plot MAE comparison
        plt.subplot(2, 2, 3)
        sns.barplot(x='Model', y='MAE', data=df_summary)
        plt.title('Mean Absolute Error (MAE) by Model')
        plt.xticks(rotation=45)
        
        # Plot MAPE comparison
        plt.subplot(2, 2, 4)
        sns.barplot(x='Model', y='MAPE', data=df_summary)
        plt.title('Mean Absolute Percentage Error (MAPE) by Model')
        plt.xticks(rotation=45)
        
        plt.tight_layout()
        
        # Create visualizations directory if it doesn't exist
        viz_dir = os.path.join(OUTPUT_DIR, 'visualizations')
        os.makedirs(viz_dir, exist_ok=True)
        
        plt.savefig(os.path.join(viz_dir, 'model_comparison.png'))
        plt.close()
        
        print(f"\nSummary report generated at: {summary_file}")
    except Exception as e:
        print(f"Error generating summary visualizations: {str(e)}")

def main():
    """Main function to analyze all models"""
    print("="*70)
    print("DEALGOAT PERFORMANCE ANALYSIS TOOL")
    print("="*70)
    
    # Check if required directories exist
    if not os.path.exists(ML_MODELS_DIR):
        print(f"Error: Models directory not found at {ML_MODELS_DIR}")
        return
    
    if not os.path.exists(DATASET_DIR):
        print(f"Warning: Dataset directory not found at {DATASET_DIR}")
    
    # Create output directory
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    
    # Analyze each model
    model_types = ['smartphone', 'laptop']
    all_metrics = []
    
    for model_type in model_types:
        metrics = analyze_model_performance(model_type)
        if metrics:
            all_metrics.append(metrics)
    
    # Generate summary report
    if all_metrics:
        generate_summary_report(all_metrics)
    
    print("\nAnalysis complete! Check the 'performance_reports' directory for detailed results.")

if __name__ == "__main__":
    main()
