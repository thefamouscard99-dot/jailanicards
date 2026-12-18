import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-100 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img src="/jc-mark.svg" alt="Jailani Cards JC logo" className="h-8 w-8 object-contain" />
              <h2 className="text-lg font-extrabold">Jailani Cards</h2>
            </div>
            <p className="text-sm text-slate-600">Defining premium invitation standards for over two decades. Global shipping available for all invitaion orders.</p>
          </div>
          <div>
            <h6 className="font-bold mb-4 text-sm uppercase tracking-widest">Collections</h6>
            <ul className="space-y-3 text-sm text-slate-600">
              <li><Link className="hover:text-amber-600 transition-colors" to="/invitations">Invitation Cards</Link></li>
              <li><Link className="hover:text-amber-600 transition-colors" to="/envelopes">Envelope Collection</Link></li>
              <li><Link className="hover:text-amber-600 transition-colors" to="/box-packaging">Box Packaging</Link></li>
            </ul>
          </div>
          <div>
            <h6 className="font-bold mb-4 text-sm uppercase tracking-widest">Blog</h6>
            <ul className="space-y-3 text-sm text-slate-600">
              <li><Link className="hover:text-amber-600 transition-colors" to="/weddingcards-in-pakistan">Wedding Cards in Pakistan</Link></li>
              <li><Link className="hover:text-amber-600 transition-colors" to="/weddingcards-in-uae">Wedding Cards in UAE</Link></li>
              <li><Link className="hover:text-amber-600 transition-colors" to="/beautiful-weddingcards">Beautiful Wedding Cards</Link></li>
              <li><Link className="hover:text-amber-600 transition-colors" to="/weddingstationery">Wedding Stationery</Link></li>
              <li><Link className="hover:text-amber-600 transition-colors" to="/wedding-invitations">Wedding Invitations</Link></li>
            </ul>
          </div>
        </div>
        <div className="pt-6 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">© 2026 Jailani Cards Luxury Packaging. All rights reserved.</p>
          <div className="flex gap-6 text-xs text-slate-500 items-center">
            <a className="hover:text-slate-900 transition-colors" href="#">Privacy Policy</a>
            <a className="hover:text-slate-900 transition-colors" href="#">Terms of Service</a>
            <Link
              to="/admin/login"
              className="rounded-full bg-[#c59d5f] px-4 py-2 font-semibold text-white transition-colors hover:bg-[#b8863f]"
            >
              Admin Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;