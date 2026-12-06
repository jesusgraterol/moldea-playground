export function addArchiveReports(edit, count) {
  const reportTypes = [
    { team: "reporting", title: "Usage reporting check-in", outcomes: ["Reviewed export formats with account leads.", "Recorded which report filters were used during planning."] },
    { team: "workspace", title: "Workspace template review", outcomes: ["Reviewed template ownership with project leads.", "Updated the recommended onboarding sequence."] },
    { team: "research", title: "Customer interview summary", outcomes: ["Grouped repeated onboarding questions.", "Shared recurring questions with the help center team."] },
    { team: "integrations", title: "Integration pilot retrospective", outcomes: ["Captured connection issues from pilot accounts.", "Reviewed setup instructions with implementation leads."] },
    { team: "automation", title: "Automation rollout follow-up", outcomes: ["Summarized delivery timing feedback.", "Reviewed escalation paths with workspace admins."] },
  ];
  const regions = ["North America", "Europe", "Asia Pacific", "Latin America"];
  const firstDay = Date.UTC(2009, 0, 2);

  for (let index = 0; index < count; index++) {
    const reportType = reportTypes[index % reportTypes.length];
    const region = regions[Math.floor(index / reportTypes.length) % regions.length];
    const date = new Date(firstDay + index * 86400000).toISOString().slice(0, 10);
    const [year, month] = date.split("-");
    const slug = `${date}-${reportType.team}`;
    const report = {
      slug,
      title: `${reportType.title} · ${region}`,
      publishedOn: date,
      category: reportType.team.charAt(0).toUpperCase() + reportType.team.slice(1),
      summary: `The ${region} product team summarized ${reportType.team} feedback from its customer sessions and shared the outcome at its next planning review.`,
      outcomes: reportType.outcomes,
    };
    edit.add(`data/archive/history/${year}/${month}/${slug}.json`, JSON.stringify(report, null, 2) + "\n");
  }
}
