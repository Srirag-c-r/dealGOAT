import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const MetricCard = ({ title, value, change, icon: Icon, color = 'blue', trend, subtitle }) => {
    const colorClasses = {
        blue: 'bg-greek-aegean/10 text-greek-aegean border border-greek-aegean/30',
        green: 'bg-greek-gold/20 text-greek-gold border border-greek-gold/30',
        red: 'bg-greek-darkRed/20 text-greek-darkRed border border-greek-darkRed/30',
        yellow: 'bg-greek-bronze/20 text-greek-bronze border border-greek-bronze/30',
        purple: 'bg-greek-onyx text-greek-marble border border-greek-stone/30',
        indigo: 'bg-greek-midnight text-greek-aegean border border-greek-aegean/20',
    };

    const getTrendIcon = () => {
        if (trend === 'up') return <TrendingUp className="w-4 h-4 text-greek-gold" />;
        if (trend === 'down') return <TrendingDown className="w-4 h-4 text-greek-darkRed" />;
        return <Minus className="w-4 h-4 text-gray-400" />;
    };

    const getTrendColor = () => {
        if (trend === 'up') return 'text-greek-gold';
        if (trend === 'down') return 'text-red-600';
        return 'text-gray-600';
    };

    return (
        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
                    {Icon && <Icon className="w-6 h-6" />}
                </div>
                {change !== undefined && (
                    <div className="flex items-center space-x-1">
                        {getTrendIcon()}
                        <span className={`text-sm font-medium ${getTrendColor()}`}>
                            {change > 0 ? '+' : ''}{change}
                        </span>
                    </div>
                )}
            </div>
            <h3 className="text-gray-600 text-sm font-medium mb-1">{title}</h3>
            <p className="text-3xl font-bold text-gray-900">{value}</p>
            {subtitle && <p className="text-sm text-gray-500 mt-2">{subtitle}</p>}
        </div>
    );
};

export default MetricCard;
