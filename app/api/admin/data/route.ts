import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function GET(req: Request) {
  try {
    await dbConnect();
    
    // Fetch all users/clients who completed payments
    const users = await User.find({ status: 'completed' }).sort({ createdAt: -1 });
    
    // Calculate stats
    const totalSales = users.length;
    const totalRevenue = users.reduce((acc, user) => acc + (user.amount || 0), 0);
    
    // Prepare chart data (sales per day for the last 7 days)
    const chartDataMap: { [key: string]: number } = {};
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateKey = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      chartDataMap[dateKey] = 0;
    }

    users.forEach(user => {
      const dateKey = new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (chartDataMap[dateKey] !== undefined) {
        chartDataMap[dateKey]++;
      }
    });

    const chartData = Object.entries(chartDataMap).map(([date, sales]) => ({
      date,
      sales
    }));

    return NextResponse.json({
      stats: {
        totalSales,
        totalRevenue,
        activeUsers: users.length
      },
      users,
      chartData
    });
  } catch (error: any) {
    console.error('Admin data fetch error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

