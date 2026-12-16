"use client";

export default function SignOut() {
  return <button className="m-4 rounded border px-4 py-2" onClick={async () => {
    const response = await fetch("/api/admin/session", { 
      method: "POST", 
      headers: { "Content-Type": "application/json" }, 
      body: JSON.stringify({ action: "logout" }) 
    });
    
    if (response.ok) {
      // Redirect to login
      window.location.replace("/login");
    }
  }}>Logout</button>;
}
