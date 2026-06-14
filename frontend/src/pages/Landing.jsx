import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Zap, Users, Activity, ArrowRight, Phone } from 'lucide-react';

const Feature = ({ icon: Icon, title, description, color }) => (
  <div className="text-center p-6">
    <div className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-4 ${color}`}>
      <Icon size={26} className="text-white" />
    </div>
    <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
    <p className="text-gray-500 text-sm leading-relaxed">{description}</p>
  </div>
);

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
     
      <nav className="border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Shield size={18} className="text-white" />
          </div>
          <span className="font-bold text-gray-900">ERCP</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900">
            Sign In
          </Link>
          <Link to="/register" className="btn-primary text-sm">
            Get Started
          </Link>
        </div>
      </nav>

     
      <section className="max-w-5xl mx-auto px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
          <Activity size={12} className="animate-pulse" />
          Real-Time Emergency Coordination
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
          Emergency Response{' '}
          <span className="text-blue-600">Coordination</span>{' '}
          Platform
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
          Connect citizens, responders, and administrators in real-time to manage and resolve
          emergency situations faster and more effectively.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/register" className="btn-primary text-base px-8 py-3">
            Report an Emergency <ArrowRight size={18} />
          </Link>
          <Link to="/login" className="btn-secondary text-base px-8 py-3">
            Responder Login
          </Link>
        </div>
      </section>

     
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Feature
            icon={Zap}
            title="Real-Time Alerts"
            description="Instant Socket.io notifications keep everyone updated as emergencies unfold."
            color="bg-yellow-500"
          />
          <Feature
            icon={Users}
            title="Role-Based Access"
            description="Distinct dashboards for Citizens, Responders, and Admins."
            color="bg-blue-500"
          />
          <Feature
            icon={Shield}
            title="Secure & Private"
            description="JWT authentication and bcrypt encryption protect all user data."
            color="bg-green-500"
          />
          <Feature
            icon={Activity}
            title="Live Dashboard"
            description="Admins get full visibility with real-time statistics and analytics."
            color="bg-purple-500"
          />
        </div>
      </section>

      
      <footer className="border-t border-gray-100 py-8 text-center text-gray-400 text-sm">
        © 2025 Emergency Response Coordination Platform. Built for public safety.
      </footer>
    </div>
  );
}
