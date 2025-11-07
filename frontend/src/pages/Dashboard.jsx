import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SpaceSidebar from '../components/SpaceSidebar';
import DashboardHome from '../components/DashboardHome';
import QuizPage from '../components/QuizPage';
import LeaderboardPage from '../components/LeaderboardPage';
import ProfilePage from '../components/ProfilePage';
import HeritagePage from '../components/HeritagePage';
import StarChatPage from '../components/StarChatPage';

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('xploreUser');
    if (!storedUser) {
      navigate('/auth');
      return;
    }
    setUser(JSON.parse(storedUser));
    setLoading(false);
  }, [navigate]);

  const handleNavigate = (page) => {
    setCurrentPage(page);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('xploreUser', JSON.stringify(updatedUser));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460] flex items-center justify-center">
        <div className="text-white font-poppins text-xl">Loading your space adventure...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F7F9FC] to-[#E8F4FF]">
      <SpaceSidebar user={user} currentPage={currentPage} onNavigate={handleNavigate} />
      
      <div className="md:ml-64 min-h-screen">
        {currentPage === 'dashboard' && <DashboardHome user={user} onNavigate={handleNavigate} />}
        {currentPage === 'quiz' && <QuizPage user={user} updateUser={updateUser} />}
        {currentPage === 'leaderboard' && <LeaderboardPage user={user} />}
        {currentPage === 'profile' && <ProfilePage user={user} updateUser={updateUser} />}
        {currentPage === 'heritage' && <HeritagePage user={user} updateUser={updateUser} />}
        {currentPage === 'starchat' && <StarChatPage user={user} />}
      </div>
    </div>
  );
}
