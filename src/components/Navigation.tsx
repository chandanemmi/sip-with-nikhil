import "./Navigation.css";

export default function Navigation() {
  return (
    <nav className="nav">
      <div className="logo">
        Nikhil<span>.</span>Wealth
      </div>
      <div className="nav-right">
        <div className="nav-badge badge-green">NJ Wealth Partner</div>
        <div className="nav-badge badge-red">Aditya Birla Insurance</div>
      </div>
    </nav>
  );
}
