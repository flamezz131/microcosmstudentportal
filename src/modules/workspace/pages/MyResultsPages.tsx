import { Printer } from "lucide-react";
import { PortalPage } from "@/components/portal/PortalPage";
import { Button } from "@/components/ui/button";
import { Query } from "@/modules/student/components/States";
import { useData } from "../api";
import { PortfolioView } from "../components/PortfolioView";
import { StudentNumbersView } from "../components/StudentNumbersView";
import type { Portfolio, StudentFull } from "../types";

/** The student's own results. */
export function MyAnalyticsPage() {
  const state = useData<StudentFull>("/people/me");
  return (
    <PortalPage title="My results" subtitle="How your work is going, from reviews, due dates and weekly updates.">
      <Query state={state} label="Loading your results">
        {(s) => <StudentNumbersView s={s} />}
      </Query>
    </PortalPage>
  );
}

/** The student's approved work. */
export function MyPortfolioPage() {
  const state = useData<Portfolio>("/people/me/portfolio");
  return (
    <PortalPage
      title="My portfolio"
      subtitle="Your approved work, ready to show."
      actions={
        <Button variant="secondary" className="print:hidden" onClick={() => window.print()}>
          <Printer aria-hidden /> Print or save as PDF
        </Button>
      }
    >
      <Query state={state} label="Loading your portfolio">
        {(p) => <PortfolioView p={p} />}
      </Query>
    </PortalPage>
  );
}
