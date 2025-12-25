'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Users, 
  Database, 
  TrendingUp, 
  DollarSign, 
  LayoutDashboard, 
  LogOut,
  ChevronRight,
  Search,
  Calendar as CalendarIcon,
  CreditCard,
  Mail,
  Phone,
  BarChart3,
  Filter,
  X as CloseIcon
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { format, subDays, isWithinInterval, startOfDay, endOfDay } from 'date-fns';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState<{ start: Date | null, end: Date | null }>({
    start: subDays(new Date(), 30),
    end: new Date()
  });
  const router = useRouter();

  useEffect(() => {
    const auth = localStorage.getItem('isAdminAuthenticated');
    if (auth !== 'true') {
      router.push('/superadmin/login');
    } else {
      fetchAdminData();
    }
  }, []);

  const fetchAdminData = async () => {
    try {
      const res = await fetch('/api/admin/data');
      const jsonData = await res.json();
      setData(jsonData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('isAdminAuthenticated');
    router.push('/superadmin/login');
  };

  const filteredData = useMemo(() => {
    if (!data?.users) return { users: [], stats: { totalSales: 0, totalRevenue: 0, activeUsers: 0 }, chartData: [] };

    let users = data.users;

    // Apply Date Filter
    if (dateFilter.start && dateFilter.end) {
      users = users.filter((user: any) => {
        const userDate = new Date(user.createdAt);
        return isWithinInterval(userDate, {
          start: startOfDay(dateFilter.start!),
          end: endOfDay(dateFilter.end!)
        });
      });
    }

    // Apply Search Filter
    const filteredUsers = users.filter((user: any) => 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone.includes(searchTerm) ||
      user.paymentId?.includes(searchTerm)
    );

    const totalSales = filteredUsers.length;
    const totalRevenue = filteredUsers.reduce((acc: number, user: any) => acc + (user.amount || 0), 0);

    // Recalculate Chart Data for the filtered users
    const chartDataMap: { [key: string]: number } = {};
    const today = dateFilter.end || new Date();
    const daysToShow = 7;
    for (let i = daysToShow - 1; i >= 0; i--) {
      const d = subDays(today, i);
      const dateKey = format(d, 'MMM d');
      chartDataMap[dateKey] = 0;
    }

    filteredUsers.forEach((user: any) => {
      const dateKey = format(new Date(user.createdAt), 'MMM d');
      if (chartDataMap[dateKey] !== undefined) {
        chartDataMap[dateKey]++;
      }
    });

    const chartData = Object.entries(chartDataMap).map(([date, sales]) => ({
      date,
      sales
    }));

    return {
      users: filteredUsers,
      stats: {
        totalSales,
        totalRevenue,
        activeUsers: filteredUsers.length
      },
      chartData
    };
  }, [data, searchTerm, dateFilter]);

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar ... (remains same) */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col fixed h-full z-20">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="bg-blue-600 p-2 rounded-xl">
            <Database className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-black tracking-tight">DATAhive Admin</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 mt-4">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <LayoutDashboard className="h-5 w-5" />
            <span className="font-bold">Dashboard</span>
          </button>
          <button
            onClick={() => setActiveTab('clients')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'clients' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Users className="h-5 w-5" />
            <span className="font-bold">Clients</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all font-bold"
          >
            <LogOut className="h-5 w-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8">
        <header className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-900 capitalize">{activeTab}</h1>
            <p className="text-slate-500 font-medium">Welcome back, Superadmin</p>
          </div>
          
          <div className="flex flex-col items-end gap-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-sm">
                <CalendarIcon className="h-4 w-4 text-blue-600" />
                <input 
                  type="date" 
                  className="text-xs font-bold text-slate-600 outline-none border-none bg-transparent"
                  value={dateFilter.start ? format(dateFilter.start, 'yyyy-MM-dd') : ''}
                  onChange={(e) => setDateFilter(prev => ({ ...prev, start: e.target.value ? new Date(e.target.value) : null }))}
                />
                <span className="text-slate-300 font-bold">to</span>
                <input 
                  type="date" 
                  className="text-xs font-bold text-slate-600 outline-none border-none bg-transparent"
                  value={dateFilter.end ? format(dateFilter.end, 'yyyy-MM-dd') : ''}
                  onChange={(e) => setDateFilter(prev => ({ ...prev, end: e.target.value ? new Date(e.target.value) : null }))}
                />
                {(dateFilter.start || dateFilter.end) && (
                  <button 
                    onClick={() => setDateFilter({ start: null, end: null })}
                    className="ml-1 p-1 hover:bg-slate-100 rounded-md text-slate-400"
                  >
                    <CloseIcon className="h-3 w-3" />
                  </button>
                )}
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="rounded-xl border-slate-200 text-slate-600 font-bold flex gap-2 h-[38px]"
                onClick={() => setDateFilter({ start: subDays(new Date(), 7), end: new Date() })}
              >
                <Filter className="h-3.5 w-3.5" />
                Last 7 Days
              </Button>
            </div>
          </div>
        </header>

        {activeTab === 'dashboard' ? (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-100 p-3 rounded-2xl text-blue-600">
                      <TrendingUp className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Total Sales</p>
                      <h3 className="text-2xl font-black text-slate-900">{filteredData.stats.totalSales}</h3>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="bg-green-100 p-3 rounded-2xl text-green-600">
                      <DollarSign className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Total Revenue</p>
                      <h3 className="text-2xl font-black text-slate-900">₹{filteredData.stats.totalRevenue}</h3>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="bg-purple-100 p-3 rounded-2xl text-purple-600">
                      <Users className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Active Clients</p>
                      <h3 className="text-2xl font-black text-slate-900">{filteredData.stats.activeUsers}</h3>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Chart */}
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-blue-600" />
                  Selling Rate ({dateFilter.start ? format(dateFilter.start, 'MMM d') : 'Start'} - {dateFilter.end ? format(dateFilter.end, 'MMM d') : 'End'})
                </CardTitle>
              </CardHeader>
              <CardContent className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={filteredData.chartData}>
                    <defs>
                      <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }}
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }}
                    />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="sales" 
                      stroke="#2563eb" 
                      strokeWidth={3} 
                      fillOpacity={1} 
                      fill="url(#colorSales)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Recent Orders Preview */}
            <Card className="border-none shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-bold">Filtered Purchases</CardTitle>
                <Button 
                  onClick={() => setActiveTab('clients')}
                  variant="ghost" 
                  size="sm" 
                  className="text-blue-600 font-bold hover:text-blue-700 hover:bg-blue-50"
                >
                  View All <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-slate-50">
                    <TableRow>
                      <TableHead className="font-bold text-slate-500">Client</TableHead>
                      <TableHead className="font-bold text-slate-500 text-center">Amount</TableHead>
                      <TableHead className="font-bold text-slate-500">Payment ID</TableHead>
                      <TableHead className="font-bold text-slate-500">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredData.users.slice(0, 5).map((user: any) => (
                      <TableRow key={user._id} className="hover:bg-slate-50/50">
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900">{user.name}</span>
                            <span className="text-xs text-slate-500">{user.email}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center font-black text-green-600">₹{user.amount}</TableCell>
                        <TableCell>
                          <span className="text-xs font-mono bg-slate-100 px-2 py-1 rounded-md text-slate-600">
                            {user.paymentId}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm font-medium text-slate-600">
                          {format(new Date(user.createdAt), 'MMM d, yyyy')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card className="border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-6">
              <CardTitle className="text-lg font-bold">Client Database</CardTitle>
              <div className="relative w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  placeholder="Search name, email, or payment ID..." 
                  className="pl-10 h-10 bg-slate-50 border-slate-200 rounded-xl"
                  value={searchTerm}
                  onChange={(e) => setSearchSearchTerm(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow>
                    <TableHead className="font-bold text-slate-500">Client Details</TableHead>
                    <TableHead className="font-bold text-slate-500">Contact</TableHead>
                    <TableHead className="font-bold text-slate-500 text-center">Amount</TableHead>
                    <TableHead className="font-bold text-slate-500">Transaction ID</TableHead>
                    <TableHead className="font-bold text-slate-500">Date & Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.users.map((user: any) => (
                    <TableRow key={user._id} className="hover:bg-slate-50/50">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-black">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900">{user.name}</span>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter text-green-600">Verified Client</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                            <Mail className="h-3 w-3" />
                            {user.email}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                            <Phone className="h-3 w-3" />
                            {user.phone}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="font-black text-green-600 text-lg">₹{user.amount}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-bold text-slate-400">RAZORPAY ID</span>
                          <span className="text-xs font-mono bg-slate-100 px-2 py-1 rounded-md text-slate-600">
                            {user.paymentId}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-slate-700">{format(new Date(user.createdAt), 'MMM d, yyyy')}</span>
                          <span className="text-[10px] text-slate-400 font-medium">{format(new Date(user.createdAt), 'hh:mm a')}</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filteredData.users.length === 0 && (
                <div className="py-20 text-center">
                  <div className="bg-slate-100 h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="h-8 w-8 text-slate-300" />
                  </div>
                  <p className="text-slate-500 font-bold">No clients found matching your criteria.</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}

