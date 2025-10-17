import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, User, Mail, Phone, Calendar, Clock, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface EmployeeData {
  user_id: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  role: string;
  created_at: string;
  total_hours: number;
  clock_records: any[];
  leave_requests: any[];
  performance_reviews: any[];
}

const EmployeeDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();
  const [employee, setEmployee] = useState<EmployeeData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchEmployeeDetails();
    }
  }, [id]);

  const fetchEmployeeDetails = async () => {
    try {
      // Get employee profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', id)
        .single();

      if (profileError) throw profileError;

      // Get employee role
      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', id)
        .single();

      // Get clock records
      const { data: clockRecords } = await supabase
        .from('clock_records')
        .select('*')
        .eq('user_id', id)
        .order('clock_in', { ascending: false })
        .limit(10);

      // Get leave requests
      const { data: leaveRequests } = await supabase
        .from('leave_requests')
        .select('*')
        .eq('user_id', id)
        .order('created_at', { ascending: false })
        .limit(5);

      // Get performance reviews
      const { data: reviews } = await supabase
        .from('performance_reviews')
        .select('*')
        .eq('user_id', id)
        .order('review_date', { ascending: false })
        .limit(5);

      // Calculate total hours
      const completedRecords = clockRecords?.filter(r => r.clock_out) || [];
      const totalHours = completedRecords.reduce((total, record) => {
        const start = new Date(record.clock_in);
        const end = new Date(record.clock_out);
        const diff = end.getTime() - start.getTime();
        return total + (diff / (1000 * 60 * 60));
      }, 0);

      setEmployee({
        ...profile,
        role: roleData?.role || 'employee',
        total_hours: Math.round(totalHours * 10) / 10,
        clock_records: clockRecords || [],
        leave_requests: leaveRequests || [],
        performance_reviews: reviews || []
      });
    } catch (error) {
      console.error('Error fetching employee details:', error);
      toast({
        title: "Error",
        description: "Failed to load employee details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (clockIn: string, clockOut: string | null) => {
    if (!clockOut) return "In Progress";
    const start = new Date(clockIn);
    const end = new Date(clockOut);
    const diff = end.getTime() - start.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Employee not found</p>
          <Button onClick={() => navigate("/employees")}>Back to Employees</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle p-6">
      <div className="max-w-6xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate("/employees")}
          className="mb-6 gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Employees
        </Button>

        {/* Employee Header */}
        <Card className="mb-6 bg-card/50 backdrop-blur-sm border-border">
          <CardContent className="pt-6">
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 rounded-xl bg-gradient-primary flex items-center justify-center text-white text-2xl font-bold">
                {employee.first_name?.[0]}{employee.last_name?.[0]}
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  {employee.first_name} {employee.last_name}
                </h1>
                <p className="text-muted-foreground capitalize mb-4">
                  {employee.role}
                </p>
                <div className="flex flex-wrap gap-4 text-sm">
                  {employee.phone && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="w-4 h-4" />
                      {employee.phone}
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    Joined {new Date(employee.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card className="bg-card/50 backdrop-blur-sm border-border">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Total Hours
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-foreground">{employee.total_hours}h</p>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm border-border">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Leave Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-foreground">{employee.leave_requests.length}</p>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm border-border">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Performance Reviews
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-foreground">{employee.performance_reviews.length}</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-card/50 backdrop-blur-sm border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Recent Clock Records</CardTitle>
            </CardHeader>
            <CardContent>
              {employee.clock_records.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No clock records</p>
              ) : (
                <div className="space-y-3">
                  {employee.clock_records.map((record) => (
                    <div key={record.id} className="flex justify-between items-center p-3 rounded-lg bg-muted/30">
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {new Date(record.clock_in).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(record.clock_in).toLocaleTimeString()}
                          {record.clock_out && ` - ${new Date(record.clock_out).toLocaleTimeString()}`}
                        </p>
                      </div>
                      <div className="text-sm font-medium text-foreground">
                        {formatDuration(record.clock_in, record.clock_out)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Leave Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {employee.leave_requests.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No leave requests</p>
              ) : (
                <div className="space-y-3">
                  {employee.leave_requests.map((request) => (
                    <div key={request.id} className="p-3 rounded-lg bg-muted/30">
                      <div className="flex justify-between items-start mb-2">
                        <p className="text-sm font-medium text-foreground capitalize">{request.leave_type}</p>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          request.status === 'approved' ? 'bg-green-100 text-green-700' :
                          request.status === 'rejected' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {request.status}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {new Date(request.start_date).toLocaleDateString()} - {new Date(request.end_date).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDetail;
