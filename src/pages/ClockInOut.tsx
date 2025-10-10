import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Clock, MapPin, Calendar } from "lucide-react";

const ClockInOut = () => {
  const navigate = useNavigate();
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [clockInTime, setClockInTime] = useState<string | null>(null);

  const handleClockAction = () => {
    if (!isClockedIn) {
      setClockInTime(new Date().toLocaleTimeString());
      setIsClockedIn(true);
    } else {
      setIsClockedIn(false);
      setClockInTime(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 w-full max-w-2xl animate-slide-up">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard")}
          className="mb-6 gap-2 rounded-xl hover:bg-card"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Button>

        <div className="bg-card rounded-3xl shadow-card-custom p-8 border border-border/50 backdrop-blur-sm">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-primary shadow-glow animate-glow-pulse mb-4">
              <Clock className="w-10 h-10 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Time Tracker</h1>
            <p className="text-muted-foreground">Track your working hours</p>
          </div>

          <Card className="border-border/50 rounded-2xl p-6 mb-6 bg-gradient-subtle">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">Current Time</p>
              <p className="text-4xl font-bold text-foreground mb-4">
                {new Date().toLocaleTimeString()}
              </p>
              {isClockedIn && clockInTime && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Clocked in at</p>
                  <p className="text-xl font-semibold text-primary">{clockInTime}</p>
                </div>
              )}
            </div>
          </Card>

          <Button
            variant={isClockedIn ? "destructive" : "gradient"}
            size="lg"
            onClick={handleClockAction}
            className="w-full h-14 text-lg font-semibold rounded-xl mb-6"
          >
            {isClockedIn ? "Clock Out" : "Clock In"}
          </Button>

          <div className="grid grid-cols-2 gap-4">
            <Card className="border-border/50 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Today's Hours</p>
                  <p className="text-lg font-bold text-foreground">8.5h</p>
                </div>
              </div>
            </Card>

            <Card className="border-border/50 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Location</p>
                  <p className="text-lg font-bold text-foreground">Office</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClockInOut;
