import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Users, Clock, TrendingUp, Calendar, Settings, LogOut, UserCheck, AlertCircle, Activity, Timer, CheckCircle, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface ClockRecord {
  id: string;
  user_id: string;
  clock_in: string;
  clock_out: string | null;
  location: string | null;
  profiles: {
    first_name: string | null;
    last_name: string | null;
  };
}

interface EmployeeStatus {
  user_id: string;
  name: string;
  status: 'in' | 'out';
  clock_in_time?: string;
  duration?: string;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [clockRecords, setClockRecords] = useState<ClockRecord[]>([]);
  const [employeeStatuses, setEmployeeStatuses] = useState<EmployeeStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    clockedIn: 0,
    clockedOut: 0,
    avgHoursToday: 0
  });

  useEffect(() => {
    checkAuth();
    fetchClockRecords();
    fetchEmployeeStatuses();
    fetchStats();
    
    // Set up real-time subscriptions
    const clockChannel = supabase
      .channel('admin_clock_records')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'clock_records'
      }, () => {
        fetchClockRecords();
        fetchEmployeeStatuses();
        fetchStats();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(clockChannel);
    };
  }, []);

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/login");
    }
  };

  const fetchClockRecords = async () => {
    try {
      const { data, error } = await supabase
        .from("clock_records")
        .select("*")
        .order("clock_in", { ascending: false })
        .limit(20);

      if (error) throw error;

      // Fetch profile data separately for each record
      if (data) {
        const recordsWithProfiles = await Promise.all(
          data.map(async (record) => {
            const { data: profile } = await supabase
              .from('profiles')
              .select('first_name, last_name')
              .eq('user_id', record.user_id)
              .maybeSingle();
            
            return {
              ...record,
              profiles: profile || { first_name: 'Unknown', last_name: 'User' }
            };
          })
        );
        setClockRecords(recordsWithProfiles);
      }
    } catch (error) {
      console.error("Error fetching clock records:", error);
      toast({
        title: "Error",
        description: "Failed to load clock records.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployeeStatuses = async () => {
    try {
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("user_id, first_name, last_name");

      if (profilesError) throw profilesError;

      const { data: activeRecords, error: recordsError } = await supabase
        .from("clock_records")
        .select("user_id, clock_in")
        .is("clock_out", null);

      if (recordsError) throw recordsError;

      const statuses: EmployeeStatus[] = profiles?.map(profile => {
        const activeRecord = activeRecords?.find(record => record.user_id === profile.user_id);
        const name = `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Unknown Employee';
        
        if (activeRecord) {
          const clockInTime = new Date(activeRecord.clock_in);
          const duration = calculateDuration(activeRecord.clock_in, null);
          return {
            user_id: profile.user_id,
            name,
            status: 'in' as const,
            clock_in_time: clockInTime.toLocaleTimeString(),
            duration
          };
        } else {
          return {
            user_id: profile.user_id,
            name,
            status: 'out' as const
          };
        }
      }) || [];

      setEmployeeStatuses(statuses);
    } catch (error) {
      console.error("Error fetching employee statuses:", error);
    }
  };

  const fetchStats = async () => {
    try {
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("user_id");

      if (profilesError) throw profilesError;

      const { data: todayRecords, error: todayError } = await supabase
        .from("clock_records")
        .select("clock_in, clock_out")
        .gte("clock_in", new Date().toISOString().split('T')[0]);

      if (todayError) throw todayError;

      const totalEmployees = profiles?.length || 0;
      const clockedIn = employeeStatuses.filter(emp => emp.status === 'in').length;
      const clockedOut = totalEmployees - clockedIn;

      // Calculate average hours worked today
      const completedRecords = todayRecords?.filter(record => record.clock_out) || [];
      const totalHours = completedRecords.reduce((total, record) => {
        if (record.clock_out) {
          const start = new Date(record.clock_in);
          const end = new Date(record.clock_out);
          const diff = end.getTime() - start.getTime();
          return total + (diff / (1000 * 60 * 60));
        }
        return total;
      }, 0);
      
      const avgHoursToday = completedRecords.length > 0 ? totalHours / completedRecords.length : 0;

      setStats({
        totalEmployees,
        clockedIn,
        clockedOut,
        avgHoursToday: Math.round(avgHoursToday * 10) / 10
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const calculateDuration = (clockIn: string, clockOut: string | null) => {
    if (!clockOut) return "In Progress";
    const start = new Date(clockIn);
    const end = new Date(clockOut);
    const diff = end.getTime() - start.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const statsData = [
    { title: "Total Employees", value: stats.totalEmployees.toString(), icon: Users, change: "Active", trend: "neutral" },
    { title: "Currently Clocked In", value: stats.clockedIn.toString(), icon: UserCheck, change: "Live", trend: "up" },
    { title: "Avg Hours Today", value: stats.avgHoursToday.toString(), icon: Clock, change: "Today", trend: "neutral" },
    { title: "Clocked Out", value: stats.clockedOut.toString(), icon: XCircle, change: "Available", trend: "neutral" },
  ];

  const recentActivity = [
    { employee: "Sarah Johnson", action: "Clocked in", time: "8:00 AM", status: "active" },
    { employee: "Mike Chen", action: "Shift ended", time: "5:00 PM", status: "completed" },
    { employee: "Emma Davis", action: "Requested time off", time: "2:30 PM", status: "pending" },
    { employee: "James Wilson", action: "Clocked in", time: "9:15 AM", status: "active" },
  ];

  const quickActions = [
    { label: "Manage Team", icon: Users, path: "/employees", color: "bg-primary" },
    { label: "Leave Requests", icon: Calendar, path: "/leave-management", color: "bg-accent" },
    { label: "Performance", icon: TrendingUp, path: "/performance", color: "bg-secondary" },
    { label: "Settings", icon: Settings, path: "/settings", color: "bg-muted-foreground" },
  ];

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Header */}
      <header className="bg-card/80 backdrop-blur-lg border-b border-border sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Admin Dashboard
            </h1>
            <p className="text-sm text-muted-foreground">Inpath Tech Employee Management</p>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={() => navigate("/employees/new")} className="gap-2">
              Add Employee
            </Button>
            <Button 
              variant="ghost" 
              onClick={handleLogout}
              className="gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statsData.map((stat, index) => (
            <Card 
              key={index} 
              className="bg-card/50 backdrop-blur-sm border-border hover:shadow-glow transition-all duration-300 animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <stat.icon className="w-4 h-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{stat.value}</div>
                <p className={`text-xs ${stat.trend === 'up' ? 'text-primary' : 'text-muted-foreground'} mt-1`}>
                  {stat.change} from last month
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
          {/* Live Employee Status */}
          <Card className="bg-card/50 backdrop-blur-sm border-border lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary animate-pulse" />
                Live Employee Status
              </CardTitle>
              <CardDescription>Real-time clock in/out status</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-muted-foreground text-center py-8">Loading...</p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {employeeStatuses.map((employee) => (
                    <div
                      key={employee.user_id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${
                          employee.status === 'in' ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                        }`} />
                        <div>
                          <p className="font-medium text-foreground">{employee.name}</p>
                          {employee.status === 'in' && employee.clock_in_time && (
                            <p className="text-sm text-muted-foreground">
                              Clocked in at {employee.clock_in_time}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-sm font-medium ${
                          employee.status === 'in' ? 'text-green-600' : 'text-gray-500'
                        }`}>
                          {employee.status === 'in' ? '🟢 Active' : '⚪ Offline'}
                        </p>
                        {employee.duration && (
                          <p className="text-xs text-muted-foreground">{employee.duration}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="bg-card/50 backdrop-blur-sm border-border lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-foreground">Quick Actions</CardTitle>
              <CardDescription>Manage your workspace</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {quickActions.map((action, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="w-full justify-start gap-3 hover:bg-accent/10 hover:border-primary transition-all"
                  onClick={() => action.path !== "#" && navigate(action.path)}
                >
                  <div className={`p-2 rounded-lg ${action.color} text-white`}>
                    <action.icon className="w-4 h-4" />
                  </div>
                  {action.label}
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Clock Records */}
          <Card className="bg-card/50 backdrop-blur-sm border-border lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-foreground">Recent Clock Records</CardTitle>
              <CardDescription>Latest employee clock in/out activity</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-muted-foreground text-center py-8">Loading...</p>
              ) : clockRecords.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No clock records yet</p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {clockRecords.slice(0, 10).map((record) => (
                    <div
                      key={record.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${
                          record.clock_out ? 'bg-muted-foreground' : 'bg-primary animate-pulse'
                        }`} />
                        <div>
                          <p className="font-medium text-foreground text-sm">
                            {record.profiles?.first_name} {record.profiles?.last_name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(record.clock_in).toLocaleTimeString()}
                            {record.clock_out && ` - ${new Date(record.clock_out).toLocaleTimeString()}`}
                          </p>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground font-medium">
                        {calculateDuration(record.clock_in, record.clock_out)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Detailed Time Tracking Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Today's Summary */}
          <Card className="bg-card/50 backdrop-blur-sm border-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Timer className="w-5 h-5 text-secondary" />
                Today's Time Summary
              </CardTitle>
              <CardDescription>Overview of today's working hours</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-muted-foreground text-center py-8">Loading...</p>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 rounded-lg bg-primary/10">
                      <p className="text-2xl font-bold text-primary">{stats.clockedIn}</p>
                      <p className="text-sm text-muted-foreground">Currently Working</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-secondary/10">
                      <p className="text-2xl font-bold text-secondary">{stats.avgHoursToday}h</p>
                      <p className="text-sm text-muted-foreground">Avg Hours Today</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-foreground">Recent Activity:</p>
                    {clockRecords.slice(0, 5).map((record) => (
                      <div key={record.id} className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          {record.profiles?.first_name} {record.profiles?.last_name}
                        </span>
                        <span className="text-foreground">
                          {record.clock_out ? 'Completed' : 'In Progress'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Weekly Overview */}
          <Card className="bg-card/50 backdrop-blur-sm border-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Calendar className="w-5 h-5 text-accent" />
                This Week Overview
              </CardTitle>
              <CardDescription>Weekly attendance and hours tracking</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-7 gap-2">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => (
                    <div key={day} className="text-center">
                      <p className="text-xs text-muted-foreground mb-1">{day}</p>
                      <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center text-xs ${
                        index < 5 ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                      }`}>
                        {index < 5 ? '✓' : '—'}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Week Total Hours</span>
                    <span className="text-foreground font-medium">42.5h</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Attendance Rate</span>
                    <span className="text-green-600 font-medium">100%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Avg Daily Hours</span>
                    <span className="text-foreground font-medium">8.5h</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Alerts Section */}
        <Card className="bg-card/50 backdrop-blur-sm border-border mt-6">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-secondary" />
              Pending Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/10 border border-secondary/20">
                <div>
                  <p className="font-medium text-foreground">3 Time-off Requests</p>
                  <p className="text-sm text-muted-foreground">Require your approval</p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => navigate("/leave-management")}>Review</Button>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-primary/10 border border-primary/20">
                <div>
                  <p className="font-medium text-foreground">Weekly Schedule Draft</p>
                  <p className="text-sm text-muted-foreground">Ready to publish</p>
                </div>
                <Button variant="default" size="sm" onClick={() => navigate("/schedule")}>Publish</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default AdminDashboard;
