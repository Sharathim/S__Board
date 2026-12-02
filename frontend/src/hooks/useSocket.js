import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

export function useSocket(
  projectId,
  onNewMessage,
  onMessageUpdated,
  onMessageDeleted,
  onProgressComment,
  onCommentReaction
) {
  const socketRef = useRef(null);

  useEffect(() => {
    socketRef.current = io({
      path: "/socket.io",
      transports: ["websocket", "polling"],
    });

    if (projectId) {
      socketRef.current.emit("join_project", { project_id: projectId });
    }

    return () => {
      if (projectId && socketRef.current) {
        socketRef.current.emit("leave_project", { project_id: projectId });
      }
      socketRef.current?.disconnect();
    };
  }, [projectId]);

  useEffect(() => {
    if (!socketRef.current || !projectId) return;

    const socket = socketRef.current;
    if (onNewMessage) socket.on(`new_message_${projectId}`, onNewMessage);
    if (onMessageUpdated) socket.on(`message_updated_${projectId}`, onMessageUpdated);
    if (onMessageDeleted) socket.on(`message_deleted_${projectId}`, onMessageDeleted);
    if (onProgressComment) socket.on(`progress_comment_${projectId}`, onProgressComment);
    if (onCommentReaction) socket.on(`comment_reaction_${projectId}`, onCommentReaction);

    return () => {
      socket.off(`new_message_${projectId}`);
      socket.off(`message_updated_${projectId}`);
      socket.off(`message_deleted_${projectId}`);
      socket.off(`progress_comment_${projectId}`);
      socket.off(`comment_reaction_${projectId}`);
    };
  }, [
    projectId,
    onNewMessage,
    onMessageUpdated,
    onMessageDeleted,
    onProgressComment,
    onCommentReaction,
  ]);

  return socketRef;
}
