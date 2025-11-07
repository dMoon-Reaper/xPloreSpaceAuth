import { useState, useEffect } from 'react';
import { Trophy, Medal, Award, Sparkles } from 'lucide-react';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    try {
      const response = await axios.get(`${API}/leaderboard`);
      setLeaderboard(response.data.leaderboard);
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (position) => {
    if (position === 1) return <Trophy className="text-[#FFD700]" size={28} />;
    if (position === 2) return <Medal className="text-[#C0C0C0]" size={24} />;
    if (position === 3) return <Award className="text-[#CD7F32]" size={24} />;
    return <span className="font-poppins font-bold text-lg text-[#6B7280]">#{position}</span>;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🏆</div>
          <p className="font-poppins text-xl text-[#1a1a2e]">Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 pb-20 md:pb-8">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="text-6xl mb-4">🏆</div>
        <h1 className="font-poppins font-bold text-4xl md:text-5xl text-[#1a1a2e] mb-3">
          Space Explorers Leaderboard
        </h1>
        <p className="font-inter text-lg text-[#6B7280]">
          Top cosmic learners from around the galaxy!
        </p>
      </div>

      {/* Leaderboard List */}
      <div className="max-w-4xl mx-auto space-y-4">
        {leaderboard.map((player, index) => {
          const position = index + 1;
          const isTopThree = position <= 3;

          return (
            <div
              key={player.id}
              data-testid={`leaderboard-player-${position}`}
              className={`bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl duration-200 ${
                isTopThree ? 'border-2' : ''
              } ${
                position === 1 ? 'border-[#FFD700] bg-gradient-to-r from-[#FFD700]/5 to-transparent' :
                position === 2 ? 'border-[#C0C0C0] bg-gradient-to-r from-[#C0C0C0]/5 to-transparent' :
                position === 3 ? 'border-[#CD7F32] bg-gradient-to-r from-[#CD7F32]/5 to-transparent' :
                ''
              }`}
            >
              <div className="flex items-center gap-4">
                {/* Rank */}
                <div className="w-16 flex items-center justify-center">
                  {getRankIcon(position)}
                </div>

                {/* Avatar */}
                <div className={`w-14 h-14 rounded-full flex items-center justify-center font-poppins font-bold text-xl ${
                  isTopThree
                    ? 'bg-gradient-to-br from-[#6DCFF6] to-[#F4976C] text-white'
                    : 'bg-gray-200 text-[#6B7280]'
                }`}>
                  {player.name.charAt(0).toUpperCase()}
                </div>

                {/* Player Info */}
                <div className="flex-1">
                  <h3 className="font-poppins font-bold text-xl text-[#1a1a2e] mb-1">
                    {player.name}
                  </h3>
                  <p className="font-inter text-sm text-[#6B7280]">
                    Rank {player.current_rank} • Level {player.current_level}
                  </p>
                </div>

                {/* OSP Score */}
                <div className="text-right">
                  <div className="flex items-center gap-2 justify-end mb-1">
                    <Sparkles className="text-[#FFD166]" size={20} />
                    <span className="font-poppins font-bold text-2xl text-[#FFD166]">
                      {player.total_osp}
                    </span>
                  </div>
                  <p className="font-inter text-xs text-[#6B7280]">OSP Points</p>
                </div>
              </div>
            </div>
          );
        })}

        {leaderboard.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🚀</div>
            <p className="font-poppins text-xl text-[#6B7280]">
              Be the first space explorer!
            </p>
          </div>
        )}
      </div>

      {/* Motivational Section */}
      <div className="mt-12 bg-gradient-to-br from-[#1a1a2e] to-[#0f3460] rounded-3xl p-8 text-white text-center max-w-4xl mx-auto">
        <h2 className="font-poppins font-bold text-2xl mb-3">
          Keep Learning, Keep Growing! 🌟
        </h2>
        <p className="font-inter text-white/90 leading-relaxed">
          Every question you answer brings you closer to the top! Remember, it's not just about the
          ranking – it's about the amazing space knowledge you're gaining along the way.
        </p>
      </div>
    </div>
  );
}
