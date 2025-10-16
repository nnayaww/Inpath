import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RefreshCw, UserPlus, Copy, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const generatePassword = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*";
  return Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
};

const AddEmployee = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [password, setPassword] = useState(generatePassword());
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    contact: '',
    employeeId: '',
    department: '',
    role: 'employee'
  });
  const [copied, setCopied] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Password Copied",
        description: "Password has been copied to clipboard.",
      });
    } catch (err) {
      toast({
        title: "Copy Failed",
        description: "Failed to copy password to clipboard.",
        variant: "destructive",
      });
    }
  };

  const handleSubmit = async () => {
    if (!formData.fullName || !formData.contact || !formData.employeeId) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Create user in Supabase Auth using regular signup
      const email = formData.contact.includes('@') 
        ? formData.contact 
        : `${formData.employeeId}@inpath.tech`;

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: formData.fullName.split(' ')[0],
            last_name: formData.fullName.split(' ').slice(1).join(' '),
            employee_id: formData.employeeId,
            department: formData.department
          }
        }
      });

      if (authError) throw authError;

      if (!authData.user) {
        throw new Error('Failed to create user');
      }

      // Wait a moment for the trigger to create the profile and role
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Auto-confirm the user to skip email confirmation
      const { error: confirmError } = await supabase.rpc('auto_confirm_user', {
        user_id: authData.user.id
      });

      if (confirmError) {
        console.warn('Could not confirm user email:', confirmError);
        // Don't throw here as the user was created successfully
      }

      // Update the role to the selected role (default is employee from trigger)
      if (formData.role !== 'employee') {
        const { error: roleError } = await supabase
          .from('user_roles')
          .update({ role: formData.role as 'employee' | 'manager' })
          .eq('user_id', authData.user.id);

        if (roleError) {
          console.warn('Could not update role:', roleError);
          // Don't throw here as the user was created successfully
        }
      }

      // Update profile with additional information if needed
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          phone: formData.contact.includes('@') ? null : formData.contact
        })
        .eq('user_id', authData.user.id);

      if (profileError) {
        console.warn('Could not update profile:', profileError);
        // Don't throw here as the user was created successfully
      }

      toast({
        title: "✅ Employee Created Successfully",
        description: `${formData.fullName} can now log in with Employee ID: ${formData.employeeId}`,
      });

      // Show credentials
      const credentials = `Employee ID: ${formData.employeeId}\nEmail: ${email}\nPassword: ${password}`;
      
      toast({
        title: "Employee Credentials",
        description: credentials,
        duration: 10000,
      });

      navigate('/employees');
    } catch (error: any) {
      console.error('Error creating employee:', error);
      toast({
        title: "Error Creating Employee",
        description: error.message || "Failed to create employee. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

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
              <Label htmlFor="fullName">Full Name *</Label>
              <Input 
                id="fullName" 
                placeholder="e.g. John Doe" 
                value={formData.fullName}
                onChange={(e) => handleInputChange('fullName', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact">Contact Information *</Label>
              <Input 
                id="contact" 
                placeholder="e.g. john.doe@inpath.tech or +1234567890" 
                value={formData.contact}
                onChange={(e) => handleInputChange('contact', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="employeeId">Employee ID *</Label>
              <Input 
                id="employeeId" 
                placeholder="e.g. EMP-001" 
                value={formData.employeeId}
                onChange={(e) => handleInputChange('employeeId', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Department</Label>
              <Select value={formData.department} onValueChange={(value) => handleInputChange('department', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="engineering">Engineering</SelectItem>
                  <SelectItem value="marketing">Marketing</SelectItem>
                  <SelectItem value="sales">Sales</SelectItem>
                  <SelectItem value="hr">HR</SelectItem>
                  <SelectItem value="finance">Finance</SelectItem>
                  <SelectItem value="operations">Operations</SelectItem>
                  <SelectItem value="support">Support</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={formData.role} onValueChange={(value) => handleInputChange('role', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="employee">Employee</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Initial Password</Label>
              <div className="flex gap-2">
                <Input id="password" value={password} readOnly className="font-mono" />
                <Button type="button" variant="outline" className="gap-2" onClick={() => setPassword(generatePassword())}>
                  <RefreshCw className="w-4 h-4" /> Generate
                </Button>
                <Button type="button" variant="outline" className="gap-2" onClick={copyToClipboard}>
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              </div>
            </div>
          </div>

          <div className="flex justify-end mt-6">
            <Button onClick={handleSubmit} disabled={loading} className="gap-2">
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Creating Employee...
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  Add Employee
                </>
              )}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AddEmployee;


