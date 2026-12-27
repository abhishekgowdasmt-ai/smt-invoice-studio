import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useStore } from "../store";

const links = [
  { to: "/", label: "Dashboard", icon: "▣" },
  { to: "/invoices", label: "Invoices", icon: "▤" },
  { to: "/monthly", label: "Monthly Run", icon: "↻" },
  { to: "/clients", label: "Clients", icon: "◉" },
  { to: "/ndc", label: "No Dues", icon: "✓" },
  { to: "/reports", label: "GST Reports", icon: "▦" },
  { to: "/settings", label: "Settings", icon: "⚙" },
];

export function Layout() {
  const { company } = useStore();
  const location = useLocation();
  const printMode = location.pathname.match(/^\/invoices\/[^/]+$/) || location.pathname.startsWith("/ndc");

  return (
    <div className={`shell ${printMode ? "print-aware" : ""}`}>
      <aside className="sidebar no-print">
        <div className="brand-lockup">
          <img src={`${import.meta.env.BASE_URL}brand/logo.png`} alt="SMT" />
          <div>
            <strong>SMT Invoice Studio</strong>
            <span>{company.name}</span>
          </div>
        </div>
        <nav>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === "/"}>
              <span>{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div>GSTIN {company.gstin}</div>
          <div>Bengaluru · Cab operations</div>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
