import { Home, BookOpen, Trophy, User, Landmark, Sparkles, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function SpaceSidebar({ user, currentPage, onNavigate }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('xploreUser');
    navigate('/auth');
  };

  const menuItems = [
    { id: 'dashboard', icon: Home, label: 'Dashboard', emoji: '🏠' },
    { id: 'quiz', icon: BookOpen, label: 'Quiz', emoji: '📚' },
    { id: 'leaderboard', icon: Trophy, label: 'Leaderboard', emoji: '🏆' },
    { id: 'heritage', icon: Landmark, label: 'Heritage Zone', emoji: '🏛️', locked: user?.total_osp < 400 },
    { id: 'starchat', icon: Sparkles, label: 'StarChat', emoji: '✨' },
    { id: 'profile', icon: User, label: 'Profile', emoji: '👤' },
  ];

  return (
    <>
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-gradient-to-r from-[#1a1a2e] to-[#0f3460] p-4 z-50 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-3xl">🚀</div>
            <h1 className="font-poppins font-bold text-xl text-white">xPloreSpace</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-inter text-sm text-white/80">{user?.total_osp} OSP</span>
          </div>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:block fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-[#1a1a2e] via-[#16213e] to-[#0f3460] shadow-2xl z-40">
        <div className="p-6">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="text-4xl">🚀</div>
            <h1 className="font-poppins font-bold text-2xl text-white">xPloreSpace</h1>
          </div>

          {/* User Info */}
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 mb-6 border border-white/20">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-gradient-to-br from-[#6DCFF6] to-[#A5D8FF] p-2 rounded-full">
                <User className="text-white" size={20} />
              </div>
              <div className="flex-1">
                <p className="font-poppins font-semibold text-white truncate">{user?.name}</p>
                <p className="font-inter text-xs text-white/70">Rank {user?.current_rank} • Level {user?.current_level}</p>
              </div>
            </div>
            <div className="flex items-center justify-between bg-white/10 rounded-lg p-2">
              <span className="font-inter text-xs text-white/80">OSP Points</span>
              <span className="font-poppins font-bold text-[#FFD166]">{user?.total_osp}</span>
            </div>
          </div>

          {/* Menu Items */}
          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => !item.locked && onNavigate(item.id)}
                  disabled={item.locked}
                  data-testid={`sidebar-${item.id}`}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-inter transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#6DCFF6] to-[#A5D8FF] text-white shadow-lg'
                      : item.locked
                        ? 'text-white/40 cursor-not-allowed'
                        : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon size={20} />
                  <span className="flex-1 text-left">{item.label}</span>
                  <span>{item.emoji}</span>
                  {item.locked && <span className="text-xs">🔒</span>}
                </button>
              );
            })}
          </nav>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            data-testid="logout-button"
            className="w-full mt-6 flex items-center gap-3 px-4 py-3 rounded-xl font-inter text-white/70 hover:bg-red-500/20 hover:text-red-400 transition-all duration-200"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-gradient-to-r from-[#1a1a2e] to-[#0f3460] border-t border-white/10 z-50">
        <div className="flex items-center justify-around p-2">
          {menuItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => !item.locked && onNavigate(item.id)}
                disabled={item.locked}
                data-testid={`mobile-nav-${item.id}`}
                className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : item.locked
                      ? 'text-white/30 cursor-not-allowed'
                      : 'text-white/60 hover:text-white'
                }`}
              >
                <Icon size={20} />
                <span className="font-inter text-xs">{item.label.split(' ')[0]}</span>
                {item.locked && <span className="text-xs">🔒</span>}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
