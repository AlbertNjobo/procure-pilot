const { createClient } = require("@supabase/supabase-js")

const supabase = createClient(
  "https://nrnojxsrustrxabwwzko.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ybm9qeHNydXN0cnhhYnd3emtvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MjU4NTY3NSwiZXhwIjoyMDk4MTYxNjc1fQ.nWz9bXiKCjOUFt-KY0OMq_622XmwXPzh8zA_AX543ds"
)

const users = [
  { email: "admin@procurepilot.com", password: "demo1234", name: "Admin User", department: "Operations", role: "admin" },
  { email: "manager@procurepilot.com", password: "demo1234", name: "Marcus Lee", department: "Operations", role: "manager" },
  { email: "finance@procurepilot.com", password: "demo1234", name: "Elena Rossi", department: "Finance", role: "finance" },
  { email: "requester@procurepilot.com", password: "demo1234", name: "Priya Sharma", department: "Engineering", role: "requester" },
]

async function seedUsers() {
  for (const user of users) {
    // Create auth user
    const { data, error } = await supabase.auth.admin.createUser({
      email: user.email,
      password: user.password,
      email_confirm: true,
    })

    if (error) {
      console.log(`${user.email}: ${error.message}`)
      continue
    }

    // Create profile
    await supabase.from("user_profiles").insert({
      id: data.user.id,
      full_name: user.name,
      department: user.department,
      role: user.role,
    })

    console.log(`✓ Created: ${user.email} (${user.role})`)
  }
}

seedUsers()
