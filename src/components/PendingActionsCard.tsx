import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface PendingActionsCardProps {
  navigate: (path: string) => void;
}

const PendingActionsCard = ({ navigate }: PendingActionsCardProps) => {
  const [pendingLeaveRequests, setPendingLeaveRequests] = useState(0);

  useEffect(() => {
    fetchPendingActions();

    const channel = supabase
      .channel('pending_actions')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'leave_requests'
      }, () => {
        fetchPendingActions();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchPendingActions = async () => {
    try {
      const { data, error } = await supabase
        .from('leave_requests')
        .select('id')
        .ilike('status', 'pending');

      if (error) throw error;

      setPendingLeaveRequests(data?.length || 0);
    } catch (error) {
      console.error('Error fetching pending actions:', error);
    }
  };

  if (pendingLeaveRequests === 0) {
    return null;
  }

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border mt-6">
      <CardHeader>
        <CardTitle className="text-foreground flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-secondary" />
          Pending Actions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {pendingLeaveRequests > 0 && (
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/10 border border-secondary/20">
              <div>
                <p className="font-medium text-foreground">{pendingLeaveRequests} Time-off Request{pendingLeaveRequests !== 1 ? 's' : ''}</p>
                <p className="text-sm text-muted-foreground">Require your approval</p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => navigate("/leave-management")}>Review</Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default PendingActionsCard;
