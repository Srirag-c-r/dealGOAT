import React from 'react';

const StatCard = ({ title, value, change, icon: Icon, color = 'blue', trend = 'up' }) => {
    const colorClasses = {
        blue: 'bg-executive-primary/10 text-executive-primary border border-executive-primary/20',
        green: 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20',
        red: 'bg-rose-500/10 text-rose-500 border border-rose-500/20',
        yellow: 'bg-amber-500/10 text-amber-500 border border-amber-500/20',
        purple: 'bg-violet-500/10 text-violet-500 border border-violet-500/20',
        indigo: 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20',
    };

    const trendColor = trend === 'up' ? 'text-emerald-500' : 'text-rose-500';

    return (
        <div className="bg-executive-900 border border-white/10 rounded-xl p-6 hover:bg-executive-800 transition-all duration-300 shadow-xl group">
            <div className="flex items-center justify-between">
                <div className="flex-1">
                    <p className="text-sm font-semibold text-executive-400 uppercase tracking-wider">
                        {title}
                    </p>
                    <p className="text-3xl font-bold text-white mt-2 group-hover:text-executive-primary transition-colors">
                        {value}
                    </p>
                    {change !== undefined && (
                        <p className={`text-xs mt-2 ${trendColor} font-bold flex items-center`}>
                            <span className="mr-1">{trend === 'up' ? '↑' : '↓'} {Math.abs(change)}%</span>
                            <span className="text-executive-600 font-normal">from last period</span>
                        </p>
                    )}
                </div>
                <div className={`${colorClasses[color]} p-3 rounded-xl transition-transform group-hover:scale-110 duration-300`}>
                    <Icon className="w-6 h-6" />
                </div>
            </div>
        </div>
    );
};

export default StatCard;
