/**
 * DriftLens issue panel (Jira, UI Kit 2) — context for the issue you are
 * looking at: its owner's other open work, and whether the sprint around it
 * is drifting. Data comes from the Forge resolver `getIssueContext`.
 */
import ForgeReconciler, {
  Heading,
  Inline,
  Lozenge,
  SectionMessage,
  Stack,
  Text,
  useProductContext,
} from "@forge/react";
import { invoke } from "@forge/bridge";
import { useEffect, useState } from "react";

type IssueContext = {
  dataSource: string;
  issueKey: string | null;
  issue: any;
  siblingCount: number;
  siblingKeys: string[];
  staleCount: number;
  blockedCount: number;
  busFactor: number;
};

const App = () => {
  const context = useProductContext();
  const [data, setData] = useState<IssueContext | null>(null);
  const issueKey = (context as any)?.extension?.issue?.key as string | undefined;

  useEffect(() => {
    if (!issueKey) return;
    invoke<IssueContext>("getIssueContext", { issueKey }).then(setData).catch(() => setData(null));
  }, [issueKey]);

  if (!issueKey) {
    return (
      <Stack space="space.200">
        <Text>DriftLens needs an issue to show context for.</Text>
      </Stack>
    );
  }
  if (!data) {
    return (
      <Stack space="space.200">
        <Text>Loading DriftLens context for {issueKey}…</Text>
      </Stack>
    );
  }

  return (
    <Stack space="space.200">
      <Inline space="space.200" alignBlock="center">
        <Heading as="h2">DriftLens</Heading>
        <Lozenge appearance="inprogress">Sprint context</Lozenge>
      </Inline>
      {data.issue && (
        <Text>
          {data.issue.key} · {data.issue.summary} · {data.issue.status}
          {data.issue.storyPoints != null ? ` · ${data.issue.storyPoints} pts` : " · unestimated"}
        </Text>
      )}
      <Text>
        Owner has {data.siblingCount} other open issue(s)
        {data.siblingKeys.length ? `: ${data.siblingKeys.join(", ")}` : "."}
      </Text>
      <Text>
        Sprint right now: {data.staleCount} stale issue(s), {data.blockedCount} blocked, bus factor {data.busFactor}.
      </Text>
      {data.busFactor <= 1 && (
        <SectionMessage title="Bus-factor risk" appearance="warning">
          <Text>One person holds most of the in-progress work. Consider spreading it before the sprint stalls.</Text>
        </SectionMessage>
      )}
      {data.dataSource === "sample" && <Text>Showing sample sprint data — connect a board for live Jira data.</Text>}
    </Stack>
  );
};

ForgeReconciler.render(<App />);
