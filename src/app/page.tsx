import { getPublishedPosts, getUpcomingEvents, getActiveFaculty } from "@/lib/dataService";
import { getCurrentLeadershipPeriod } from "@/lib/leadershipService";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

// Server-side rendered landing page for high FCP performance (<2.5s) and SEO
export default async function HomePage() {
  const [posts, events, faculty, currentLeadershipPeriod] = await Promise.all([
    getPublishedPosts(),
    getUpcomingEvents(),
    getActiveFaculty(),
    getCurrentLeadershipPeriod(),
  ]);

  return (
    <HomeClient
      posts={posts}
      events={events}
      faculty={faculty}
      currentLeadershipPeriod={currentLeadershipPeriod}
    />
  );
}
