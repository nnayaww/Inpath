import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RefreshCw, UserPlus } from "lucide-react";

const generatePassword = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*";
  return Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
};

const AddEmployee = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState(generatePassword());

  return (
    <div className="min-h-screen bg-gradient-subtle p-6 flex items-start justify-center">
      <div className="w-full max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary text-white flex items-center justify-center">
              <UserPlus className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Add New Employee</h1>
          </div>
          <Button variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
        </div>

        <Card className="p-6 border-border/50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" placeholder="e.g. John Doe" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact">Contact Information</Label>
              <Input id="contact" placeholder="e.g. john.doe@acme.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="employeeId">Employee ID</Label>
              <Input id="employeeId" placeholder="e.g. ACME-001" />
            </div>
            <div className="space-y-2">
              <Label>Department</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select a department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="engineering">Engineering</SelectItem>
                  <SelectItem value="marketing">Marketing</SelectItem>
                  <SelectItem value="sales">Sales</SelectItem>
                  <SelectItem value="hr">HR</SelectItem>
                  <SelectItem value="finance">Finance</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="password">Initial Password</Label>
              <div className="flex gap-2">
                <Input id="password" value={password} readOnly />
                <Button type="button" variant="outline" className="gap-2" onClick={() => setPassword(generatePassword())}>
                  <RefreshCw className="w-4 h-4" /> Generate
                </Button>
              </div>
            </div>
          </div>

          <div className="flex justify-end mt-6">
            <Button onClick={() => navigate("/employees")}>Add Employee</Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AddEmployee;


