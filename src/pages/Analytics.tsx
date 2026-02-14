import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Trash2 } from 'lucide-react';
import { getSessions, clearSessions, type AnalyticsEntry } from '../utils/analyticsStore';
import NavBar from '../components/NavBar';

const Analytics: React.FC = () => {
    const [sessions, setSessions] = useState<AnalyticsEntry[]>([]);

    useEffect(() => {
        setSessions(getSessions());
    }, []);

    const handleClear = () => {
        if (confirm('Are you sure you want to clear all analytics data?')) {
            clearSessions();
            setSessions([]);
        }
    };

    const totalSelfies = sessions.length;

    // Prepare Chart Data
    const buckets = { none: 0, weak: 0, strong: 0, exact: 0 };
    sessions.forEach(s => buckets[s.matchBucket]++);

    const chartData = [
        { name: 'No Match', count: buckets.none, color: '#CC0044' },
        { name: 'Weak', count: buckets.weak, color: '#F2E205' },
        { name: 'Strong', count: buckets.strong, color: '#44CC00' },
        { name: 'Exact', count: buckets.exact, color: '#0044CC' },
    ];

    // Mismatch Reasons
    const reasons: Record<string, number> = {};
    sessions.filter(s => s.mismatchReason).forEach(s => {
        const reason = s.mismatchReason!;
        reasons[reason] = (reasons[reason] || 0) + 1;
    });

    return (
        <div className="min-h-screen bg-gray-50 pb-20 pt-[80px]">
            <NavBar />

            <div className="container max-w-2xl mx-auto p-4 bg-transparent shadow-none">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl text-navy">Analytics Dashboard</h1>
                    <button
                        onClick={handleClear}
                        className="flex items-center gap-2 text-error hover:bg-red-50 px-3 py-1 rounded-lg transition-colors"
                    >
                        <Trash2 size={18} /> Clear Data
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    <div className="card flex-col items-center justify-center py-8">
                        <span className="text-gray-500 text-sm uppercase tracking-wider font-bold">Total Processed</span>
                        <span className="text-[4rem] font-bold text-navy leading-none mt-2">{totalSelfies}</span>
                    </div>

                    <div className="card p-4">
                        <h3 className="text-sm font-bold text-gray-500 mb-4 uppercase text-center">Match Distribution</h3>
                        <div className="h-32 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData}>
                                    <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} />
                                    <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Mismatch Reasons Table */}
                {Object.keys(reasons).length > 0 && (
                    <div className="card mb-8">
                        <h3 className="text-navy text-lg mb-4">Mismatch Reasons</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-500 uppercase bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-2">Reason</th>
                                        <th className="px-4 py-2 text-right">Count</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {Object.entries(reasons).sort(([, a], [, b]) => b - a).map(([reason, count]) => (
                                        <tr key={reason} className="border-b last:border-0 border-gray-100">
                                            <td className="px-4 py-3 font-medium text-navy">{reason}</td>
                                            <td className="px-4 py-3 text-right text-gray-600">{count}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Recent Sessions */}
                <div className="card">
                    <h3 className="text-navy text-lg mb-4">Recent Sessions</h3>
                    {sessions.length === 0 ? (
                        <p className="text-gray-400 text-center py-4">No data recorded yet.</p>
                    ) : (
                        <div className="flex flex-col gap-0">
                            {sessions.slice(0, 10).map((session) => (
                                <div key={session.id} className="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
                                    <div>
                                        <div className="font-bold text-navy">{session.matchPercentage}% Match</div>
                                        <div className="text-xs text-gray-400">{new Date(session.timestamp).toLocaleString()}</div>
                                    </div>
                                    <span
                                        className={`px-2 py-1 rounded text-xs font-bold uppercase ${session.matchBucket === 'exact' ? 'bg-blue-100 text-blue-700' :
                                            session.matchBucket === 'strong' ? 'bg-green-100 text-green-700' :
                                                session.matchBucket === 'weak' ? 'bg-yellow-100 text-yellow-700' :
                                                    'bg-red-100 text-red-700'
                                            }`}
                                    >
                                        {session.matchBucket}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default Analytics;
