import { COMPANY } from "../../utils/constants";

function Footer() {
  return (
    <footer className="bg-slate-900 px-6 py-6 text-center text-sm text-slate-300">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 sm:flex-row">
        <span>© 2026 {COMPANY.name}. All rights reserved.</span>
        <span className="text-slate-400">
          {COMPANY.phone} · {COMPANY.email}
        </span>
      </div>
    </footer>
  );
}

export default Footer;
