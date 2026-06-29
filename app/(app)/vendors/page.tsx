import { Star, Package, Store } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { getAllVendors } from "@/lib/db"

export const dynamic = "force-dynamic"

export default async function VendorsPage() {
  const vendorDirectory = await getAllVendors()

  return (
    <>
      <PageHeader
        title="Vendors"
        description="Approved suppliers the agent matches against incoming requests."
      />

      <div className="p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vendorDirectory.map((v) => (
            <Card key={v.id}>
              <CardHeader className="flex flex-row items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Store className="size-5" />
                </div>
                <div className="min-w-0">
                  <CardTitle className="truncate text-base">{v.name}</CardTitle>
                  <Badge variant="secondary" className="mt-1 font-normal">
                    {v.category}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex items-center justify-between text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Star className="size-4 fill-amber-400 text-amber-400" />
                  <span className="font-medium text-foreground">{v.rating}</span>
                  rating
                </span>
                <span className="flex items-center gap-1.5">
                  <Package className="size-4" />
                  <span className="font-medium text-foreground">
                    {v.fulfilled}
                  </span>
                  orders
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </>
  )
}
