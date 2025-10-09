import { useState } from "react";
import { LoginForm } from "@/components/LoginForm";
import { ActivitySelection } from "@/components/ActivitySelection";

const Index = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-secondary/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }} />
      </div>
      
      <div className="relative z-10 w-full flex items-center justify-center">
        {!isLoggedIn ? (
          <LoginForm onLogin={() => setIsLoggedIn(true)} />
        ) : (
          <ActivitySelection onLogout={() => setIsLoggedIn(false)} />
        )}
      </div>
    </div>
  );
};

export default Index;
