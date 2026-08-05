import logo from "../../assets/logos/spatio-logo-horizontal.png";

export default function Header() {
  return (
    <header className="h-20 border-b border-gray-100 bg-white px-10 flex items-center justify-between">

      <img
        src={logo}
        alt="Spatio"
        className="h-9 select-none"
      />

      <div className="text-sm text-gray-400">
        New Project
      </div>

    </header>
  );
}