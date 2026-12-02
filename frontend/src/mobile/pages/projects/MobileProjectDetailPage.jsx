import { useParams, useNavigate } from "react-router-dom";
import { ProjectChatRoom } from "../../../components/projects/ProjectChatRoom";

/**
 * Fullscreen Mobile WhatsApp Project Chat Screen inside MobileShell.
 */
export default function MobileProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <div className="-mx-4 -my-3 h-[calc(100dvh-120px-env(safe-area-inset-bottom,0px))] flex flex-col overflow-hidden">
      <ProjectChatRoom
        projectId={id}
        isMobile
        onBack={() => navigate("/projects")}
        onDeleted={() => navigate("/projects", { replace: true })}
      />
    </div>
  );
}
