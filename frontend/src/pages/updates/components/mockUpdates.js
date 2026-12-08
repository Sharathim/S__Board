/**
 * Curated sample announcements, events, and achievements shown alongside
 * real department notices whenever fewer than 4 live updates exist,
 * so the noticeboard, wooden signpost filters, and upcoming calendar stay rich.
 */
export const MOCK_UPDATES = [
  {
    id: "mock-event-tech-talk",
    isMock: true,
    content: JSON.stringify({
      department: "PG Department of Computer Science",
      update_type: "Event",
      title: "Department Tech Talk: Applied AI & Data Systems",
      description:
        "Join our alumni engineering panel for a live walkthrough on building scalable LLM workflows, vector retrieval, and real-world deployment patterns.",
      date_time: "2026-12-12T10:00",
      location: "Main Seminar Hall",
      tags: ["AI", "Tech Talk", "Open to All"],
      visibility: "All Hive",
      allow_comments: true,
    }),
    posted_by: null,
    is_deleted: false,
    is_edited: false,
    attachment_url: null,
    attachment_type: null,
    created_at: "2026-12-06T09:30:00Z",
    updated_at: "2026-12-06T09:30:00Z",
    like_count: 24,
    liked: false,
  },
  {
    id: "mock-achievement-hackathon",
    isMock: true,
    content: JSON.stringify({
      department: "PG Department of Computer Science",
      update_type: "Achievement",
      title: "National Hackathon Finalists — Team Hive",
      description:
        "Congratulations to our final-year CS students for securing 2nd Place overall at the Smart Campus Innovation Hackathon with their accessibility assistant.",
      date_time: "",
      location: "Innovation Auditorium",
      tags: ["Hackathon", "Milestone"],
      visibility: "All Hive",
      allow_comments: true,
    }),
    posted_by: null,
    is_deleted: false,
    is_edited: false,
    attachment_url: null,
    attachment_type: null,
    created_at: "2026-12-04T14:15:00Z",
    updated_at: "2026-12-04T14:15:00Z",
    like_count: 38,
    liked: true,
  },
  {
    id: "mock-event-project-review",
    isMock: true,
    content: JSON.stringify({
      department: "PG Department of Computer Science",
      update_type: "Event",
      title: "Mini Project Review — Section A & B",
      description:
        "All teams must bring their system architecture diagrams, working prototype builds, and evaluation rubrics 15 minutes prior to their assigned slot.",
      date_time: "2026-12-15T09:30",
      location: "CS Project Lab 2",
      tags: ["Projects", "Review"],
      visibility: "All Hive",
      allow_comments: true,
    }),
    posted_by: null,
    is_deleted: false,
    is_edited: false,
    attachment_url: null,
    attachment_type: null,
    created_at: "2026-12-02T11:00:00Z",
    updated_at: "2026-12-02T11:00:00Z",
    like_count: 16,
    liked: false,
  },
  {
    id: "mock-announcement-assessment",
    isMock: true,
    content: JSON.stringify({
      department: "PG Department of Computer Science",
      update_type: "Announcement",
      title: "Internal Assessment & Practical Lab Schedule",
      description:
        "Updated lab batch timings and internal assessment seating allocations for UG and PG classes have been finalized for the December examination window.",
      date_time: "2026-12-18T09:30",
      location: "Block B · Labs 1–3",
      tags: ["Exams", "Timetable"],
      visibility: "All Hive",
      allow_comments: true,
    }),
    posted_by: null,
    is_deleted: false,
    is_edited: false,
    attachment_url: null,
    attachment_type: null,
    created_at: "2026-12-01T08:45:00Z",
    updated_at: "2026-12-01T08:45:00Z",
    like_count: 19,
    liked: false,
  },
];

/**
 * Combines live backend updates with up to (4 - real.length) sample items
 * when fewer than 4 real notices exist, keeping real updates first.
 */
export function mergeUpdatesWithMocks(realUpdates = [], mockLikesMap = {}) {
  const realCount = realUpdates.length;
  const neededMocks = realCount >= 4 ? [] : MOCK_UPDATES.slice(0, 4 - realCount);

  const hydratedMocks = neededMocks.map((m) => {
    const override = mockLikesMap[m.id];
    if (!override) return m;
    return {
      ...m,
      liked: override.liked,
      like_count: override.count,
    };
  });

  return [...realUpdates, ...hydratedMocks];
}
