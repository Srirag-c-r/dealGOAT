"""
Generate Confusion Matrices and Classification Matrices for DealGoat Models
"""

import os
import pickle
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import confusion_matrix, classification_report
from sklearn.preprocessing import LabelEncoder
import warnings
warnings.filterwarnings('ignore')

# Set style
sns.set_style("whitegrid")
plt.rcParams['figure.figsize'] = (12, 10)
plt.rcParams['font.size'] = 10

def load_model_and_data(model_type='laptop'):
    """Load model and dataset for the specified type."""
    models_dir = os.path.join('backend', 'predictions', 'ml_models')
    dataset_dir = 'dataset'
    
    if model_type == 'laptop':
        # Load laptop model
        with open(os.path.join(models_dir, 'laptop_price_model.pkl'), 'rb') as f:
            model = pickle.load(f)
        with open(os.path.join(models_dir, 'laptop_scaler.pkl'), 'rb') as f:
            scaler = pickle.load(f)
        with open(os.path.join(models_dir, 'laptop_label_encoders.pkl'), 'rb') as f:
            label_encoders = pickle.load(f)
        with open(os.path.join(models_dir, 'laptop_feature_names.pkl'), 'rb') as f:
            feature_names = pickle.load(f)
        
        # Load laptop dataset
        df = pd.read_csv(os.path.join(dataset_dir, 'laptop.csv'))
        return model, scaler, label_encoders, feature_names, df
    
    else:  # smartphone
        # Load smartphone model
        with open(os.path.join(models_dir, 'smartphone_price_model.pkl'), 'rb') as f:
            model = pickle.load(f)
        with open(os.path.join(models_dir, 'smartphone_scaler.pkl'), 'rb') as f:
            scaler = pickle.load(f)
        with open(os.path.join(models_dir, 'smartphone_label_encoders.pkl'), 'rb') as f:
            label_encoders = pickle.load(f)
        with open(os.path.join(models_dir, 'smartphone_feature_names.pkl'), 'rb') as f:
            feature_names = pickle.load(f)
        
        # Load smartphone dataset
        df = pd.read_csv(os.path.join(dataset_dir, 'mobile.csv'))
        return model, scaler, label_encoders, feature_names, df

def create_price_categories(df, price_column, n_categories=5):
    """Create price categories for classification."""
    # Use quantiles to create balanced categories
    categories = pd.qcut(df[price_column], q=n_categories, labels=['Very Low', 'Low', 'Medium', 'High', 'Very High'])
    return categories

def prepare_laptop_data(df, label_encoders, feature_names, scaler):
    """Prepare laptop data for prediction."""
    # Select relevant columns
    df = df.copy()
    
    # Handle missing values
    df['launch_year'] = df['launch_year'].fillna(2020)
    df['launch_price'] = df['launch_price'].fillna(50000)
    df['ram'] = df['ram'].fillna(8)
    df['storage_size'] = df['storage_size'].fillna(512)
    df['screen_size'] = df['screen_size'].fillna(15.6)
    df['warranty_remaining'] = df['warranty_remaining'].fillna(0)
    df['battery_cycle_count'] = df['battery_cycle_count'].fillna(100)
    df['resale_price'] = df['resale_price'].fillna(df['launch_price'] * 0.6)
    
    # Create derived features
    current_year = 2025
    df['device_age_years'] = current_year - df['launch_year']
    df['depreciation_pct'] = 0
    
    # Categorize RAM
    def categorize_ram(ram):
        if ram <= 4:
            return 'Low'
        elif ram <= 8:
            return 'Medium'
        elif ram <= 16:
            return 'High'
        elif ram <= 32:
            return 'Very_High'
        else:
            return 'Ultra'
    
    def categorize_storage(storage):
        if storage <= 256:
            return 'Small'
        elif storage <= 512:
            return 'Medium'
        elif storage <= 1024:
            return 'Large'
        elif storage <= 2048:
            return 'Very_Large'
        else:
            return 'Ultra'
    
    df['ram_category'] = df['ram'].apply(categorize_ram)
    df['storage_category'] = df['storage_size'].apply(categorize_storage)
    
    # Fill categorical columns
    categorical_cols = ['brand', 'processor', 'storage_type', 'gpu', 'condition', 'seller_location', 'model']
    for col in categorical_cols:
        if col not in df.columns:
            df[col] = 'Unknown'
        else:
            df[col] = df[col].fillna('Unknown')
    
    # Encode categorical columns
    for col in df.select_dtypes(include=['object']).columns:
        if col in label_encoders:
            le = label_encoders[col]
            df[col] = df[col].apply(lambda x: le.transform([x])[0] if x in le.classes_ else -1)
        else:
            df[col] = 0
    
    # Ensure all feature columns exist
    for feature in feature_names:
        if feature not in df.columns:
            df[feature] = 0
    
    X = df[feature_names]
    X_scaled = scaler.transform(X)
    
    return X_scaled, df['resale_price'].values

def prepare_smartphone_data(df, label_encoders, feature_names, scaler):
    """Prepare smartphone data for prediction."""
    df = df.copy()
    
    # Map column names if needed
    column_mapping = {
        'storage_gb': 'storage_GB',
        'ram_gb': 'RAM_GB',
        'battery_percentage': 'Battery %',
        'camera_rear_mp': 'camera_rear_mp',
        'camera_front_mp': 'camera_front_mp',
        'display_size_inch': 'display_size_inch',
        'supports_5g': 'supports_5g',
        'launch_year': 'launch_year',
        'screen_cracked': 'screen_cracked',
        'body_damage': 'body_damage',
        'warranty_months': 'warranty',
        'original_price': 'price_numeric',
        'resale_price': 'resale_price'
    }
    
    # Rename columns if they exist
    for old_name, new_name in column_mapping.items():
        if old_name in df.columns and new_name not in df.columns:
            df[new_name] = df[old_name]
    
    # Handle missing values
    df['storage_GB'] = df.get('storage_GB', df.get('storage_gb', 128))
    df['RAM_GB'] = df.get('RAM_GB', df.get('ram_gb', 6))
    df['Battery %'] = df.get('Battery %', df.get('battery_percentage', 85))
    df['battery_health'] = df.get('battery_health', 85)
    df['camera_rear_mp'] = df.get('camera_rear_mp', 48)
    df['camera_front_mp'] = df.get('camera_front_mp', 16)
    df['display_size_inch'] = df.get('display_size_inch', 6.5)
    df['supports_5g'] = df.get('supports_5g', 0)
    df['launch_year'] = df.get('launch_year', 2023)
    df['screen_cracked'] = df.get('screen_cracked', 0)
    df['body_damage'] = df.get('body_damage', 0)
    df['warranty'] = df.get('warranty', df.get('warranty_months', 0))
    df['price_numeric'] = df.get('price_numeric', df.get('original_price', 20000))
    df['resale_price'] = df.get('resale_price', df['price_numeric'] * 0.6)
    
    # Create derived features
    current_year = 2025
    df['device_age_years'] = current_year - df['launch_year']
    df['log_price'] = np.log1p(df['price_numeric'])
    df['depreciation_rate'] = df['price_numeric'] / (df['device_age_years'] + 1)
    df['expected_value'] = df['price_numeric'] * (0.85 ** df['device_age_years'])
    
    df['total_memory_score'] = df['storage_GB'] + (df['RAM_GB'] * 8)
    df['memory_ratio'] = df['storage_GB'] / (df['RAM_GB'] + 1)
    df['is_high_memory'] = (df['storage_GB'] >= 128) & (df['RAM_GB'] >= 6)
    
    df['total_camera'] = df['camera_rear_mp'] + df['camera_front_mp']
    df['camera_quality'] = df['camera_rear_mp'] / (df['camera_front_mp'] + 1)
    df['is_good_camera'] = df['camera_rear_mp'] >= 48
    
    df['battery_avg'] = (df['Battery %'] + df['battery_health']) / 2
    df['battery_score'] = df['battery_avg'] * np.exp(-0.05 * df['device_age_years'])
    
    # Condition mapping
    condition_map = {
        'Like New': 10, 'Good': 8, 'Fair': 6, 'Average': 5,
        'Used': 5, 'Refurbished': 7, 'Screen Damage': 2, 'No Box': 6
    }
    df['condition'] = df.get('condition', 'Good')
    df['condition_score'] = df['condition'].map(condition_map).fillna(5)
    
    df['damage_penalty'] = df['screen_cracked'] * 5 + df['body_damage'] * 2
    df['device_quality'] = df['condition_score'] * 3 + df['battery_score'] / 10 + df['warranty'] / 2 - df['damage_penalty']
    
    premium_brands = {'Apple', 'Samsung', 'Google', 'Oneplus', 'Nothing'}
    df['brand'] = df.get('brand', 'Unknown')
    df['is_premium_brand'] = df['brand'].isin(premium_brands).astype(int)
    df['is_modern'] = (df['launch_year'] >= 2020).astype(int)
    df['year_squared'] = df['launch_year'] ** 2
    df['is_large_display'] = (df['display_size_inch'] >= 6.5).astype(int)
    df['5g_premium'] = df['supports_5g'] * df['is_modern']
    
    # Accessories and seller
    df['accessories_value'] = 0
    df['seller_reliability'] = 2
    df['model_popularity'] = 1
    df['model_avg_resale'] = df['price_numeric'] * 0.6
    
    df['price_age_interaction'] = df['price_numeric'] * np.exp(-0.1 * df['device_age_years'])
    df['price_condition_interaction'] = df['price_numeric'] * (df['condition_score'] / 10)
    
    # Encode categorical columns
    for col in ['brand', 'processor', 'display_type', 'seller_type', 'seller_location']:
        if col not in df.columns:
            df[col] = 'Unknown'
        df[f'{col}_encoded'] = df[col].apply(
            lambda x: label_encoders.get(col, LabelEncoder()).transform([x])[0] 
            if x in label_encoders.get(col, LabelEncoder()).classes_ else 0
        )
    
    # Ensure all feature columns exist
    for feature in feature_names:
        if feature not in df.columns:
            df[feature] = 0
    
    X = df[feature_names].replace([np.inf, -np.inf], 0).fillna(0)
    X_scaled = scaler.transform(X)
    
    return X_scaled, df['resale_price'].values

def generate_confusion_matrix(y_true, y_pred, model_type, output_dir):
    """Generate confusion matrix for price categories."""
    # Create price categories
    y_true_categories = pd.qcut(y_true, q=5, labels=['Very Low', 'Low', 'Medium', 'High', 'Very High'])
    y_pred_categories = pd.qcut(y_pred, q=5, labels=['Very Low', 'Low', 'Medium', 'High', 'Very High'])
    
    # Create confusion matrix
    cm = confusion_matrix(y_true_categories, y_pred_categories, 
                          labels=['Very Low', 'Low', 'Medium', 'High', 'Very High'])
    
    # Plot
    fig, ax = plt.subplots(figsize=(10, 8))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', 
                xticklabels=['Very Low', 'Low', 'Medium', 'High', 'Very High'],
                yticklabels=['Very Low', 'Low', 'Medium', 'High', 'Very High'],
                ax=ax, cbar_kws={'label': 'Count'})
    
    ax.set_xlabel('Predicted Price Category', fontsize=12, fontweight='bold')
    ax.set_ylabel('Actual Price Category', fontsize=12, fontweight='bold')
    ax.set_title(f'{model_type.title()} Price Prediction - Confusion Matrix', 
                 fontsize=14, fontweight='bold', pad=20)
    
    # Add accuracy text
    accuracy = np.trace(cm) / np.sum(cm) * 100
    plt.figtext(0.5, 0.02, f'Overall Accuracy: {accuracy:.2f}%', 
                ha='center', fontsize=11, fontweight='bold',
                bbox=dict(boxstyle='round', facecolor='wheat', alpha=0.5))
    
    plt.tight_layout()
    
    # Save
    os.makedirs(output_dir, exist_ok=True)
    output_path = os.path.join(output_dir, f'{model_type}_confusion_matrix_detailed.png')
    plt.savefig(output_path, dpi=150, bbox_inches='tight', facecolor='white')
    plt.close()
    
    print(f"Saved: {output_path}")
    return cm

def generate_classification_matrix(y_true, y_pred, model_type, output_dir):
    """Generate detailed classification matrix with metrics."""
    # Create price categories
    y_true_categories = pd.qcut(y_true, q=5, labels=['Very Low', 'Low', 'Medium', 'High', 'Very High'])
    y_pred_categories = pd.qcut(y_pred, q=5, labels=['Very Low', 'Low', 'Medium', 'High', 'Very High'])
    
    # Get classification report
    report = classification_report(y_true_categories, y_pred_categories, 
                                   labels=['Very Low', 'Low', 'Medium', 'High', 'Very High'],
                                   output_dict=True)
    
    # Create metrics matrix
    metrics = ['Precision', 'Recall', 'F1-Score', 'Support']
    categories = ['Very Low', 'Low', 'Medium', 'High', 'Very High']
    
    data = []
    for cat in categories:
        if cat in report:
            data.append([
                report[cat]['precision'] * 100,
                report[cat]['recall'] * 100,
                report[cat]['f1-score'] * 100,
                report[cat]['support']
            ])
        else:
            data.append([0, 0, 0, 0])
    
    # Create figure
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(16, 8))
    
    # Left plot: Metrics heatmap
    im1 = ax1.imshow(np.array(data)[:, :3], cmap='RdYlGn', aspect='auto', vmin=0, vmax=100)
    
    ax1.set_xticks(np.arange(3))
    ax1.set_yticks(np.arange(len(categories)))
    ax1.set_xticklabels(metrics[:3], fontweight='bold')
    ax1.set_yticklabels(categories, fontweight='bold')
    
    # Add values to cells
    for i in range(len(categories)):
        for j in range(3):
            text = ax1.text(j, i, f'{data[i][j]:.1f}',
                           ha="center", va="center", color="black", fontweight='bold')
    
    ax1.set_title('Classification Metrics by Category', fontsize=13, fontweight='bold', pad=15)
    plt.colorbar(im1, ax=ax1, label='Percentage (%)')
    
    # Right plot: Support bar chart
    supports = [d[3] for d in data]
    bars = ax2.bar(categories, supports, color=['#ff6b6b', '#feca57', '#48dbfb', '#1dd1a1', '#5f27cd'])
    ax2.set_ylabel('Number of Samples', fontsize=11, fontweight='bold')
    ax2.set_xlabel('Price Category', fontsize=11, fontweight='bold')
    ax2.set_title('Sample Distribution by Category', fontsize=13, fontweight='bold', pad=15)
    
    # Add value labels on bars
    for bar in bars:
        height = bar.get_height()
        ax2.text(bar.get_x() + bar.get_width()/2., height,
                f'{int(height)}',
                ha='center', va='bottom', fontweight='bold')
    
    plt.suptitle(f'{model_type.title()} Model - Classification Matrix', 
                 fontsize=15, fontweight='bold', y=0.98)
    plt.tight_layout()
    
    # Save
    output_path = os.path.join(output_dir, f'{model_type}_classification_matrix.png')
    plt.savefig(output_path, dpi=150, bbox_inches='tight', facecolor='white')
    plt.close()
    
    print(f"Saved: {output_path}")
    return report

def generate_normalized_confusion_matrix(y_true, y_pred, model_type, output_dir):
    """Generate normalized confusion matrix (percentages)."""
    # Create price categories
    y_true_categories = pd.qcut(y_true, q=5, labels=['Very Low', 'Low', 'Medium', 'High', 'Very High'])
    y_pred_categories = pd.qcut(y_pred, q=5, labels=['Very Low', 'Low', 'Medium', 'High', 'Very High'])
    
    # Create confusion matrix
    cm = confusion_matrix(y_true_categories, y_pred_categories, 
                          labels=['Very Low', 'Low', 'Medium', 'High', 'Very High'])
    
    # Normalize by row (actual categories)
    cm_normalized = cm.astype('float') / cm.sum(axis=1)[:, np.newaxis] * 100
    
    # Plot
    fig, ax = plt.subplots(figsize=(10, 8))
    sns.heatmap(cm_normalized, annot=True, fmt='.1f', cmap='RdYlGn', 
                xticklabels=['Very Low', 'Low', 'Medium', 'High', 'Very High'],
                yticklabels=['Very Low', 'Low', 'Medium', 'High', 'Very High'],
                ax=ax, cbar_kws={'label': 'Percentage (%)'}, vmin=0, vmax=100)
    
    ax.set_xlabel('Predicted Price Category', fontsize=12, fontweight='bold')
    ax.set_ylabel('Actual Price Category', fontsize=12, fontweight='bold')
    ax.set_title(f'{model_type.title()} Price Prediction - Normalized Confusion Matrix (%)', 
                 fontsize=14, fontweight='bold', pad=20)
    
    plt.tight_layout()
    
    # Save
    output_path = os.path.join(output_dir, f'{model_type}_confusion_matrix_normalized.png')
    plt.savefig(output_path, dpi=150, bbox_inches='tight', facecolor='white')
    plt.close()
    
    print(f"Saved: {output_path}")
    return cm_normalized

def main():
    """Main function to generate all matrices."""
    print("=" * 60)
    print("Generating Classification Matrices for DealGoat Models")
    print("=" * 60)
    
    output_dir = 'performance_metrics'
    os.makedirs(output_dir, exist_ok=True)
    
    # Generate for Laptop Model
    print("\n" + "=" * 60)
    print("Processing Laptop Model")
    print("=" * 60)
    
    try:
        model, scaler, label_encoders, feature_names, df = load_model_and_data('laptop')
        X_scaled, y_true = prepare_laptop_data(df, label_encoders, feature_names, scaler)
        y_pred = model.predict(X_scaled)
        
        laptop_dir = os.path.join(output_dir, 'laptop')
        generate_confusion_matrix(y_true, y_pred, 'laptop', laptop_dir)
        generate_classification_matrix(y_true, y_pred, 'laptop', laptop_dir)
        generate_normalized_confusion_matrix(y_true, y_pred, 'laptop', laptop_dir)
        
        print(f"\nLaptop model matrices generated successfully!")
    except Exception as e:
        print(f"Error processing laptop model: {e}")
        import traceback
        traceback.print_exc()
    
    # Generate for Smartphone Model
    print("\n" + "=" * 60)
    print("Processing Smartphone Model")
    print("=" * 60)
    
    try:
        model, scaler, label_encoders, feature_names, df = load_model_and_data('smartphone')
        X_scaled, y_true = prepare_smartphone_data(df, label_encoders, feature_names, scaler)
        y_pred = model.predict(X_scaled)
        
        # Inverse transform log predictions if needed
        if np.mean(y_pred) < 100:  # Likely log-transformed
            y_pred = np.expm1(y_pred)
        
        smartphone_dir = os.path.join(output_dir, 'smartphone')
        generate_confusion_matrix(y_true, y_pred, 'smartphone', smartphone_dir)
        generate_classification_matrix(y_true, y_pred, 'smartphone', smartphone_dir)
        generate_normalized_confusion_matrix(y_true, y_pred, 'smartphone', smartphone_dir)
        
        print(f"\nSmartphone model matrices generated successfully!")
    except Exception as e:
        print(f"Error processing smartphone model: {e}")
        import traceback
        traceback.print_exc()
    
    print("\n" + "=" * 60)
    print("All matrices generated!")
    print("=" * 60)
    print(f"\nFiles saved to: {output_dir}/")
    print("\nGenerated files:")
    print("  - laptop/laptop_confusion_matrix_detailed.png")
    print("  - laptop/laptop_classification_matrix.png")
    print("  - laptop/laptop_confusion_matrix_normalized.png")
    print("  - smartphone/smartphone_confusion_matrix_detailed.png")
    print("  - smartphone/smartphone_classification_matrix.png")
    print("  - smartphone/smartphone_confusion_matrix_normalized.png")

if __name__ == "__main__":
    main()
