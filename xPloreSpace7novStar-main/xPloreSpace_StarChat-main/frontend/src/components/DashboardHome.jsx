import { BookOpen, Trophy, Landmark, Sparkles, Star, Rocket } from 'lucide-react';

export default function DashboardHome({ user, onNavigate }) {
  const progressPercentage = ((user.current_rank * 5 + user.current_level) / 55) * 100;

  const quickActions = [
    {
      id: 'quiz',
      icon: BookOpen,
      title: 'Continue Quiz',
      description: 'Resume your space learning journey',
      color: 'from-[#FFD166] to-[#F4976C]',
      emoji: '🚀'
    },
    {
      id: 'starchat',
      icon: Sparkles,
      title: 'StarChat',
      description: 'Chat with AI Astronomy Expert',
      color: 'from-[#6DCFF6] to-[#A5D8FF]',
      emoji: '✨'
    },
    {
      id: 'leaderboard',
      icon: Trophy,
      title: 'View Leaderboard',
      description: 'See top space explorers',
      color: 'from-[#F4976C] to-[#FF6B9D]',
      emoji: '🏆'
    },
    {
      id: 'heritage',
      icon: Landmark,
      title: 'Heritage Zone',
      description: user.total_osp >= 400 ? 'Explore Odisha culture' : `Unlock at 400 OSP (${user.total_osp}/400)`,
      color: 'from-[#06D6A0] to-[#6DCFF6]',
      emoji: '🏛️',
      locked: user.total_osp < 400
    },
  ];

  const stats = [
    { label: 'Total OSP', value: user.total_osp, icon: Sparkles, color: 'text-[#FFD166]' },
    { label: 'Current Rank', value: user.current_rank, icon: Star, color: 'text-[#6DCFF6]' },
    { label: 'Current Level', value: user.current_level, icon: Rocket, color: 'text-[#F4976C]' },
  ];

  return (
    <div className="p-6 md:p-8 pb-20 md:pb-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="font-poppins font-bold text-4xl md:text-5xl text-[#1a1a2e] mb-2" data-testid="dashboard-welcome">
          Welcome back, {user.name}! 👋
        </h1>
        <p className="font-inter text-lg text-[#6B7280]">
          Ready to continue your cosmic adventure?
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl duration-200" data-testid={`dashboard-stat-${stat.label.toLowerCase().replace(' ', '-')}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-inter text-sm text-[#6B7280]">{stat.label}</span>
                <Icon className={stat.color} size={24} />
              </div>
              <p className="font-poppins font-bold text-4xl text-[#1a1a2e]">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* Progress Section */}
      <div className="bg-gradient-to-br from-[#6DCFF6] to-[#A5D8FF] rounded-3xl p-8 mb-8 text-white shadow-xl">
        <div className="flex items-center gap-3 mb-4">
          <Rocket size={32} />
          <h2 className="font-poppins font-bold text-2xl">Your Learning Journey</h2>
        </div>
        <p className="font-inter text-white/90 mb-4">
          You're on Rank {user.current_rank}, Level {user.current_level} out of 11 ranks with 5 levels each!
        </p>
        <div className="bg-white/20 rounded-full h-4 mb-2 backdrop-blur-sm">
          <div
            className="bg-white h-4 rounded-full duration-500 flex items-center justify-end pr-2"
            style={{ width: `${progressPercentage}%` }}
          >
            <span className="text-xs font-poppins font-bold text-[#6DCFF6]">
              {Math.round(progressPercentage)}%
            </span>
          </div>
        </div>
        <p className="font-inter text-sm text-white/80">
          {55 - (user.current_rank * 5 + user.current_level)} questions remaining to complete all ranks!
        </p>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="font-poppins font-bold text-2xl text-[#1a1a2e] mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                data-testid={`dashboard-action-${action.id}`}
                onClick={() => onNavigate(action.id)}
                disabled={action.locked}
                className={`bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl hover:-translate-y-1 duration-200 text-left relative overflow-hidden ${
                  action.locked ? 'opacity-60 cursor-not-allowed' : ''
                }`}
              >
                <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${action.color} opacity-10 rounded-full -mr-8 -mt-8`} />
                <div className="relative">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`bg-gradient-to-br ${action.color} p-3 rounded-xl`}>
                      <Icon className="text-white" size={24} />
                    </div>
                    <span className="text-3xl">{action.emoji}</span>
                  </div>
                  <h3 className="font-poppins font-bold text-xl text-[#1a1a2e] mb-2">
                    {action.title}
                    {action.locked && <span className="ml-2">🔒</span>}
                  </h3>
                  <p className="font-inter text-sm text-[#6B7280]">{action.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Motivational Banner */}
      <div className="mt-8 bg-gradient-to-r from-[#FFD166] to-[#F4976C] rounded-3xl p-6 text-center text-white shadow-xl">
        <p className="font-poppins font-bold text-xl">
          ✨ "The sky is not the limit, it's just the beginning!" ✨
        </p>
      </div>
    </div>
  );
}
