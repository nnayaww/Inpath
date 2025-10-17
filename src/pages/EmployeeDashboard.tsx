import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Clock, Coffee, LogOut, Calendar, Users, BarChart3, Settings, Timer, CheckCircle, XCircle } from "lucide-react";
import Logo from "@/components/Logo";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const EmployeeDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [clockInTime, setClockInTime] = useState<Date | null>(null);
  const [todayHours, setTodayHours] = useState(0);
  const [weeklyHours, setWeeklyHours] = useState(0);
  const [loading, setLoading] = useState(true);

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Check clock status and fetch data
  useEffect(() => {
    checkClockStatus();
    fetchTimeData();
    
    // Set up real-time subscription
    const channel = supabase
      .channel('employee_clock_status')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'clock_records'
      }, () => {
        checkClockStatus();
        fetchTimeData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const checkClockStatus = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: activeRecord, error } = await supabase
        .from("clock_records")
        .select("*")
        .eq("user_id", user.id)
        .is("clock_out", null)
        .order("clock_in", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;

      if (activeRecord) {
        setIsClockedIn(true);
        setClockInTime(new Date(activeRecord.clock_in));
      } else {
        setIsClockedIn(false);
        setClockInTime(null);
      }
    } catch (error) {
      console.error("Error checking clock status:", error);
    }
  };

  const fetchTimeData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const today = new Date().toISOString().split('T')[0];
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());

      // Fetch today's hours
      const { data: todayRecords, error: todayError } = await supabase
        .from("clock_records")
        .select("clock_in, clock_out")
        .eq("user_id", user.id)
        .gte("clock_in", today);

      if (todayError) throw todayError;

      // Fetch weekly hours
      const { data: weekRecords, error: weekError } = await supabase
        .from("clock_records")
        .select("clock_in, clock_out")
        .eq("user_id", user.id)
        .gte("clock_in", weekStart.toISOString());

      if (weekError) throw weekError;

      // Calculate today's hours
      const todayHoursWorked = (todayRecords || []).reduce((total, record) => {
        if (record.clock_out) {
          const start = new Date(record.clock_in);
          const end = new Date(record.clock_out);
          return total + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
        } else if (isClockedIn && clockInTime) {
          // Add current session hours
          const start = new Date(record.clock_in);
          const now = new Date();
          return total + (now.getTime() - start.getTime()) / (1000 * 60 * 60);
        }
        return total;
      }, 0);

      // Calculate weekly hours
      const weekHoursWorked = (weekRecords || []).reduce((total, record) => {
        if (record.clock_out) {
          const start = new Date(record.clock_in);
          const end = new Date(record.clock_out);
          return total + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
        }
        return total;
      }, 0);

      setTodayHours(Math.round(todayHoursWorked * 10) / 10);
      setWeeklyHours(Math.round(weekHoursWorked * 10) / 10);
    } catch (error) {
      console.error("Error fetching time data:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateDuration = (startTime: Date, endTime: Date) => {
    const diff = endTime.getTime() - startTime.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const activities = [
    {
      icon: Clock,
      title: "Clock In/Out",
      description: "Record your work hours",
      color: "from-primary to-accent",
      path: "/clock-in-out",
    },
    {
      icon: Calendar,
      title: "Schedule",
      description: "View your work schedule",
      color: "from-secondary to-primary",
      path: "/schedule",
    },
    {
      icon: Users,
      title: "Team",
      description: "Connect with colleagues",
      color: "from-accent to-primary",
      path: "/team",
    },
    {
      icon: BarChart3,
      title: "Performance",
      description: "Track your metrics",
      color: "from-primary to-secondary",
      path: "/performance",
    },
  ];

  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [recentLeaves, setRecentLeaves] = useState<any[]>([]);

  // Fetch recent activity and leaves
  useEffect(() => {
    fetchRecentActivity();
    fetchRecentLeaves();

    // Real-time subscription for leave requests
    const leaveChannel = supabase
      .channel('employee_leave_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'leave_requests'
      }, () => {
        fetchRecentLeaves();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(leaveChannel);
    };
  }, []);

  const fetchRecentActivity = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('clock_records')
        .select('*')
        .eq('user_id', user.id)
        .order('clock_in', { ascending: false })
        .limit(5);

      if (error) throw error;

      const activities = data?.flatMap(record => {
        const items = [];
        items.push({
          label: 'Clock In',
          sub: record.location || 'Office',
          time: new Date(record.clock_in).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
          }),
          icon: Clock,
          color: 'bg-emerald-500/15 text-emerald-600'
        });
        
        if (record.clock_out) {
          items.push({
            label: 'Clock Out',
            sub: record.location || 'Office',
            time: new Date(record.clock_out).toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              hour12: true
            }),
            icon: Clock,
            color: 'bg-rose-500/15 text-rose-600'
          });
        }
        
        return items;
      }) || [];

      setRecentActivity(activities);
    } catch (error) {
      console.error('Error fetching recent activity:', error);
    }
  };

  const fetchRecentLeaves = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('leave_requests')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(3);

      if (error) throw error;

      setRecentLeaves(data || []);
    } catch (error) {
      console.error('Error fetching recent leaves:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle p-6">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-card shadow-glow flex items-center justify-center">
              <Logo className="w-14 h-14 object-contain" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Employee Dashboard</h1>
              <p className="text-muted-foreground">Manage your work activities</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleLogout} className="gap-2 rounded-xl">
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </div>

        {/* Real-time Status Card */}
        <Card className="mb-8 border-border/50 rounded-2xl bg-gradient-subtle">
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Current Time */}
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <Clock className="w-8 h-8 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground mb-1">Current Time</p>
                <p className="text-2xl font-bold text-foreground">
                  {currentTime.toLocaleTimeString()}
                </p>
              </div>

              {/* Clock Status */}
              <div className="text-center">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3 ${
                  isClockedIn ? 'bg-green-100' : 'bg-gray-100'
                }`}>
                  {isClockedIn ? (
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  ) : (
                    <XCircle className="w-8 h-8 text-gray-600" />
                  )}
                </div>
                <p className="text-sm text-muted-foreground mb-1">Status</p>
                <p className={`text-2xl font-bold ${
                  isClockedIn ? 'text-green-600' : 'text-gray-600'
                }`}>
                  {isClockedIn ? 'Clocked In' : 'Clocked Out'}
                </p>
                {isClockedIn && clockInTime && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Since {clockInTime.toLocaleTimeString()}
                  </p>
                )}
              </div>

              {/* Today's Hours */}
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-secondary/10 flex items-center justify-center mx-auto mb-3">
                  <Timer className="w-8 h-8 text-secondary" />
                </div>
                <p className="text-sm text-muted-foreground mb-1">Today's Hours</p>
                <p className="text-2xl font-bold text-foreground">
                  {todayHours}h
                </p>
                {isClockedIn && clockInTime && (
                  <p className="text-xs text-muted-foreground mt-1">
                    +{calculateDuration(clockInTime, currentTime)}
                  </p>
                )}
              </div>

              {/* Weekly Hours */}
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-3">
                  <BarChart3 className="w-8 h-8 text-accent" />
                </div>
                <p className="text-sm text-muted-foreground mb-1">This Week</p>
                <p className="text-2xl font-bold text-foreground">
                  {weeklyHours}h
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {Math.round(weeklyHours / 5)}h avg/day
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Activity Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {activities.map((activity, index) => {
            const Icon = activity.icon;
            return (
              <Card
                key={index}
                onClick={() => navigate(activity.path)}
                className="group relative overflow-hidden border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-glow cursor-pointer rounded-2xl"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="p-8">
                  <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br ${activity.color} mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                    {activity.title}
                  </h3>
                  <p className="text-muted-foreground">{activity.description}</p>
                </div>
                <div className="absolute inset-0 bg-gradient-primary opacity-0 group-hover:opacity-5 transition-opacity duration-300" />
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Recent Activity */}
          <Card className="lg:col-span-2 p-6 border-border/50">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-primary text-white flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-foreground">Recent Activity</h2>
            </div>
            <div className="space-y-3">
              {recentActivity.map((a, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 rounded-xl bg-card border border-border/50">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${a.color}`}>
                      <a.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{a.label}</p>
                      <p className="text-xs text-muted-foreground">{a.sub}</p>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">{a.time}</div>
                </div>
              ))}
            </div>
          </Card>

          {/* Leaves */}
          <Card className="p-6 border-border/50">
            <h2 className="text-xl font-bold text-foreground mb-4">Recent Leaves</h2>
            <div className="space-y-3">
              {recentLeaves.length === 0 ? (
                <p className="text-center text-muted-foreground text-sm">No leave requests</p>
              ) : (
                recentLeaves.map((l, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 rounded-xl bg-card border border-border/50">
                    <div>
                      <p className="font-medium text-foreground">
                        {new Date(l.start_date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </p>
                      <p className="text-xs text-muted-foreground">{l.leave_type}</p>
                    </div>
                    <Badge variant="secondary" className="capitalize">{l.status}</Badge>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* Quick Settings */}
        <Card className="border-border/50 rounded-2xl p-6 bg-gradient-subtle">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center">
                <Settings className="w-6 h-6 text-foreground" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Quick Settings</h3>
                <p className="text-sm text-muted-foreground">Manage your preferences</p>
              </div>
            </div>
            <Button variant="ghost" className="rounded-xl" onClick={() => navigate('/settings')}>
              Configure
            </Button>
          </div>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          © 2025 Inpath Tech. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default EmployeeDashboard;


