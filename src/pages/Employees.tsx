import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Plus, Search, User, UserRound, RefreshCw, Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useUserRole } from "@/hooks/useUserRole";

interface Employee {
  user_id: string;
  first_name: string | null;
  last_name: string | null;
  role: string;
  is_active: boolean;
  profile_active: boolean;
  last_activity?: string;
}

const Employees = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { role } = useUserRole();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchEmployees();
    
    // Set up real-time subscription
    const channel = supabase
      .channel('employees_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'profiles'
      }, () => {
        fetchEmployees();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchEmployees = async () => {
    try {
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('user_id, first_name, last_name, is_active')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Get roles for each user
      const { data: roles } = await supabase
        .from('user_roles')
        .select('user_id, role');

      // Get active clock records to determine status
      const { data: activeRecords } = await supabase
        .from('clock_records')
        .select('user_id')
        .is('clock_out', null);

      const activeUserIds = new Set(activeRecords?.map(record => record.user_id) || []);
      const roleMap = new Map(roles?.map(r => [r.user_id, r.role]) || []);

      const employeesWithStatus = profiles?.map(employee => ({
        user_id: employee.user_id,
        first_name: employee.first_name,
        last_name: employee.last_name,
        role: roleMap.get(employee.user_id) || 'employee',
        is_active: activeUserIds.has(employee.user_id),
        profile_active: employee.is_active
      })) || [];

      setEmployees(employeesWithStatus);
    } catch (error) {
      console.error('Error fetching employees:', error);
      toast({
        title: "Error",
        description: "Failed to load employees.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivate = async (userId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({ title: 'Error', description: 'You must be logged in.', variant: 'destructive' });
        return;
      }

      const { error } = await supabase
        .from('profiles')
        .update({ is_active: false })
        .eq('user_id', userId);

      if (error) {
        console.error('Update error details:', error);
        throw error;
      }

      toast({ title: 'Employee removed', description: 'The employee has been deactivated.' });
      fetchEmployees();
    } catch (error: any) {
      console.error('Error deactivating employee:', error);
      toast({ title: 'Error', description: error.message || 'Failed to remove employee.', variant: 'destructive' });
    }
  };

  const filteredEmployees = employees.filter(emp => {
    const fullName = `${emp.first_name || ''} ${emp.last_name || ''}`.toLowerCase();
    const search = searchTerm.toLowerCase();
    return fullName.includes(search) || emp.role.includes(search);
  });

  return (
    <div className="min-h-screen bg-gradient-subtle p-6">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary text-white flex items-center justify-center">
              <UserRound className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Employee Management</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate("/admin")}>Back to Admin</Button>
            <Button variant="outline" onClick={fetchEmployees} className="gap-2">
              <RefreshCw className="w-4 h-4" /> Refresh
            </Button>
            <Button onClick={() => navigate("/employees/new")} className="gap-2">
              <Plus className="w-4 h-4" /> Add Employee
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Table/list */}
          <Card className="lg:col-span-2 p-4 border-border/50">
            <div className="flex items-center gap-3 mb-4">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input 
                  placeholder="Search employees by name or role..." 
                  className="pl-9" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {loading ? (
              <div className="text-center py-8">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-muted-foreground" />
                <p className="text-muted-foreground">Loading employees...</p>
              </div>
            ) : filteredEmployees.length === 0 ? (
              <div className="text-center py-8">
                <UserRound className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground mb-2">No employees found</p>
                <p className="text-sm text-muted-foreground">
                  {searchTerm ? 'Try adjusting your search terms' : 'Add your first employee to get started'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {filteredEmployees.map((emp) => (
                  <div key={emp.user_id} className="flex items-center justify-between py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                        <User className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">
                          {emp.first_name} {emp.last_name}
                        </p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {emp.role} • ID: {emp.user_id.slice(0, 8)}...
                        </p>
                      </div>
                    </div>
                    <div className="hidden md:block text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs flex items-center gap-1 ${
                        emp.is_active 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {emp.is_active ? (
                          <>
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                            Clocked In
                          </>
                        ) : (
                          <>
                            <div className="w-2 h-2 rounded-full bg-gray-400" />
                            Clocked Out
                          </>
                        )}
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground hidden md:block">
                      {emp.profile_active ? (emp.is_active ? 'Currently Working' : 'Available') : 'Deactivated'}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="link" className="p-0" onClick={() => navigate(`/employees/${emp.user_id}`)}>
                        View Details
                      </Button>
                      {(role === 'admin' || role === 'manager') && (
                        <Button variant="destructive" size="sm" onClick={() => handleDeactivate(emp.user_id)}>
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Manual Activity Entry */}
          <Card className="p-4 border-border/50">
            <h2 className="font-semibold mb-4 text-foreground">Manual Activity Entry</h2>
            <div className="space-y-3">
              <Select>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select an employee" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((emp) => (
                    <SelectItem key={emp.user_id} value={emp.user_id}>
                      {emp.first_name} {emp.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select activity type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sign-in">Sign In</SelectItem>
                  <SelectItem value="sign-out">Sign Out</SelectItem>
                  <SelectItem value="break">Break</SelectItem>
                </SelectContent>
              </Select>

              <div className="relative">
                <Input placeholder="mm/dd/yyyy, --:-- --" />
                <Calendar className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              </div>

              <Input placeholder="Notes (optional)" />

              <Button className="w-full">Save Entry</Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Employees;


