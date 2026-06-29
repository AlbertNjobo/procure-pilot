import { PageHeader } from "@/components/page-header"
import { ApprovalsClient } from "@/components/approvals/approvals-client"

export default function ApprovalsPage() {
  return (
    <>
      <PageHeader
        title="Finance Approvals"
        description="Review pending purchase requests and approve purchase orders."
      />
      <ApprovalsClient />
    </>
  )
}
