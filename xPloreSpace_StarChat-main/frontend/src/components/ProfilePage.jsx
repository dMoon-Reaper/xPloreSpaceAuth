import { User, Mail, Award, Calendar, Sparkles } from 'lucide-react';

export default function ProfilePage({ user }) {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const progressPercentage = ((user.current_rank * 5 + user.current_level) / 55) * 100;
  const questionsCompleted = user.current_rank * 5 + user.current_level;

  return (
    <div className="p-6 md:p-8 pb-20 md:pb-8">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="text-6xl mb-4">👨‍🚀</div>
        <h1 className="font-poppins font-bold text-4xl md:text-5xl text-[#1a1a2e] mb-3">
          Your Space Profile
        </h1>
        <p className="font-inter text-lg text-[#6B7280]">
          Track your cosmic learning journey
        </p>
      </div>

      <div className="max-w-4xl mx-auto">
        {/* Profile Card */}
        <div className="bg-white rounded-3xl p-8 shadow-xl mb-8">
          <div className="flex flex-col md:flex-row items-center gap-6 mb-8">
            {/* Avatar */}
            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-[#6DCFF6] to-[#F4976C] flex items-center justify-center">
              <span className="font-poppins font-bold text-5xl text-white">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>

            {/* Basic Info */}
            <div className="flex-1 text-center md:text-left">
              <h2 className="font-poppins font-bold text-3xl text-[#1a1a2e] mb-2" data-testid="profile-name">
                {user.name}
              </h2>
              <div className="flex items-center gap-2 justify-center md:justify-start text-[#6B7280] mb-3">
                <Mail size={18} />
                <span className="font-inter" data-testid="profile-email">{user.email}</span>
              </div>
              <div className="inline-block bg-gradient-to-r from-[#FFD166] to-[#F4976C] text-white px-6 py-2 rounded-full">
                <span className="font-poppins font-bold">Space Explorer Level {user.current_rank + 1}</span>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-[#E8F4FF] to-[#F7F9FC] rounded-2xl p-6 text-center">
              <Sparkles className="mx-auto mb-3 text-[#FFD166]" size={32} />
              <p className="font-poppins font-bold text-3xl text-[#1a1a2e] mb-1" data-testid="profile-osp">
                {user.total_osp}
              </p>
              <p className="font-inter text-sm text-[#6B7280]">Total OSP Points</p>
            </div>

            <div className="bg-gradient-to-br from-[#E8F4FF] to-[#F7F9FC] rounded-2xl p-6 text-center">
              <Award className="mx-auto mb-3 text-[#6DCFF6]" size={32} />
              <p className="font-poppins font-bold text-3xl text-[#1a1a2e] mb-1" data-testid="profile-rank">
                {user.current_rank + 1}
              </p>
              <p className="font-inter text-sm text-[#6B7280]">Current Rank</p>
            </div>

            <div className="bg-gradient-to-br from-[#E8F4FF] to-[#F7F9FC] rounded-2xl p-6 text-center">
              <Calendar className="mx-auto mb-3 text-[#F4976C]" size={32} />
              <p className="font-poppins font-bold text-3xl text-[#1a1a2e] mb-1" data-testid="profile-level">
                {user.current_level + 1}
              </p>
              <p className="font-inter text-sm text-[#6B7280]">Current Level</p>
            </div>
          </div>
        </div>

        {/* Learning Progress */}
        <div className="bg-gradient-to-br from-[#6DCFF6] to-[#A5D8FF] rounded-3xl p-8 text-white shadow-xl mb-8">
          <h3 className="font-poppins font-bold text-2xl mb-4 flex items-center gap-3">
            🚀 Learning Progress
          </h3>
          <div className="bg-white/20 rounded-full h-6 mb-4 backdrop-blur-sm">
            <div
              className="bg-white h-6 rounded-full duration-500 flex items-center justify-end pr-3"
              style={{ width: `${progressPercentage}%` }}
            >
              <span className="text-sm font-poppins font-bold text-[#6DCFF6]">
                {Math.round(progressPercentage)}%
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="font-poppins font-bold text-3xl mb-1">{questionsCompleted}</p>
              <p className="font-inter text-sm text-white/80">Questions Completed</p>
            </div>
            <div>
              <p className="font-poppins font-bold text-3xl mb-1">{55 - questionsCompleted}</p>
              <p className="font-inter text-sm text-white/80">Questions Remaining</p>
            </div>
          </div>
        </div>

        {/* Achievements */}
        <div className="bg-white rounded-3xl p-8 shadow-xl">
          <h3 className="font-poppins font-bold text-2xl text-[#1a1a2e] mb-6 flex items-center gap-3">
            🏆 Achievements
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-[#FFD166]/20 to-[#F4976C]/20 rounded-2xl p-6 border-2 border-[#FFD166]">
              <div className="text-4xl mb-3">🌟</div>
              <h4 className="font-poppins font-bold text-lg text-[#1a1a2e] mb-2">Space Explorer</h4>
              <p className="font-inter text-sm text-[#6B7280]">
                Started your cosmic learning journey!
              </p>
            </div>

            {user.total_osp >= 400 && (
              <div className="bg-gradient-to-br from-[#06D6A0]/20 to-[#6DCFF6]/20 rounded-2xl p-6 border-2 border-[#06D6A0]">
                <div className="text-4xl mb-3">🏛️</div>
                <h4 className="font-poppins font-bold text-lg text-[#1a1a2e] mb-2">Heritage Discoverer</h4>
                <p className="font-inter text-sm text-[#6B7280]">
                  Unlocked the Odisha Heritage Zone!
                </p>
              </div>
            )}

            {user.current_rank >= 5 && (
              <div className="bg-gradient-to-br from-[#A5D8FF]/20 to-[#9D4EDD]/20 rounded-2xl p-6 border-2 border-[#A5D8FF]">
                <div className="text-4xl mb-3">🚀</div>
                <h4 className="font-poppins font-bold text-lg text-[#1a1a2e] mb-2">Halfway Hero</h4>
                <p className="font-inter text-sm text-[#6B7280]">
                  Completed half of your journey!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
