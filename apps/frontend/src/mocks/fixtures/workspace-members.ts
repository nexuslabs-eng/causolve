import type { WorkspaceMember } from "contracts/teams/team-members.schema";

export const MOCK_WORKSPACE_MEMBERS: WorkspaceMember[] = [
  {
    membershipId: "18181818-1818-4818-8818-181818181818",
    userId: "19191919-1919-4919-8919-191919191919",
    fullName: "Samuel Oso",
    email: "samuel.oso@example.com",
    role: "ADMIN",
    jobRole: "SITE_RELIABILITY_ENGINEER",
    joinedAt: "2026-01-12T09:00:00.000Z",
  },
  {
    membershipId: "20202020-2020-4020-8020-202020202020",
    userId: "21212121-2121-4121-8121-212121212121",
    fullName: "Amina Bello",
    email: "amina.bello@example.com",
    role: "INCIDENT_COMMANDER",
    jobRole: "ENGINEERING_MANAGER",
    joinedAt: "2026-02-03T10:30:00.000Z",
  },
  {
    membershipId: "22222222-2222-4222-8222-222222222222",
    userId: "23232323-2323-4323-8323-232323232323",
    fullName: "Daniel Okafor",
    email: "daniel.okafor@example.com",
    role: "ENGINEER",
    jobRole: "BACKEND_ENGINEER",
    joinedAt: "2026-03-18T14:15:00.000Z",
  },
  {
    membershipId: "24242424-2424-4424-8424-242424242424",
    userId: "25252525-2525-4525-8525-252525252525",
    fullName: "Grace Williams",
    email: "grace.williams@example.com",
    role: "OBSERVER",
    jobRole: "QA_TEST_ENGINEER",
    joinedAt: "2026-04-22T08:45:00.000Z",
  },
];
