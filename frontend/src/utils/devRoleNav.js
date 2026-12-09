export const DEV_ROLES = [
  { key: "HOD", label: "HOD" },
  { key: "FACULTY", label: "Faculty" },
  { key: "STUDENT", label: "Student" },
];

export const DEV_CLASSES = [
  "UG_1A",
  "UG_1B",
  "UG_2A",
  "UG_2B",
  "UG_3A",
  "UG_3B",
  "PG_1A",
  "PG_2A",
];

export const DEV_FORUM_ROLES = [
  { value: "Placement Coordinator", label: "Placement Coordinator" },
  { value: "Media Secretary", label: "Media Secretary" },
  { value: "President", label: "President" },
  { value: "Member", label: "Member" },
  { value: "None", label: "Regular Student (None)" },
];

export const HOME_ROUTE_BY_ROLE = {
  HOD: "/dashboard",
  FACULTY: "/faculty",
  STUDENT: "/classes",
};

/**
 * Computes whether a role switch should auto-navigate to the target role's home route,
 * or keep the developer on the shared feature screen (e.g. /notes, /updates, /projects).
 */
export function getPostSwitchRoute({ currentPath, prevRole, nextRole }) {
  if (!nextRole || prevRole === nextRole) return null;
  if (nextRole !== "HOD" && currentPath === "/dashboard") {
    return HOME_ROUTE_BY_ROLE[nextRole];
  }
  if (prevRole && currentPath === HOME_ROUTE_BY_ROLE[prevRole]) {
    return HOME_ROUTE_BY_ROLE[nextRole];
  }
  return null;
}
