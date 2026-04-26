import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-white py-6 mt-12">
      <div className="container mx-auto px-4 text-center">
        <p>&copy; {new Date().getFullYear()} OfferPilot. All rights reserved.</p>
        <p className="mt-2 text-sm text-gray-400">助力求职，智能匹配，高效追踪</p>
      </div>
    </footer>
  );
};

export default Footer;