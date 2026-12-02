import { useParams, useNavigate } from "react-router-dom";
import { ProjectChatRoom } from "../../../components/projects/ProjectChatRoom";

/**
 * Fullscreen Mobile WhatsApp Project Chat Screen inside MobileShell.
 */
export default function MobileProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <div className="h-[100dvh] w-full flex flex-col overflow-hidden bg-[#EFEBE0]">
      <ProjectChatRoom
        projectId={id}
        isMobile
        onBack={() => navigate("/projects")}
        onDeleted={() => navigate("/projects", { replace: true })}
      />
    </div>
  );
}
