import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Eye, EyeOff } from "lucide-react";
import Logo from "./Logo";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface LoginFormProps {
  onLogin: () => void;
}

export const LoginForm = ({ onLogin }: LoginFormProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const [employeeId, setEmployeeId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Use employeeId as email for demo purposes
      const email = employeeId.includes('@') ? employeeId : `${employeeId}@inpath.tech`;
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Check user role
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id);

      const isAdmin = roles?.some(r => r.role === "admin" || r.role === "manager");

      toast({
        title: "Login Successful",
        description: `Welcome back!`,
      });

      onLogin();
      navigate(isAdmin ? "/admin" : "/dashboard");
    } catch (error: any) {
      toast({
        title: "Login Failed",
        description: error.message || "Invalid credentials",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md animate-slide-up">
      <div className="mb-8 text-center">
        <div className="mb-4 inline-flex items-center justify-center w-24 h-24 rounded-2xl bg-card shadow-glow">
          <Logo className="w-20 h-20 object-contain" />
        </div>
        <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
          Inpath Tech
        </h1>
        <p className="text-muted-foreground text-lg">Employee Portal</p>
      </div>

      <div className="bg-card rounded-3xl shadow-card-custom p-8 border border-border/50 backdrop-blur-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="employeeId" className="text-foreground font-medium">
              Employee ID
            </Label>
            <Input
              id="employeeId"
              type="text"
              placeholder="Enter your employee ID"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="h-12 rounded-xl border-border/50 focus:border-primary transition-colors"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-foreground font-medium">
              Password
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 rounded-xl border-border/50 focus:border-primary transition-colors pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end">
            <a href="#" className="text-sm text-primary hover:text-accent transition-colors font-medium">
              Forgot password?
            </a>
          </div>

          <Button
            type="submit"
            variant="gradient"
            size="lg"
            className="w-full h-12 text-base font-semibold rounded-xl"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Need help?{" "}
            <a href="#" className="text-primary hover:text-accent transition-colors font-medium">
              Contact Support
            </a>
          </p>
        </form>
      </div>

      <p className="text-center text-xs text-muted-foreground mt-6">
        © 2025 Inpath Technologies. All rights reserved.
      </p>
    </div>
  );
};
