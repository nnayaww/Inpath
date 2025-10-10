import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Users, Clock, TrendingUp, Calendar, Settings, LogOut, UserCheck, AlertCircle } from "lucide-react";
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

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [clockRecords, setClockRecords] = useState<ClockRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
    fetchClockRecords();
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
        .select(`
          *,
          profiles (
            first_name,
            last_name
          )
        `)
        .order("clock_in", { ascending: false })
        .limit(10);

      if (error) throw error;
      setClockRecords(data || []);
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

  const stats = [
    { title: "Total Employees", value: "48", icon: Users, change: "+12%", trend: "up" },
    { title: "Clocked In", value: "32", icon: UserCheck, change: "Today", trend: "neutral" },
    { title: "Avg. Hours/Week", value: "38.5", icon: Clock, change: "+2.3h", trend: "up" },
    { title: "Performance Score", value: "94%", icon: TrendingUp, change: "+5%", trend: "up" },
  ];

  const recentActivity = [
    { employee: "Sarah Johnson", action: "Clocked in", time: "8:00 AM", status: "active" },
    { employee: "Mike Chen", action: "Shift ended", time: "5:00 PM", status: "completed" },
    { employee: "Emma Davis", action: "Requested time off", time: "2:30 PM", status: "pending" },
    { employee: "James Wilson", action: "Clocked in", time: "9:15 AM", status: "active" },
  ];

  const quickActions = [
    { label: "Manage Team", icon: Users, path: "/employees", color: "bg-primary" },
    { label: "View Schedule", icon: Calendar, path: "/schedule", color: "bg-accent" },
    { label: "Performance", icon: TrendingUp, path: "/performance", color: "bg-secondary" },
    { label: "Settings", icon: Settings, path: "#", color: "bg-muted-foreground" },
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
          {stats.map((stat, index) => (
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
          <Card className="bg-card/50 backdrop-blur-sm border-border lg:col-span-2">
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
                <div className="space-y-4">
                  {clockRecords.map((record) => (
                    <div
                      key={record.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-2 h-2 rounded-full ${
                          record.clock_out ? 'bg-muted-foreground' : 'bg-primary animate-pulse'
                        }`} />
                        <div>
                          <p className="font-medium text-foreground">
                            {record.profiles?.first_name} {record.profiles?.last_name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(record.clock_in).toLocaleString()}
                            {record.clock_out && ` - ${new Date(record.clock_out).toLocaleTimeString()}`}
                          </p>
                        </div>
                      </div>
                      <div className="text-sm text-muted-foreground font-medium">
                        {calculateDuration(record.clock_in, record.clock_out)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
                <Button variant="secondary" size="sm">Review</Button>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-primary/10 border border-primary/20">
                <div>
                  <p className="font-medium text-foreground">Weekly Schedule Draft</p>
                  <p className="text-sm text-muted-foreground">Ready to publish</p>
                </div>
                <Button variant="default" size="sm">Publish</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default AdminDashboard;
