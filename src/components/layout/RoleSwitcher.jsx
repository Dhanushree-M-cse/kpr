import React from 'react';
import { useApp } from '../../context/useApp';
import { User, ChefHat } from 'lucide-react';

export default function RoleSwitcher() {
  const { activeRole, setActiveRole, setActiveTab } = useApp();

  const handleRoleChange = (role) => {
    setActiveRole(role);
    if (role === 'staff') {
      setActiveTab('staff');
    } else {
      setActiveTab('overview');
    }
  };

  return (
    <div className="inline-flex p-1 bg-slate-200/70 rounded-full border border-slate-300/50">
      <button
        type="button"
        onClick={() => handleRoleChange('student')}
        className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full transition-all ${
          activeRole === 'student'
            ? 'bg-[#14251F] text-white shadow-xs'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        <User className="w-3.5 h-3.5" />
        <span>Student</span>
      </button>

      <button
        type="button"
        onClick={() => handleRoleChange('staff')}
        className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full transition-all ${
          activeRole === 'staff'
            ? 'bg-[#C8F169] text-[#14251F] shadow-xs'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        <ChefHat className="w-3.5 h-3.5" />
        <span>Staff Ops</span>
      </button>
    </div>
  );
}
