import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { io, Socket } from "socket.io-client";
import { useAuth } from "@/hooks/useAuth";

export function useNotifications() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    const socket: Socket = io();
    
    socket.emit('authenticate', user.id);
    
    socket.on('notification', (notification) => {
      console.log('Received notification:', notification);
      
      // Add new notification to cache
      queryClient.setQueryData(["/api/notifications"], (old: any) => 
        old ? [notification, ...old] : [notification]
      );
      
      // Show toast notification
      toast({
        title: notification.title,
        description: notification.message,
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [isAuthenticated, user?.id, queryClient, toast]);
}
