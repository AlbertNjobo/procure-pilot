"use client"

import { useState, useEffect } from "react"
import { Settings, Save, Building2, Mail, Shield, Palette } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { useAuth } from "@/components/auth-provider"
import { createClient } from "@/lib/supabase-browser"

export default function SettingsPage() {
  const { profile } = useAuth()
  const role = profile?.role || "requester"
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)

  const [companyName, setCompanyName] = useState("ProcurePilot")
  const [procurementEmail, setProcurementEmail] = useState("procurement@company.com")
  const [financeEmail, setFinanceEmail] = useState("finance@company.com")
  const [autoApprove, setAutoApprove] = useState("500")
  const [financeThreshold, setFinanceThreshold] = useState("10000")

  useEffect(() => {
    const supabase = createClient()
    supabase.from("app_settings").select("*").limit(1).single()
      .then(({ data }) => {
        if (data) {
          setCompanyName(data.company_name || "ProcurePilot")
          setProcurementEmail(data.procurement_email || "procurement@company.com")
          setFinanceEmail(data.finance_email || "finance@company.com")
          setAutoApprove(String(data.auto_approve_threshold || 500))
          setFinanceThreshold(String(data.finance_threshold || 10000))
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  async function handleSave() {
    const supabase = createClient()
    const { error } = await supabase.from("app_settings").upsert({
      id: "default",
      company_name: companyName,
      procurement_email: procurementEmail,
      finance_email: financeEmail,
      auto_approve_threshold: Number(autoApprove),
      finance_threshold: Number(financeThreshold),
      updated_at: new Date().toISOString(),
    })

    if (error) {
      toast.error("Failed to save settings")
    } else {
      setSaved(true)
      toast.success("Settings saved")
      setTimeout(() => setSaved(false), 2000)
    }
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="Manage your procurement system configuration."
      />

      <div className="space-y-6 p-6 sm:p-8 max-w-3xl">
        {/* Company Info */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building2 className="size-4 text-muted-foreground" />
              <CardTitle className="text-sm">Company Information</CardTitle>
            </div>
            <CardDescription>
              Basic details about your organization.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="company">Company Name</Label>
                <Input id="company" defaultValue="Acme Corp" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Your Department</Label>
                <Input id="department" defaultValue="Engineering" disabled />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="procurement-email">Procurement Email</Label>
              <Input id="procurement-email" defaultValue="procurement@acme.com" />
            </div>
          </CardContent>
        </Card>

        {/* Email Settings */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Mail className="size-4 text-muted-foreground" />
              <CardTitle className="text-sm">Email Configuration</CardTitle>
            </div>
            <CardDescription>
              Configure email sending for RFQ and notifications.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="from-name">From Name</Label>
                <Input id="from-name" defaultValue="ProcurePilot" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="from-email">From Email</Label>
                <Input id="from-email" defaultValue="onboarding@resend.dev" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="finance-email">Finance Team Email</Label>
              <Input id="finance-email" defaultValue="finance@acme.com" />
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">
                Resend Connected
              </Badge>
              <span className="text-xs text-muted-foreground">API key configured</span>
            </div>
          </CardContent>
        </Card>

        {/* Approval Workflow */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="size-4 text-muted-foreground" />
              <CardTitle className="text-sm">Approval Workflow</CardTitle>
            </div>
            <CardDescription>
              Configure approval thresholds and routing.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="auto-approve">Auto-approve under</Label>
                <Input id="auto-approve" type="number" defaultValue="500" />
                <p className="text-xs text-muted-foreground">Requests under this amount skip manager approval</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="require-finance">Finance approval over</Label>
                <Input id="require-finance" type="number" defaultValue="10000" />
                <p className="text-xs text-muted-foreground">Requests over this amount require finance sign-off</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Palette className="size-4 text-muted-foreground" />
              <CardTitle className="text-sm">Appearance</CardTitle>
            </div>
            <CardDescription>
              Customize the look and feel.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Theme and appearance settings are managed through your browser preferences.
              The app supports light and dark modes automatically.
            </p>
          </CardContent>
        </Card>

        {/* Save */}
        <div className="flex justify-end">
          <Button onClick={handleSave}>
            {saved ? (
              <>
                <CheckCircle2 className="size-4" />
                Saved
              </>
            ) : (
              <>
                <Save className="size-4" />
                Save Settings
              </>
            )}
          </Button>
        </div>
      </div>
    </>
  )
}
