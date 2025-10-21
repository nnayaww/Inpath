import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Clock, MapPin, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const ClockInOut = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [clockInTime, setClockInTime] = useState<Date | null>(null);
  const [activeRecordId, setActiveRecordId] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [loading, setLoading] = useState(false);

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Check for active clock-in session on mount and set up real-time subscriptions
  useEffect(() => {
    checkActiveSession();
    
    // Set up real-time subscription for clock records
    const channel = supabase
      .channel('clock_records_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'clock_records'
      }, (payload) => {
        // Refresh the session status when clock records change
        checkActiveSession();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const checkActiveSession = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please log in to use the clock system.",
          variant: "destructive",
        });
        navigate("/login");
        return;
      }

      const { data: activeRecord, error } = await supabase
        .from("clock_records")
        .select("*")
        .eq("user_id", user.id)
        .is("clock_out", null)
        .order("clock_in", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;

      if (activeRecord) {
        setIsClockedIn(true);
        setClockInTime(new Date(activeRecord.clock_in));
        setActiveRecordId(activeRecord.id);
      } else {
        setIsClockedIn(false);
        setClockInTime(null);
        setActiveRecordId(null);
      }
    } catch (error) {
      console.error("Error checking active session:", error);
    }
  };

  const calculateDuration = (startTime: Date, endTime: Date) => {
    const diff = endTime.getTime() - startTime.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const handleClockAction = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please log in to continue.",
          variant: "destructive",
        });
        navigate("/login");
        return;
      }

      if (!isClockedIn) {
        // Clock In
        const clockInTimestamp = new Date();
        const { data, error } = await supabase
          .from("clock_records")
          .insert({
            user_id: user.id,
            clock_in: clockInTimestamp.toISOString(),
            location: "Office",
          })
          .select()
          .single();

        if (error) throw error;

        setIsClockedIn(true);
        setClockInTime(clockInTimestamp);
        setActiveRecordId(data.id);
        toast({
          title: "✅ Clocked In Successfully",
          description: `Started at ${clockInTimestamp.toLocaleTimeString()}`,
        });
      } else {
        // Clock Out
        const clockOutTimestamp = new Date();
        const { error } = await supabase
          .from("clock_records")
          .update({
            clock_out: clockOutTimestamp.toISOString(),
          })
          .eq("id", activeRecordId);

        if (error) throw error;

        const duration = calculateDuration(clockInTime!, clockOutTimestamp);
        setIsClockedIn(false);
        setClockInTime(null);
        setActiveRecordId(null);
        toast({
          title: "🕐 Clocked Out Successfully",
          description: `Duration: ${duration} | Ended at ${clockOutTimestamp.toLocaleTimeString()}`,
        });
      }
    } catch (error) {
      console.error("Error handling clock action:", error);
      toast({
        title: "Error",
        description: "Failed to record time. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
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
          onClick={async () => {
            const { data: { user } } = await supabase.auth.getUser();
            const { data: roles } = await supabase
              .from('user_roles')
              .select('role')
              .eq('user_id', user?.id);
            const isAdmin = roles?.some(r => r.role === 'admin');
            navigate(isAdmin ? "/admin" : "/dashboard");
          }}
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
                {currentTime.toLocaleTimeString()}
              </p>
              {isClockedIn && clockInTime && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Clocked in at</p>
                  <p className="text-xl font-semibold text-primary">
                    {clockInTime.toLocaleTimeString()}
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">Duration</p>
                  <p className="text-2xl font-bold text-foreground">
                    {calculateDuration(clockInTime, currentTime)}
                  </p>
                </div>
              )}
            </div>
          </Card>

          <Button
            variant={isClockedIn ? "destructive" : "gradient"}
            size="lg"
            onClick={handleClockAction}
            disabled={loading}
            className="w-full h-14 text-lg font-semibold rounded-xl mb-6"
          >
            {loading ? "Processing..." : isClockedIn ? "Clock Out" : "Clock In"}
          </Button>

          <div className="grid grid-cols-2 gap-4">
            <Card className="border-border/50 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <p className="text-lg font-bold text-foreground">
                    {isClockedIn ? "Clocked In" : "Clocked Out"}
                  </p>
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
