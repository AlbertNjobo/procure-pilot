import React from "react"
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer"

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: "Helvetica",
    fontSize: 10,
    color: "#1a1a2e",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
    borderBottomWidth: 2,
    borderBottomColor: "#4f46e5",
    paddingBottom: 15,
  },
  logo: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#4f46e5",
  },
  poNumber: {
    fontSize: 12,
    color: "#666",
    textAlign: "right",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#4f46e5",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  row: {
    flexDirection: "row",
    marginBottom: 4,
  },
  label: {
    width: 120,
    color: "#666",
  },
  value: {
    flex: 1,
    fontWeight: "bold",
  },
  table: {
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f1f5f9",
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  tableHeaderText: {
    fontWeight: "bold",
    fontSize: 9,
    color: "#475569",
    textTransform: "uppercase",
  },
  tableRow: {
    flexDirection: "row",
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  tableCell: {
    fontSize: 10,
  },
  totals: {
    alignItems: "flex-end",
    marginBottom: 20,
  },
  totalRow: {
    flexDirection: "row",
    width: 200,
    justifyContent: "space-between",
    marginBottom: 4,
  },
  totalLabel: {
    color: "#666",
  },
  totalValue: {
    fontWeight: "bold",
  },
  grandTotal: {
    borderTopWidth: 2,
    borderTopColor: "#4f46e5",
    paddingTop: 8,
    marginTop: 4,
  },
  footer: {
    marginTop: 40,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
  },
  footerText: {
    fontSize: 8,
    color: "#94a3b8",
    textAlign: "center",
  },
  terms: {
    marginTop: 20,
    padding: 15,
    backgroundColor: "#f8fafc",
    borderRadius: 4,
  },
  termsText: {
    fontSize: 9,
    color: "#64748b",
    lineHeight: 1.5,
  },
})

interface POData {
  po_number: string
  vendor_name: string
  items: Array<{
    description: string
    quantity: number
    unit_price: number
    total: number
  }>
  subtotal: number
  tax: number
  total: number
  terms: string
  delivery_date: string
  request_id?: string
  department?: string
  requested_by?: string
}

export function PurchaseOrderDocument({ data }: { data: POData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>ProcurePilot</Text>
            <Text style={{ fontSize: 9, color: "#666", marginTop: 4 }}>
              AI-Powered Procurement
            </Text>
          </View>
          <View style={styles.poNumber}>
            <Text style={{ fontSize: 18, fontWeight: "bold", color: "#1a1a2e" }}>
              PURCHASE ORDER
            </Text>
            <Text style={{ marginTop: 4 }}>{data.po_number}</Text>
            <Text style={{ color: "#94a3b8", marginTop: 2 }}>
              {new Date().toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </Text>
          </View>
        </View>

        {/* Vendor & Order Info */}
        <View style={styles.section}>
          <View style={styles.row}>
            <Text style={styles.label}>Vendor:</Text>
            <Text style={styles.value}>{data.vendor_name}</Text>
          </View>
          {data.request_id && (
            <View style={styles.row}>
              <Text style={styles.label}>Reference:</Text>
              <Text style={styles.value}>{data.request_id}</Text>
            </View>
          )}
          {data.department && (
            <View style={styles.row}>
              <Text style={styles.label}>Department:</Text>
              <Text style={styles.value}>{data.department}</Text>
            </View>
          )}
          {data.requested_by && (
            <View style={styles.row}>
              <Text style={styles.label}>Requested By:</Text>
              <Text style={styles.value}>{data.requested_by}</Text>
            </View>
          )}
          <View style={styles.row}>
            <Text style={styles.label}>Delivery Date:</Text>
            <Text style={styles.value}>{data.delivery_date}</Text>
          </View>
        </View>

        {/* Items Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, { flex: 3 }]}>Description</Text>
            <Text style={[styles.tableHeaderText, { flex: 1, textAlign: "center" }]}>Qty</Text>
            <Text style={[styles.tableHeaderText, { flex: 1, textAlign: "right" }]}>Unit Price</Text>
            <Text style={[styles.tableHeaderText, { flex: 1, textAlign: "right" }]}>Total</Text>
          </View>
          {data.items.map((item, i) => (
            <View key={i} style={styles.tableRow}>
              <Text style={[styles.tableCell, { flex: 3 }]}>{item.description}</Text>
              <Text style={[styles.tableCell, { flex: 1, textAlign: "center" }]}>{item.quantity}</Text>
              <Text style={[styles.tableCell, { flex: 1, textAlign: "right" }]}>
                ${item.unit_price.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </Text>
              <Text style={[styles.tableCell, { flex: 1, textAlign: "right", fontWeight: "bold" }]}>
                ${item.total.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </Text>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.totals}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>
              ${data.subtotal.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tax</Text>
            <Text style={styles.totalValue}>
              ${data.tax.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </Text>
          </View>
          <View style={[styles.totalRow, styles.grandTotal]}>
            <Text style={[styles.totalLabel, { fontWeight: "bold", fontSize: 12 }]}>Total</Text>
            <Text style={[styles.totalValue, { fontSize: 14, color: "#4f46e5" }]}>
              ${data.total.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </Text>
          </View>
        </View>

        {/* Terms */}
        {data.terms && (
          <View style={styles.terms}>
            <Text style={[styles.sectionTitle, { marginBottom: 6 }]}>Terms & Conditions</Text>
            <Text style={styles.termsText}>{data.terms}</Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Generated by ProcurePilot AI • This purchase order is valid upon vendor acceptance
          </Text>
        </View>
      </Page>
    </Document>
  )
}
