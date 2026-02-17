"""
Performance Metrics Visualization Generator
Generates performance metric visualizations for DealGoat ML models
"""

import os
import pickle
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import matplotlib
matplotlib.use('Agg')
from sklearn.metrics import (
    mean_absolute_error, mean_squared_error, r2_score,
    confusion_matrix, precision_score, recall_score, f1_score,
    accuracy_score, roc_curve, auc
)
from sklearn.model_selection import learning_curve

# Configuration
DATASET_DIR = os.path.join(os.path.dirname(__file__), 'dataset')
ML_MODELS_DIR = os.path.join(os.path.dirname(__file__), 'backend', 'predictions', 'ml_models')
OUTPUT_DIR = os.path.join(os.path.dirname(__file__), 'performance_metrics')
os.makedirs(OUTPUT_DIR, exist_ok=True)

def load_dataset(file_name):
    """Load dataset from dataset directory"""
    file_path = os.path.join(DATASET_DIR, file_name)
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"Dataset not found: {file_path}")
    return pd.read_csv(file_path)

def load_model_and_artifacts(model_name):
    """Load model and preprocessing artifacts"""
    models_dir = ML_MODELS_DIR
    
    artifacts = {}
    prefix = model_name.replace('_price', '')  # Get 'smartphone' or 'laptop' from 'smartphone_price' or 'laptop_price'
    required_files = {
        'price_model': f'{prefix}_price_model.pkl',
        'feature_names': f'{prefix}_feature_names.pkl',
        'label_encoders': f'{prefix}_label_encoders.pkl',
        'scaler': f'{prefix}_scaler.pkl',
        'model_metadata': f'{prefix}_model_metadata.pkl'
    }
    
    for key, file_name in required_files.items():
        file_path = os.path.join(models_dir, file_name)
        if os.path.exists(file_path):
            with open(file_path, 'rb') as f:
                artifacts[key] = pickle.load(f)
    
    return artifacts

def preprocess_data(df, artifacts, model_type):
    """Preprocess data using stored artifacts"""
    scaler = artifacts.get('scaler')
    label_encoders = artifacts.get('label_encoders', {})
    feature_names = artifacts.get('feature_names', [])
    
    df_clean = df.copy()
    premium_brands = {'Apple', 'Samsung', 'OnePlus', 'Google', 'Xiaomi', 'Realme', 'Motorola', 'Iphone', 'Ipad'}
    seller_map = {'Store': 3, 'Dealer': 2, 'Individual': 1}
    
    def score_accessories(accessories):
        if pd.isna(accessories):
            return 0
        accessories_str = str(accessories).lower()
        score = 0
        if 'charger' in accessories_str:
            score += 2
        if 'cable' in accessories_str:
            score += 1
        if 'box' in accessories_str:
            score += 1
        if 'earphone' in accessories_str or 'earpod' in accessories_str:
            score += 3
        if 'case' in accessories_str or 'cover' in accessories_str:
            score += 1
        return min(score, 10)
    
    if model_type == 'smartphone':
        condition_map = {
            'Like New': 10, 'Good': 8, 'Fair': 6, 'Average': 5,
            'Used': 5, 'Refurbished': 7, 'Screen Damage': 2, 'No Box': 6
        }
        
        numerical_cols = ['storage_GB', 'RAM_GB', 'Battery %', 'battery_health',
                        'camera_rear_mp', 'camera_front_mp', 'display_size_inch',
                        'launch_year', 'screen_cracked', 'body_damage', 'supports_5g']
        
        for col in numerical_cols:
            if col in df_clean.columns:
                df_clean[col] = pd.to_numeric(df_clean[col], errors='coerce')
                df_clean[col].fillna(df_clean[col].median(), inplace=True)
        
        if 'warranty' in df_clean.columns:
            df_clean['warranty'] = df_clean['warranty'].apply(
                lambda x: 0 if pd.isna(x) else (float(x) if isinstance(x, (int, float)) else 
                (12 if 'warranty' in str(x).lower() else 0))
            )
        
        # Feature engineering for smartphone
        current_year = 2025
        df_clean['device_age_years'] = current_year - df_clean['launch_year']
        df_clean['device_age_years'] = df_clean['device_age_years'].clip(0, 15)
        
        # Price features
        if 'price_numeric' in df_clean.columns:
            df_clean['log_price'] = np.log1p(df_clean['price_numeric'])
            df_clean['depreciation_rate'] = df_clean['price_numeric'] / (df_clean['device_age_years'] + 1)
            df_clean['expected_value'] = df_clean['price_numeric'] * (0.85 ** df_clean['device_age_years'])
        else:
            df_clean['price_numeric'] = 0
            df_clean['log_price'] = 0
            df_clean['depreciation_rate'] = 0
            df_clean['expected_value'] = 0
        
        # Memory features
        if 'storage_GB' in df_clean.columns and 'RAM_GB' in df_clean.columns:
            df_clean['total_memory_score'] = df_clean['storage_GB'] + (df_clean['RAM_GB'] * 8)
            df_clean['memory_ratio'] = df_clean['storage_GB'] / (df_clean['RAM_GB'] + 1)
            df_clean['is_high_memory'] = ((df_clean['storage_GB'] >= 128) & (df_clean['RAM_GB'] >= 6)).astype(int)
        
        # Camera features
        if 'camera_rear_mp' in df_clean.columns and 'camera_front_mp' in df_clean.columns:
            df_clean['total_camera'] = df_clean['camera_rear_mp'] + df_clean['camera_front_mp']
            df_clean['camera_quality'] = df_clean['camera_rear_mp'] / (df_clean['camera_front_mp'] + 1)
            df_clean['is_good_camera'] = (df_clean['camera_rear_mp'] >= 48).astype(int)
        
        # Battery features
        if 'Battery %' in df_clean.columns and 'battery_health' in df_clean.columns:
            df_clean['battery_avg'] = (df_clean['Battery %'] + df_clean['battery_health']) / 2
            df_clean['battery_score'] = df_clean['battery_avg'] * np.exp(-0.05 * df_clean['device_age_years'])
        
        # Condition and quality
        if 'condition' in df_clean.columns:
            df_clean['condition_score'] = df_clean['condition'].map(condition_map).fillna(5)
        else:
            df_clean['condition_score'] = 5
        
        df_clean['damage_penalty'] = (df_clean.get('screen_cracked', 0) * 5) + (df_clean.get('body_damage', 0) * 2)
        
        if 'condition_score' in df_clean.columns and 'battery_score' in df_clean.columns and 'warranty' in df_clean.columns:
            df_clean['device_quality'] = (
                df_clean['condition_score'] * 3 +
                df_clean['battery_score'] / 10 +
                df_clean['warranty'] / 2 -
                df_clean['damage_penalty']
            )
        
        # Brand and modern features
        if 'brand' in df_clean.columns:
            df_clean['is_premium_brand'] = df_clean['brand'].isin(premium_brands).astype(int)
        else:
            df_clean['is_premium_brand'] = 0
        
        if 'launch_year' in df_clean.columns:
            df_clean['is_modern'] = (df_clean['launch_year'] >= 2020).astype(int)
            df_clean['year_squared'] = df_clean['launch_year'] ** 2
        
        if 'display_size_inch' in df_clean.columns:
            df_clean['is_large_display'] = (df_clean['display_size_inch'] >= 6.5).astype(int)
        
        # 5G premium feature
        if 'supports_5g' in df_clean.columns and 'is_modern' in df_clean.columns:
            df_clean['5g_premium'] = df_clean['supports_5g'] * df_clean['is_modern']
        
        # Accessories and seller
        if 'accessories' in df_clean.columns:
            df_clean['accessories_value'] = df_clean['accessories'].apply(score_accessories)
        else:
            df_clean['accessories_value'] = 0
        
        if 'seller_type' in df_clean.columns:
            df_clean['seller_reliability'] = df_clean['seller_type'].map(seller_map).fillna(2)
        else:
            df_clean['seller_reliability'] = 2
        
        # Model popularity
        if 'ModelName' in df_clean.columns:
            model_counts = df_clean['ModelName'].value_counts()
            df_clean['model_popularity'] = df_clean['ModelName'].map(model_counts).fillna(1)
        else:
            df_clean['model_popularity'] = 1
        
        df_clean['model_avg_resale'] = df_clean['resale_price'].median() if 'resale_price' in df_clean.columns else 0
        
        # Interaction features
        if 'price_numeric' in df_clean.columns and 'device_age_years' in df_clean.columns:
            df_clean['price_age_interaction'] = df_clean['price_numeric'] * (1 / (df_clean['device_age_years'] + 1))
        
        if 'condition_score' in df_clean.columns and 'price_numeric' in df_clean.columns:
            df_clean['price_condition_interaction'] = df_clean['condition_score'] / 10 * df_clean['price_numeric']
        
        # Encode categorical features
        categorical_cols = ['brand', 'processor', 'display_type', 'seller_type', 'seller_location']
        for col in categorical_cols:
            if col in df_clean.columns and col in label_encoders:
                encoder = label_encoders[col]
                values = df_clean[col].astype(str).fillna('Unknown')
                known_classes = set(encoder.classes_)
                values_mapped = values.apply(lambda x: x if x in known_classes else encoder.classes_[0])
                df_clean[col + '_encoded'] = encoder.transform(values_mapped)
            elif col in df_clean.columns:
                df_clean[col + '_encoded'] = 0
        
    elif model_type == 'laptop':
        numeric_cols = df_clean.select_dtypes(include=[np.number]).columns.tolist()
        for col in numeric_cols:
            if df_clean[col].isnull().sum() > 0:
                df_clean[col].fillna(df_clean[col].median(), inplace=True)
        
        # Feature engineering for laptop
        current_year = 2025
        if 'launch_year' in df_clean.columns:
            df_clean['device_age_years'] = current_year - df_clean['launch_year']
        
        # Depreciation percentage
        if 'launch_price' in df_clean.columns and 'resale_price' in df_clean.columns:
            df_clean['depreciation_pct'] = np.where(
                df_clean['launch_price'] > 0,
                ((df_clean['launch_price'] - df_clean['resale_price']) /
                 df_clean['launch_price'] * 100),
                0
            )
        else:
            df_clean['depreciation_pct'] = 0
        
        # RAM category
        if 'ram' in df_clean.columns:
            df_clean['ram_category'] = pd.cut(df_clean['ram'],
                                               bins=[0, 4, 8, 16, 32, 100],
                                               labels=['Low', 'Medium', 'High', 'Very_High', 'Ultra'])
            df_clean['ram_category'] = df_clean['ram_category'].astype(str)
        else:
            df_clean['ram_category'] = 'Unknown'
        
        # Storage category
        if 'storage_size' in df_clean.columns:
            df_clean['storage_category'] = pd.cut(df_clean['storage_size'],
                                                   bins=[0, 256, 512, 1024, 2048, 10000],
                                                   labels=['Small', 'Medium', 'Large', 'Very_Large', 'Ultra'])
            df_clean['storage_category'] = df_clean['storage_category'].astype(str)
        else:
            df_clean['storage_category'] = 'Unknown'
        
        # Log price
        if 'resale_price' in df_clean.columns:
            df_clean['log_price'] = np.log1p(df_clean['resale_price'])
        
        categorical_cols = df_clean.select_dtypes(include=['object']).columns
        for col in categorical_cols:
            if col in label_encoders:
                encoder = label_encoders[col]
                values = df_clean[col].astype(str).replace('nan', 'Unknown')
                known_classes = set(encoder.classes_)
                values_mapped = values.apply(lambda x: x if x in known_classes else encoder.classes_[0])
                df_clean[col + '_encoded'] = encoder.transform(values_mapped)
            elif col in df_clean.columns:
                df_clean[col + '_encoded'] = 0
    
    # Select features that exist in both feature_names and df_clean
    features_to_use = [f for f in feature_names if f in df_clean.columns]
    
    # If no features match, try to find at least numeric columns
    if len(features_to_use) == 0:
        features_to_use = df_clean.select_dtypes(include=[np.number]).columns.tolist()
    
    X = df_clean[features_to_use].copy()
    X = X.apply(pd.to_numeric, errors='coerce')
    X = X.fillna(X.median())
    
    if scaler is not None:
        X_scaled = scaler.transform(X)
    else:
        X_scaled = X.values
    
    # Get target values and handle NaN
    y_true = df_clean['resale_price'].values
    y_true = np.nan_to_num(y_true, nan=np.nanmedian(y_true))  # Replace NaN with median
    
    return X_scaled, y_true

def calculate_metrics(y_true, y_pred):
    """Calculate performance metrics"""
    mae = mean_absolute_error(y_true, y_pred)
    mse = mean_squared_error(y_true, y_pred)
    rmse = np.sqrt(mse)
    r2 = r2_score(y_true, y_pred)
    mape = np.mean(np.abs((y_true - y_pred) / np.where(y_true != 0, y_true, 1))) * 100
    
    accuracy_5 = np.mean(np.abs((y_true - y_pred) / np.where(y_true != 0, y_true, 1)) <= 0.05) * 100
    accuracy_10 = np.mean(np.abs((y_true - y_pred) / np.where(y_true != 0, y_true, 1)) <= 0.10) * 100
    accuracy_20 = np.mean(np.abs((y_true - y_pred) / np.where(y_true != 0, y_true, 1)) <= 0.20) * 100
    
    residuals = y_true - y_pred
    
    return {
        'MAE': mae,
        'MSE': mse,
        'RMSE': rmse,
        'R2': r2,
        'MAPE': mape,
        'Accuracy_5': accuracy_5,
        'Accuracy_10': accuracy_10,
        'Accuracy_20': accuracy_20,
        'y_true': y_true,
        'y_pred': y_pred,
        'residuals': residuals
    }

def plot_actual_vs_predicted(metrics, model_name, output_path):
    """Generate Actual vs Predicted scatter plot"""
    fig, ax = plt.subplots(figsize=(10, 8))
    
    y_true = metrics['y_true']
    y_pred = metrics['y_pred']
    
    scatter = ax.scatter(y_true, y_pred, alpha=0.5, c='blue', edgecolors='none', s=30)
    
    min_val = min(y_true.min(), y_pred.min())
    max_val = max(y_true.max(), y_pred.max())
    ax.plot([min_val, max_val], [min_val, max_val], 'r--', linewidth=2, label='Perfect Prediction')
    
    ax.set_xlabel('Actual Price (₹)', fontsize=12)
    ax.set_ylabel('Predicted Price (₹)', fontsize=12)
    ax.set_title(f'{model_name.title()} - Actual vs Predicted Price', fontsize=14, fontweight='bold')
    
    r2 = metrics['R2']
    ax.text(0.05, 0.95, f'R² = {r2:.4f}', transform=ax.transAxes, fontsize=12,
            verticalalignment='top', bbox=dict(boxstyle='round', facecolor='wheat', alpha=0.5))
    
    ax.legend(loc='lower right')
    ax.grid(True, alpha=0.3)
    
    plt.tight_layout()
    plt.savefig(output_path, dpi=150, bbox_inches='tight')
    plt.close()
    print(f"✓ Saved: {output_path}")

def plot_residual_distribution(metrics, model_name, output_path):
    """Generate Residual Distribution histogram"""
    fig, axes = plt.subplots(1, 2, figsize=(14, 5))
    
    residuals = metrics['residuals']
    
    axes[0].hist(residuals, bins=50, color='steelblue', edgecolor='black', alpha=0.7)
    axes[0].axvline(x=0, color='red', linestyle='--', linewidth=2)
    axes[0].set_xlabel('Residuals (₹)', fontsize=12)
    axes[0].set_ylabel('Frequency', fontsize=12)
    axes[0].set_title(f'{model_name.title()} - Residual Distribution', fontsize=14, fontweight='bold')
    axes[0].grid(True, alpha=0.3)
    
    axes[1].scatter(metrics['y_pred'], residuals, alpha=0.5, c='green', edgecolors='none', s=20)
    axes[1].axhline(y=0, color='red', linestyle='--', linewidth=2)
    axes[1].set_xlabel('Predicted Price (₹)', fontsize=12)
    axes[1].set_ylabel('Residuals (₹)', fontsize=12)
    axes[1].set_title(f'{model_name.title()} - Residual vs Predicted', fontsize=14, fontweight='bold')
    axes[1].grid(True, alpha=0.3)
    
    plt.tight_layout()
    plt.savefig(output_path, dpi=150, bbox_inches='tight')
    plt.close()
    print(f"✓ Saved: {output_path}")

def plot_error_distribution(metrics, model_name, output_path):
    """Generate Error Percentage Distribution"""
    fig, ax = plt.subplots(figsize=(10, 6))
    
    y_true = metrics['y_true']
    y_pred = metrics['y_pred']
    error_pct = np.abs((y_true - y_pred) / np.where(y_true != 0, y_true, 1)) * 100
    
    ax.hist(error_pct, bins=50, color='coral', edgecolor='black', alpha=0.7)
    ax.axvline(x=5, color='green', linestyle='--', linewidth=2, label='±5%')
    ax.axvline(x=10, color='blue', linestyle='--', linewidth=2, label='±10%')
    ax.axvline(x=20, color='purple', linestyle='--', linewidth=2, label='±20%')
    
    ax.set_xlabel('Absolute Percentage Error (%)', fontsize=12)
    ax.set_ylabel('Frequency', fontsize=12)
    ax.set_title(f'{model_name.title()} - Percentage Error Distribution', fontsize=14, fontweight='bold')
    ax.legend()
    ax.grid(True, alpha=0.3)
    
    plt.tight_layout()
    plt.savefig(output_path, dpi=150, bbox_inches='tight')
    plt.close()
    print(f"✓ Saved: {output_path}")

def plot_accuracy_bars(metrics, model_name, output_path):
    """Generate Accuracy Bar Chart"""
    fig, ax = plt.subplots(figsize=(10, 6))
    
    categories = ['Within ±5%', 'Within ±10%', 'Within ±20%']
    values = [
        metrics['Accuracy_5'],
        metrics['Accuracy_10'],
        metrics['Accuracy_20']
    ]
    colors = ['#2ecc71', '#3498db', '#9b59b6']
    
    bars = ax.bar(categories, values, color=colors, edgecolor='black')
    
    for bar, val in zip(bars, values):
        ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 1, f'{val:.1f}%',
                ha='center', va='bottom', fontsize=11, fontweight='bold')
    
    ax.set_ylabel('Percentage of Predictions (%)', fontsize=12)
    ax.set_title(f'{model_name.title()} - Prediction Accuracy', fontsize=14, fontweight='bold')
    ax.set_ylim(0, 100)
    ax.grid(True, alpha=0.3, axis='y')
    
    plt.tight_layout()
    plt.savefig(output_path, dpi=150, bbox_inches='tight')
    plt.close()
    print(f"✓ Saved: {output_path}")

def plot_feature_importance(artifacts, model_name, output_path):
    """Generate Feature Importance Chart"""
    fig, ax = plt.subplots(figsize=(12, 8))
    
    model = artifacts.get('price_model')
    feature_names = artifacts.get('feature_names', [])
    
    if hasattr(model, 'feature_importances_'):
        importances = model.feature_importances_
        indices = np.argsort(importances)[::-1][:15]
        
        ax.barh(range(len(indices)), importances[indices], color='steelblue', edgecolor='black')
        ax.set_yticks(range(len(indices)))
        ax.set_yticklabels([feature_names[i] for i in indices])
        ax.set_xlabel('Importance Score', fontsize=12)
        ax.set_title(f'{model_name.title()} - Feature Importance (Top 15)', fontsize=14, fontweight='bold')
        ax.invert_yaxis()
        ax.grid(True, alpha=0.3, axis='x')
    else:
        ax.text(0.5, 0.5, 'Feature importance not available for this model',
                ha='center', va='center', transform=ax.transAxes, fontsize=12)
    
    plt.tight_layout()
    plt.savefig(output_path, dpi=150, bbox_inches='tight')
    plt.close()
    print(f"✓ Saved: {output_path}")

def plot_metrics_summary(metrics, model_name, output_path):
    """Generate Metrics Summary Table"""
    fig, ax = plt.subplots(figsize=(10, 6))
    ax.axis('off')
    
    metric_names = ['Mean Absolute Error (MAE)', 'Root Mean Squared Error (RMSE)',
                   'R² Score', 'Mean Absolute Percentage Error (MAPE)',
                   'Accuracy (±5%)', 'Accuracy (±10%)', 'Accuracy (±20%)']
    metric_values = [
        f'₹{metrics["MAE"]:,.2f}',
        f'₹{metrics["RMSE"]:,.2f}',
        f'{metrics["R2"]:.4f}',
        f'{metrics["MAPE"]:.2f}%',
        f'{metrics["Accuracy_5"]:.2f}%',
        f'{metrics["Accuracy_10"]:.2f}%',
        f'{metrics["Accuracy_20"]:.2f}%'
    ]
    
    table_data = list(zip(metric_names, metric_values))
    table = ax.table(cellText=table_data, colLabels=['Metric', 'Value'],
                     loc='center', cellLoc='center',
                     colWidths=[0.6, 0.4])
    table.auto_set_font_size(False)
    table.set_fontsize(12)
    table.scale(1.2, 2)
    
    for i in range(len(metric_names) + 1):
        for j in range(2):
            cell = table[(i, j)]
            if i == 0:
                cell.set_facecolor('#3498db')
                cell.set_text_props(color='white', fontweight='bold')
            elif i % 2 == 0:
                cell.set_facecolor('#ecf0f1')
    
    ax.set_title(f'{model_name.title()} - Performance Metrics Summary', fontsize=14, fontweight='bold', y=0.95)
    
    plt.tight_layout()
    plt.savefig(output_path, dpi=150, bbox_inches='tight')
    plt.close()
    print(f"✓ Saved: {output_path}")

def plot_confusion_matrix_regression(y_true, y_pred, model_name, output_path):
    """Generate Binned Confusion Matrix for Regression"""
    fig, ax = plt.subplots(figsize=(10, 8))
    
    y_true_binned = pd.qcut(y_true, q=10, labels=False, duplicates='drop')
    y_pred_binned = pd.qcut(y_pred, q=10, labels=False, duplicates='drop')
    
    cm = confusion_matrix(y_true_binned, y_pred_binned)
    
    im = ax.imshow(cm, interpolation='nearest', cmap='Blues')
    ax.figure.colorbar(im, ax=ax)
    
    ax.set(xticks=np.arange(cm.shape[1]),
           yticks=np.arange(cm.shape[0]),
           xlabel='Predicted Bin', ylabel='Actual Bin',
           title=f'{model_name.title()} - Binned Confusion Matrix')
    
    thresh = cm.max() / 2.
    for i in range(cm.shape[0]):
        for j in range(cm.shape[1]):
            ax.text(j, i, format(cm[i, j], 'd'),
                   ha="center", va="center",
                   color="white" if cm[i, j] > thresh else "black", fontsize=8)
    
    plt.tight_layout()
    plt.savefig(output_path, dpi=150, bbox_inches='tight')
    plt.close()
    print(f"✓ Saved: {output_path}")

def plot_prediction_distribution(metrics, model_name, output_path):
    """Generate Actual vs Predicted Distribution"""
    fig, axes = plt.subplots(1, 2, figsize=(14, 5))
    
    y_true = metrics['y_true']
    y_pred = metrics['y_pred']
    
    axes[0].hist(y_true, bins=50, alpha=0.7, color='blue', label='Actual', edgecolor='black')
    axes[0].hist(y_pred, bins=50, alpha=0.7, color='orange', label='Predicted', edgecolor='black')
    axes[0].set_xlabel('Price (₹)', fontsize=12)
    axes[0].set_ylabel('Frequency', fontsize=12)
    axes[0].set_title(f'{model_name.title()} - Price Distribution Comparison', fontsize=14, fontweight='bold')
    axes[0].legend()
    axes[0].grid(True, alpha=0.3)
    
    diff = y_pred - y_true
    axes[1].hist(diff, bins=50, color='green', edgecolor='black', alpha=0.7)
    axes[1].axvline(x=0, color='red', linestyle='--', linewidth=2)
    axes[1].set_xlabel('Prediction Error (₹)', fontsize=12)
    axes[1].set_ylabel('Frequency', fontsize=12)
    axes[1].set_title(f'{model_name.title()} - Prediction Error Distribution', fontsize=14, fontweight='bold')
    axes[1].grid(True, alpha=0.3)
    
    plt.tight_layout()
    plt.savefig(output_path, dpi=150, bbox_inches='tight')
    plt.close()
    print(f"✓ Saved: {output_path}")

def generate_all_visualizations(model_type, dataset_file):
    """Generate all performance metric visualizations for a model"""
    print(f"\n{'='*70}")
    print(f"Generating visualizations for {model_type.upper()} model")
    print(f"{'='*70}")
    
    try:
        df = load_dataset(dataset_file)
        print(f"✓ Dataset loaded: {len(df)} records")
        
        artifacts = load_model_and_artifacts(f'{model_type}_price')
        print("✓ Model artifacts loaded")
        
        X, y_true = preprocess_data(df, artifacts, model_type)
        print(f"✓ Data preprocessed: {X.shape[0]} samples, {X.shape[1]} features")
        
        model = artifacts['price_model']
        y_pred = model.predict(X)
        print(f"✓ Predictions generated: {len(y_pred)} predictions")
        
        metrics = calculate_metrics(y_true, y_pred)
        print(f"\n  Performance Summary:")
        print(f"  • MAE: ₹{metrics['MAE']:,.2f}")
        print(f"  • RMSE: ₹{metrics['RMSE']:,.2f}")
        print(f"  • R²: {metrics['R2']:.4f}")
        print(f"  • Accuracy (±10%): {metrics['Accuracy_10']:.2f}%")
        
        model_output_dir = os.path.join(OUTPUT_DIR, model_type)
        os.makedirs(model_output_dir, exist_ok=True)
        
        print(f"\nGenerating visualizations...")
        plot_actual_vs_predicted(metrics, model_type, os.path.join(model_output_dir, '1_actual_vs_predicted.png'))
        plot_residual_distribution(metrics, model_type, os.path.join(model_output_dir, '2_residual_distribution.png'))
        plot_error_distribution(metrics, model_type, os.path.join(model_output_dir, '3_error_distribution.png'))
        plot_accuracy_bars(metrics, model_type, os.path.join(model_output_dir, '4_accuracy_bars.png'))
        plot_feature_importance(artifacts, model_type, os.path.join(model_output_dir, '5_feature_importance.png'))
        plot_metrics_summary(metrics, model_type, os.path.join(model_output_dir, '6_metrics_summary.png'))
        plot_confusion_matrix_regression(y_true, y_pred, model_type, os.path.join(model_output_dir, '7_confusion_matrix.png'))
        plot_prediction_distribution(metrics, model_type, os.path.join(model_output_dir, '8_prediction_distribution.png'))
        
        print(f"\n✓ All visualizations saved to: {model_output_dir}")
        return True
        
    except Exception as e:
        print(f"\n✗ Error processing {model_type}: {e}")
        import traceback
        traceback.print_exc()
        return False

def generate_combined_report():
    """Generate combined performance report"""
    print(f"\n{'='*70}")
    print("GENERATING COMBINED PERFORMANCE REPORT")
    print(f"{'='*70}")
    
    fig, axes = plt.subplots(2, 3, figsize=(18, 12))
    fig.suptitle('DealGoat - ML Model Performance Report', fontsize=16, fontweight='bold')
    
    models_data = []
    
    for idx, (model_type, dataset_file) in enumerate([('smartphone', 'mobile.csv'), ('laptop', 'laptop.csv')]):
        try:
            df = load_dataset(dataset_file)
            artifacts = load_model_and_artifacts(f'{model_type}_price')
            X, y_true = preprocess_data(df, artifacts, model_type)
            model = artifacts['price_model']
            y_pred = model.predict(X)
            metrics = calculate_metrics(y_true, y_pred)
            models_data.append((model_type, metrics))
        except Exception as e:
            print(f"Could not load {model_type}: {e}")
    
    for col_idx, (model_type, metrics) in enumerate(models_data):
        row_idx = 0
        y_true = metrics['y_true']
        y_pred = metrics['y_pred']
        
        axes[row_idx, col_idx].scatter(y_true, y_pred, alpha=0.3, s=10)
        min_val = min(y_true.min(), y_pred.min())
        max_val = max(y_true.max(), y_pred.max())
        axes[row_idx, col_idx].plot([min_val, max_val], [min_val, max_val], 'r--')
        axes[row_idx, col_idx].set_xlabel('Actual Price')
        axes[row_idx, col_idx].set_ylabel('Predicted Price')
        axes[row_idx, col_idx].set_title(f'{model_type.title()} - Actual vs Predicted')
        axes[row_idx, col_idx].text(0.05, 0.95, f'R² = {metrics["R2"]:.4f}', transform=axes[row_idx, col_idx].transAxes)
        
        row_idx = 1
        error_pct = np.abs((y_true - y_pred) / np.where(y_true != 0, y_true, 1)) * 100
        axes[row_idx, col_idx].hist(error_pct, bins=30, color='coral', edgecolor='black', alpha=0.7)
        axes[row_idx, col_idx].axvline(x=10, color='blue', linestyle='--', label='±10%')
        axes[row_idx, col_idx].set_xlabel('Percentage Error (%)')
        axes[row_idx, col_idx].set_ylabel('Frequency')
        axes[row_idx, col_idx].set_title(f'{model_type.title()} - Error Distribution')
        axes[row_idx, col_idx].legend()
    
    metrics_text = []
    for model_type, metrics in models_data:
        metrics_text.append(f"{model_type.title()}:\nMAE: ₹{metrics['MAE']:,.0f}\nR²: {metrics['R2']:.4f}\nAcc(±10%): {metrics['Accuracy_10']:.1f}%")
    
    axes[0, 2].axis('off')
    axes[0, 2].text(0.1, 0.9, '\n'.join(metrics_text), transform=axes[0, 2].transAxes,
                    fontsize=11, verticalalignment='top', fontfamily='monospace',
                    bbox=dict(boxstyle='round', facecolor='wheat', alpha=0.5))
    axes[0, 2].set_title('Performance Summary')
    
    axes[1, 2].axis('off')
    
    plt.tight_layout(rect=[0, 0, 1, 0.96])
    output_path = os.path.join(OUTPUT_DIR, '0_combined_performance_report.png')
    plt.savefig(output_path, dpi=150, bbox_inches='tight')
    plt.close()
    print(f"✓ Saved: {output_path}")

if __name__ == '__main__':
    print("="*70)
    print("DEALGOAT PERFORMANCE METRICS VISUALIZATION GENERATOR")
    print("="*70)
    
    smartphone_success = generate_all_visualizations('smartphone', 'mobile.csv')
    laptop_success = generate_all_visualizations('laptop', 'laptop.csv')
    
    if smartphone_success or laptop_success:
        generate_combined_report()
    
    print(f"\n{'='*70}")
    print("✓ VISUALIZATION GENERATION COMPLETE")
    print(f"All outputs saved to: {OUTPUT_DIR}")
    print(f"{'='*70}\n")
