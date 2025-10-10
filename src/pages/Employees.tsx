import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Plus, Search, User, UserRound } from "lucide-react";

const Employees = () => {
  const navigate = useNavigate();

  const employees = [
    { name: "Ethan Harper", department: "Engineering", status: "Active", last: "Logged in 2 hours ago" },
    { name: "Olivia Bennett", department: "Marketing", status: "Inactive", last: "Logged out 3 days ago" },
    { name: "Noah Carter", department: "Sales", status: "Active", last: "Logged in 1 hour ago" },
    { name: "Ava Davis", department: "HR", status: "Active", last: "Logged in 4 hours ago" },
    { name: "Liam Evans", department: "Finance", status: "Inactive", last: "Logged out 1 week ago" },
  ];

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
                <Input placeholder="Search employees by name, department..." className="pl-9" />
              </div>
            </div>

            <div className="divide-y divide-border/50">
              {employees.map((emp, idx) => (
                <div key={idx} className="flex items-center justify-between py-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                      <User className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{emp.name}</p>
                      <p className="text-xs text-muted-foreground">{emp.department}</p>
                    </div>
                  </div>
                  <div className="hidden md:block text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs ${emp.status === 'Active' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>{emp.status}</span>
                  </div>
                  <div className="text-sm text-muted-foreground hidden md:block">{emp.last}</div>
                  <div>
                    <Button variant="link" className="p-0" onClick={() => navigate("/dashboard")}>View Details</Button>
                  </div>
                </div>
              ))}
            </div>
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
                  {employees.map((e) => (
                    <SelectItem key={e.name} value={e.name}>{e.name}</SelectItem>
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


