"use client";
import { SOCKET } from "@/src/constants/socket";
import { socket } from "@/src/services/socket-setup";
import { SocketProviderProps } from "@/src/types/components";
import { useSocketHandler } from "@/src/utils/hooks/useSocketHandler";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { useAppDispatch } from "@/src/redux/hooks";
import { updateUser } from "@/src/redux/reducers/authSlice";
import { baseApi } from "@/src/redux/api/baseApi";

const SocketProvider = ({ children }: SocketProviderProps) => {
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated";
  const userId = session?.user?.id;
  const dispatch = useAppDispatch();

  useSocketHandler();

  useEffect(() => {
    if (isAuthenticated && userId) {
      if (!socket.connected) {
        socket.connect();
      }

      const handleConnect = () => {
        console.log("Socket connected");
        socket.emit(SOCKET.Emitters.Join_Room, userId);
        socket.emit(SOCKET.Emitters.Set_Online);
        socket.emit(SOCKET.Emitters.Request_Status_Update);
      };

      const handleConnectError = (error: Error) => {
        console.error("Socket connection failed:", error);
      };

      const handleDisconnect = (reason: string) => {
        console.log("Socket disconnected:", reason);
      };

      const handlePrivacyChanged = ({ is_phoneno_hide }: { is_phoneno_hide: boolean }) => {
        dispatch(updateUser({ is_phoneno_hide }));
        dispatch(baseApi.util.resetApiState());
      };

      socket.on("connect", handleConnect);
      socket.on("connect_error", handleConnectError);
      socket.on("disconnect", handleDisconnect);
      socket.on("customer-privacy:changed", handlePrivacyChanged);

      if (socket.connected) {
        socket.emit(SOCKET.Emitters.Join_Room, userId);
      }

      return () => {
        socket.off("connect", handleConnect);
        socket.off("connect_error", handleConnectError);
        socket.off("disconnect", handleDisconnect);
        socket.off("customer-privacy:changed", handlePrivacyChanged);
      };
    } else {
      if (socket.connected) {
        socket.disconnect();
      }
    }
  }, [dispatch, isAuthenticated, userId]);

  return <>{children}</>;
};

export default SocketProvider;
