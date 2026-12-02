import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone, Search } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-iiuc-dark text-slate-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Column 1 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-iiuc-emerald flex items-center justify-center text-white">
                <Search className="w-4 h-4" />
              </div>
              <span className="text-xl font-bold text-white">IIUC ReFind</span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              The official smart Lost & Found platform for International Islamic University
              Chittagong (IIUC) students, faculty, and campus administration.
            </p>
          </div>

          {/* Column 2 */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-iiuc-gold mb-3">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/items?type=lost" className="hover:text-white transition-colors">
                  Browse Lost Items
                </Link>
              </li>
              <li>
                <Link to="/items?type=found" className="hover:text-white transition-colors">
                  Browse Found Items
                </Link>
              </li>
              <li>
                <Link to="/report" className="hover:text-white transition-colors">
                  Report Lost or Found Item
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  Track Your Claims
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-iiuc-gold mb-3">
              Campus Helpdesk
            </h3>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-iiuc-emerald shrink-0" />
                <span>Kumira, Sitakunda, Chattogram-4318</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-iiuc-emerald shrink-0" />
                <span>refind-support@iiuc.ac.bd</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-iiuc-emerald shrink-0" />
                <span>Proctor & Security Office, Admin Building</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-8 pt-6 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} IIUC ReFind — Dept. of Computer Science & Engineering, IIUC.
        </div>
      </div>
    </footer>
  );
}