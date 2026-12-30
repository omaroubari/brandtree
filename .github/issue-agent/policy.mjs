export const approvalLabel = "codex-approved";

// Editing an outside issue invalidates the previous approval. Never send
// comments to the runner as they haven't been reviewed with the issue.
export async function eligible(issue, canWrite) {
  if (issue.state !== "OPEN" || !issue.author) return false;
  if (await canWrite(issue.author.login)) return true;
  if (!issue.labels.nodes.some(({ name }) => name === approvalLabel))
    return false;
  const approval = issue.timelineItems.nodes.findLast(
    (event) => event.label?.name === approvalLabel,
  );
  return Boolean(
    approval?.actor &&
    (!issue.lastEditedAt || approval.createdAt > issue.lastEditedAt) &&
    (await canWrite(approval.actor.login)),
  );
}

export function validateResult({ action, title, body }, changed) {
  if (
    !["pr", "answer", "clarify", "triage"].includes(action) ||
    typeof title !== "string" ||
    typeof body !== "string" ||
    !body.trim() ||
    body.length > 12000 ||
    (action === "pr" && (!title.trim() || title.length > 150)) ||
    (action === "pr") !== changed ||
    /(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s*:?\s*(?:#|https?:|[\w.-]+\/)/i.test(
      title + "\n" + body,
    )
  )
    throw new Error("Unsafe or inconsistent issue result");
}
