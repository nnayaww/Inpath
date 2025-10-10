import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Eye, EyeOff } from "lucide-react";
import Logo from "./Logo";
import { useNavigate } from "react-router-dom";

interface LoginFormProps {
  onLogin: () => void;
}

export const LoginForm = ({ onLogin }: LoginFormProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const [employeeId, setEmployeeId] = useState("");
  const [password, setPassword] = useState("");
  const [isEmployee, setIsEmployee] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin();
    // Simple role-based navigation based on selected checkbox
    if (isAdmin) {
      navigate("/admin");
      return;
    }
    if (isEmployee) {
      navigate("/dashboard");
      return;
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

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Checkbox id="employee-check" checked={isEmployee} onCheckedChange={(v) => setIsEmployee(!!v)} />
              <label
                htmlFor="employee-check"
                className="text-sm text-muted-foreground cursor-pointer select-none"
              >
                Employee
              </label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="admin-check" checked={isAdmin} onCheckedChange={(v) => setIsAdmin(!!v)} />
              <label
                htmlFor="admin-check"
                className="text-sm text-muted-foreground cursor-pointer select-none"
              >
                Admin
              </label>
            </div>
            <a href="#" className="text-sm text-primary hover:text-accent transition-colors font-medium">
              Forgot password?
            </a>
          </div>

          <Button
            type="submit"
            variant="gradient"
            size="lg"
            className="w-full h-12 text-base font-semibold rounded-xl"
          >
            Sign In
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
        © 2025 Inpath Tech. All rights reserved.
      </p>
    </div>
  );
};
