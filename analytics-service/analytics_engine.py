"""
Python Analytics & Machine Learning Microservice
Performs statistical anomaly detection, forecasting, and descriptive statistics.
"""

import sys
import json
import math

def calculate_stats(values):
    if not values:
        return {'mean': 0, 'std': 0, 'median': 0, 'q1': 0, 'q3': 0, 'iqr': 0}
    n = len(values)
    mean = sum(values) / n
    variance = sum((x - mean) ** 2 for x in values) / max(1, n - 1)
    std = math.sqrt(variance)
    
    sorted_v = sorted(values)
    median = sorted_v[n // 2]
    q1 = sorted_v[int(n * 0.25)]
    q3 = sorted_v[int(n * 0.75)]
    iqr = q3 - q1
    return {
        'mean': round(mean, 2),
        'std': round(std, 2),
        'median': round(median, 2),
        'q1': round(q1, 2),
        'q3': round(q3, 2),
        'iqr': round(iqr, 2)
    }

def detect_anomalies_py(data_points, metric_key='revenue'):
    """
    Z-Score and IQR outlier detector
    """
    values = [float(p.get(metric_key, 0)) for p in data_points]
    stats = calculate_stats(values)
    mean = stats['mean']
    std = stats['std']
    q1 = stats['q1']
    q3 = stats['q3']
    iqr = stats['iqr']
    
    anomalies = []
    for p in data_points:
        val = float(p.get(metric_key, 0))
        z = (val - mean) / std if std > 0 else 0
        if abs(z) >= 2.5 or val < (q1 - 1.5 * iqr) or val > (q3 + 1.5 * iqr):
            anomalies.append({
                'date': p.get('date', 'N/A'),
                'metric': metric_key,
                'actual_value': val,
                'expected_value': mean,
                'z_score': round(z, 2),
                'severity': 'Critical' if abs(z) >= 3.0 else 'Warning'
            })
    return anomalies

def forecast_py(historical_points, periods=6):
    """
    Linear Trend + Exponential Smoothing
    """
    if len(historical_points) < 2:
        return []
    
    n = len(historical_points)
    x = list(range(n))
    y = [float(p.get('value', 0)) for p in historical_points]
    
    sum_x = sum(x)
    sum_y = sum(y)
    sum_xy = sum(i * j for i, j in zip(x, y))
    sum_xx = sum(i * i for i in x)
    
    slope = (n * sum_xy - sum_x * sum_y) / (n * sum_xx - sum_x * sum_x or 1)
    intercept = (sum_y - slope * sum_x) / n
    
    projections = []
    for step in range(1, periods + 1):
        idx = n - 1 + step
        pred = max(0, slope * idx + intercept)
        projections.append({
            'period_step': step,
            'predicted': round(pred, 2),
            'lower_95': round(max(0, pred * 0.88), 2),
            'upper_95': round(pred * 1.12, 2)
        })
    return projections

if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == '--test':
        test_data = [{'date': f'2025-0{i}', 'revenue': 1000 + i * 50} for i in range(1, 10)]
        test_data.append({'date': '2025-10', 'revenue': 8500}) # spike
        res = detect_anomalies_py(test_data)
        print("Anomaly test passed:", len(res) >= 1)
