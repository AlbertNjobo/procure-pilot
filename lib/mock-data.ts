export type RequestStatus =
  | "Draft"
  | "Pending Approval"
  | "Approved"
  | "RFQ Sent"
  | "Quotes In"
  | "PO Issued"
  | "Changes Requested"

export type Vendor = {
  id: string
  name: string
  unitPrice: number
  deliveryDays: number
  warranty: string
  score: number
  recommended?: boolean
}

export type PurchaseRequest = {
  id: string
  item: string
  quantity: number
  specifications: string
  department: string
  requestedBy: string
  deadline: string
  justification: string
  date: string
  status: RequestStatus
  estimatedTotal: number
  vendors?: Vendor[]
  agentNote?: string
}

export const DEPARTMENTS = [
  "Engineering",
  "Marketing",
  "Sales",
  "Finance",
  "Operations",
  "Human Resources",
  "IT",
  "Facilities",
] as const

export const requests: PurchaseRequest[] = [
  {
    id: "REQ-1042",
    item: 'Dell UltraSharp 27" 4K Monitors',
    quantity: 12,
    specifications:
      "27-inch, 4K UHD (3840x2160), USB-C 90W power delivery, height-adjustable stand, IPS panel.",
    department: "Engineering",
    requestedBy: "Priya Sharma",
    deadline: "2026-07-15",
    justification:
      "New backend team onboarding. Current monitors are out of warranty and below resolution spec.",
    date: "2026-06-22",
    status: "Quotes In",
    estimatedTotal: 7800,
    agentNote:
      "TechSupply Co offers the best blended score: lowest total cost, fastest delivery, and a 4-year warranty that exceeds policy minimums.",
    vendors: [
      {
        id: "v1",
        name: "TechSupply Co",
        unitPrice: 615,
        deliveryDays: 5,
        warranty: "4 years",
        score: 94,
        recommended: true,
      },
      {
        id: "v2",
        name: "OfficeGear Direct",
        unitPrice: 649,
        deliveryDays: 7,
        warranty: "3 years",
        score: 86,
      },
      {
        id: "v3",
        name: "Prime Hardware",
        unitPrice: 599,
        deliveryDays: 14,
        warranty: "1 year",
        score: 78,
      },
    ],
  },
  {
    id: "REQ-1041",
    item: "Ergonomic Office Chairs",
    quantity: 8,
    specifications:
      "Mesh back, adjustable lumbar support, 4D armrests, 250 lb capacity, 12-year warranty preferred.",
    department: "Operations",
    requestedBy: "Marcus Lee",
    deadline: "2026-07-01",
    justification: "Ergonomic compliance request following workplace assessment.",
    date: "2026-06-20",
    status: "Pending Approval",
    estimatedTotal: 4200,
  },
  {
    id: "REQ-1040",
    item: "Adobe Creative Cloud Licenses",
    quantity: 5,
    specifications: "Annual all-apps plan, business tier, centralized admin console.",
    department: "Marketing",
    requestedBy: "Elena Rossi",
    deadline: "2026-06-30",
    justification: "Campaign production for Q3 product launch.",
    date: "2026-06-19",
    status: "Pending Approval",
    estimatedTotal: 4000,
  },
  {
    id: "REQ-1039",
    item: "Standing Desk Converters",
    quantity: 15,
    specifications: "Dual-tier, 35-inch wide, gas-spring lift, holds two monitors.",
    department: "Sales",
    requestedBy: "David Okafor",
    deadline: "2026-07-20",
    justification: "Health & wellness initiative rollout for the sales floor.",
    date: "2026-06-18",
    status: "Approved",
    estimatedTotal: 3750,
  },
  {
    id: "REQ-1038",
    item: "Conference Room Video Bar",
    quantity: 3,
    specifications: "4K camera, beamforming mics, supports Zoom & Teams, 120-degree FOV.",
    department: "IT",
    requestedBy: "Sara Kim",
    deadline: "2026-08-01",
    justification: "Hybrid meeting upgrade for the 4th floor conference rooms.",
    date: "2026-06-15",
    status: "PO Issued",
    estimatedTotal: 5400,
  },
  {
    id: "REQ-1037",
    item: "Industrial Label Printers",
    quantity: 4,
    specifications: "Thermal transfer, 300 dpi, Ethernet, GHS chemical label compatible.",
    department: "Facilities",
    requestedBy: "Tom Becker",
    deadline: "2026-07-10",
    justification: "Warehouse re-labeling project for new safety compliance standard.",
    date: "2026-06-12",
    status: "Changes Requested",
    estimatedTotal: 2600,
  },
]

export const statusStyles: Record<RequestStatus, string> = {
  Draft: "status-draft",
  "Pending Approval": "status-pending",
  Approved: "status-approved",
  "RFQ Sent": "status-rfq",
  "Quotes In": "status-quotes",
  "PO Issued": "status-approved",
  "Changes Requested": "status-changes",
}

export const vendorDirectory = [
  { name: "TechSupply Co", category: "Electronics & Hardware", rating: 4.8, fulfilled: 142 },
  { name: "OfficeGear Direct", category: "Office Furniture", rating: 4.5, fulfilled: 98 },
  { name: "Prime Hardware", category: "Electronics & Hardware", rating: 4.1, fulfilled: 76 },
  { name: "ErgoWorks Inc", category: "Office Furniture", rating: 4.7, fulfilled: 64 },
  { name: "PixelSoft Licensing", category: "Software & Licenses", rating: 4.6, fulfilled: 51 },
  { name: "SafetyFirst Supply", category: "Industrial & Safety", rating: 4.3, fulfilled: 88 },
]
